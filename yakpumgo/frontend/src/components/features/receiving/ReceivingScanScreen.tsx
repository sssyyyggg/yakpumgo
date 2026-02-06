import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { QrCode, Trash2, AlertTriangle, Shield, Calendar as CalendarIcon, Check, ArrowLeft, RefreshCw, XCircle, Loader2, ChevronUp, ChevronDown, Minus, Plus } from 'lucide-react'; // Added Minus, Plus
import { Popover, PopoverTrigger, PopoverContent } from "@/components/common/ui/popover"; // Popover components
import { Calendar as UiCalendar } from "@/components/common/ui/calendar"; // UI Calendar component
import beepSound from "@/assets/sound/short-beep.mp3"; // Added import for beep sound
import { useAuth } from "@/providers/AuthProvider";
import { useReceivingStore, type ScannedItem } from "@/store/receivingStore";
import { ReceivingSummaryScreen } from '@/components/features/receiving/ReceivingSummaryScreen';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/common/ui/alert-dialog';
import { validateInbound, commitInbound } from "@/api/inbound";
import { startSession, finishSession } from "@/api/sessions";
import { fetchMediItemByBarcode } from "@/api/medi";
import { checkInventoryExistence, updateInventory, InventoryUpdateIn } from "@/api/inventory";
import { useBarcodeScanner } from '@/hooks/useBarcodeScanner';
import { VideoStreamPreview } from '@/components/common/ui/VideoStreamPreview';

const WS_ENV_URL = (import.meta.env.VITE_JETSON_WS_URL as string | undefined) || (import.meta.env.VITE_BARCODE_WS_URL as string | undefined) || "";

type LineErrorMap = Record<number, string>;


const parseGs1Barcode = (raw: string) => {
  const trimmed = raw.trim();
  const matches = [...trimmed.matchAll(/\((\d{2})\)([^()]+)/g)];
  const data: Record<string, string> = {};
  for (const match of matches) {
    const key = match[1];
    const value = match[2];
    if (key && value) data[key] = value;
  }
  const gtin = data["01"] ?? trimmed;
  const expiryRaw = data["17"] ?? null;
  let expiryDate: string | null = null;
  if (expiryRaw && /^\d{6}$/.test(expiryRaw)) {
    const year = 2000 + Number(expiryRaw.slice(0, 2));
    const month = expiryRaw.slice(2, 4);
    const day = expiryRaw.slice(4, 6);
    expiryDate = `${year}-${month}-${day}`;
  }
  return { gtin, expiryDate, lot: data["10"] ?? null, serial: data["21"] ?? null, raw: trimmed };
};

export function ReceivingScanScreen() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const queryClient = useQueryClient();

  const { scannedItems, setScannedItems, sessionId, sessionStartedAt, setSessionId, setSessionStartedAt, resetSession } = useReceivingStore();
  
  const [showSummary, setShowSummary] = useState(false);
  const [isBackConfirmModalOpen, setIsBackConfirmModalOpen] = useState(false);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [editingInstanceId, setEditingInstanceId] = useState<number | null>(null);
  const [editFormData, setEditFormData] = useState<{
    remaining_value: number;
    is_opened: boolean;
    opened_at: string;
    expires_at: string;
    original_expiry_date?: string;
    note: string;
    paos_hours?: number | null;
  }>({
    remaining_value: 0,
    is_opened: false,
    opened_at: "",
    expires_at: "",
    original_expiry_date: "",
    note: "",
    paos_hours: null,
  });

  useEffect(() => {
    console.log('=== useEffect 트리거됨 ===');
    console.log('editFormData.is_opened:', editFormData.is_opened);
    console.log('editFormData.opened_at:', editFormData.opened_at);
    console.log('editFormData.paos_hours:', editFormData.paos_hours);

    if (editingItemIndex !== null && editFormData.is_opened && editFormData.opened_at && typeof editFormData.paos_hours === 'number' && editFormData.paos_hours > 0) {
      console.log('➡️ useEffect: 유효기간 계산 조건 모두 충족!');
      const openedDate = new Date(editFormData.opened_at);
      openedDate.setHours(openedDate.getHours() + editFormData.paos_hours);

      const year = openedDate.getFullYear();
      const month = (openedDate.getMonth() + 1).toString().padStart(2, '0');
      const day = openedDate.getDate().toString().padStart(2, '0');
      const calculatedExpiryDate = `${year}-${month}-${day}`;

      if (editFormData.expires_at !== calculatedExpiryDate) {
        console.log('expires_at 업데이트 예정:', calculatedExpiryDate);
        setEditFormData((prev) => ({
          ...prev,
          expires_at: calculatedExpiryDate,
        }));
      }
    } else {
      console.log('❌ useEffect: 유효기간 계산 조건 미충족. 현재 상태:');
      console.log(' - is_opened:', editFormData.is_opened);
      console.log(' - opened_at:', editFormData.opened_at);
      console.log(' - paos_hours:', editFormData.paos_hours);
      // Only revert if modal is open and not opened, and current expires_at is not original_expiry_date
      if (editingItemIndex !== null && !editFormData.is_opened && editFormData.expires_at !== editFormData.original_expiry_date) {
        console.log('➡️ useEffect: is_opened가 false이므로 원래 유효기간으로 되돌림.');
        setEditFormData((prev) => ({
          ...prev,
          expires_at: prev.original_expiry_date || "",
        }));
      }
    }
  }, [
    editFormData.is_opened,
    editFormData.opened_at,
    editFormData.paos_hours,
    editFormData.original_expiry_date,
    editingItemIndex
  ]);
  
  const [lastScanUpdate, setLastScanUpdate] = useState<number>(0);
  const [lastValidatedAt, setLastValidatedAt] = useState<number>(0);
  const [lineErrors, setLineErrors] = useState<LineErrorMap>({});
  const [itemToEdit, setItemToEdit] = useState<string | null>(null);
  const [isDuplicateModalOpen, setIsDuplicateModalOpen] = useState(false);
  const [isAlreadyInListModalOpen, setIsAlreadyInListModalOpen] = useState(false); // Added for items already in current scan list
  const [modalAlert, setModalAlert] = useState<string | null>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  
  const reconnectTimerRef = useRef<number | null>(null);
  const isValidatingRef = useRef(false);
  const validateTimeoutRef = useRef<number | null>(null);

  const { commitItems, validateItems, commitIndexMap } = useMemo(() => {
    // validation payload는 스캔된 아이템 그룹별로 생성
    const validate = scannedItems.map((item) => ({
      barcode: item.barcode,
      rawBarcode:
        item.rawBarcode ??
        (item.rawBarcodes && item.rawBarcodes.length > 0 ? item.rawBarcodes[0] : item.barcode),
      expiry_date: `${item.expiryDate}T23:59:59+09:00`,
      quantity: item.quantity,
      note: item.note ?? null,
    }));

    // commit payload도 스캔된 아이템 그룹별로 생성 (unrolling 로직 제거)
    // 이렇게 해야 수정된 quantity 값이 그대로 commit됨
    const commit = scannedItems.map(item => ({
        barcode: item.barcode,
        rawBarcode: item.rawBarcode,
        expiry_date: `${item.expiryDate}T23:59:59+09:00`,
        quantity: item.quantity,
        note: item.note ?? null,
        is_opened: item.is_opened ?? false,
    }));
    
    // 이제 commitItems와 scannedItems는 1:1 매칭되므로, 인덱스 맵도 단순화
    const indexMap = scannedItems.map((_, index) => index);

    return { commitItems: commit, validateItems: validate, commitIndexMap: indexMap };
  }, [scannedItems]);

  const errorCount = useMemo(() => Object.keys(lineErrors).length, [lineErrors]);
  const successCount = useMemo(() => scannedItems.length - errorCount, [scannedItems, errorCount]);

  const devLog = useCallback((...args: unknown[]) => { if (import.meta.env.DEV) console.debug("[입고]", ...args) }, []);

  const startMutation = useMutation({
    mutationFn: startSession,
    onSuccess: (data) => {
      setSessionId(data.session_id);
      setSessionStartedAt(data.started_at);
      devLog("세션 시작됨:", data.session_id);
    },
    onError: (err: any) => {
      if (err.status === 409 && err.data?.detail?.active_session?.session_id) {
        const active = err.data.detail.active_session;
        setSessionId(active.session_id);
        setSessionStartedAt(active.started_at ?? null);
        devLog("기존 세션에 연결:", active.session_id);
        return;
      }
      setModalAlert(`세션 시작 중 오류: ${err.message ?? '알 수 없는 오류'}`);
      navigate(-1);
    }
  });

  const validateMutation = useMutation({ mutationFn: validateInbound });
  const validateAsyncRef = useRef(validateMutation.mutateAsync);
  useEffect(() => {
    validateAsyncRef.current = validateMutation.mutateAsync;
  }, [validateMutation.mutateAsync]);
  const commitMutation = useMutation({ mutationFn: commitInbound });
  const finishMutation = useMutation({ mutationFn: ({ sessionId, userId }: { sessionId: string; userId: number }) => finishSession(sessionId, { user_id: userId }) });
  const updateInventoryMutation = useMutation({ mutationFn: ({ instanceId, payload }: { instanceId: number; payload: InventoryUpdateIn }) => updateInventory(instanceId, payload) });
  
  const fetchMasterInfo = useCallback(async (barcode: string) => {
    try {
      const data = await queryClient.fetchQuery({ queryKey: ["medi", barcode], queryFn: () => fetchMediItemByBarcode(barcode), staleTime: 1000 * 60 * 5 });
      const isControlled = data.method?.includes('PSYCHOTROPIC') ?? false;
      setScannedItems(prev => prev.map(item => {
        if (item.barcode !== barcode) return item;
        // Only update if data actually changed
        if (item.masterStatus === "found" && item.name === data.item_name && item.unit === data.unit && JSON.stringify(item.methods) === JSON.stringify(data.method) && item.isControlled === isControlled) {
          return item;
        }
        return { ...item, name: data.item_name, unit: data.unit, capacity: data.capacity, methods: data.method, isControlled, masterStatus: "found", paos_hours: data.paos_hours ?? null };
      }));
    } catch (err) {
      devLog("마스터 정보 조회 실패", err);
      setScannedItems(prev => prev.map(item => {
        if (item.barcode !== barcode) return item;
        // Only update if status changed
        if (item.masterStatus === "missing") return item;
        return { ...item, name: item.name || "(미등록)", masterStatus: "missing", warningMessage: "마스터 정보를 찾을 수 없습니다." };
      }));
    }
  }, [devLog, queryClient, setScannedItems]);
  
  const handleBarcode = useCallback(async (barcode: string) => {
    console.log('[입고-SCAN] 바코드 수신:', barcode);
    const cleaned = barcode.trim();
    if (!cleaned) return;

    // 1. Check for inventory existence (backend DB check)
    try {
      const { exists } = await checkInventoryExistence(cleaned);
      if (exists) {
        setIsDuplicateModalOpen(true); // This modal is for items already in the main inventory
        return;
      }
    } catch (error) {
      console.error("중복 확인 API 호출 실패:", error);
      // Network errors etc. Allow processing for now.
    }

    const parsed = parseGs1Barcode(cleaned);
    const gtin = parsed.gtin;
    const isExpiryDateValid = parsed.expiryDate !== null;
    const expiryDate = parsed.expiryDate ?? format(new Date(), "yyyy-MM-dd");
    console.log('[입고-SCAN] 파싱 결과:', { gtin, expiryDate, isExpiryDateValid });

    // 2. Check for duplicate in current scanned list (frontend check)
    const existingItemIndex = scannedItems.findIndex(item => item.id === parsed.raw);
    if (existingItemIndex >= 0) {
      setIsAlreadyInListModalOpen(true); // This modal is for items already scanned in this session
      return;
    }

    // 3. If not duplicate, add new item to scannedItems
    let shouldFetchMaster = false;
    setScannedItems(prev => {
      shouldFetchMaster = true; // Always fetch master info for a truly new item
      const note = isExpiryDateValid ? null : "잘못된 유효기간 바코드입니다. 확인 후 수정해주세요.";
      return [
        ...prev,
        {
          id: parsed.raw,
          barcode: gtin,
          rawBarcode: parsed.raw,
          rawBarcodes: [parsed.raw],
          name: "로딩 중...",
          expiryDate,
          quantity: 100,
          note,
          masterStatus: "loading",
        },
      ];
    });
    if (shouldFetchMaster) await fetchMasterInfo(gtin);

    if (!isExpiryDateValid) {
        setItemToEdit(parsed.raw);
    }

    // Update lastScanUpdate only when a new item is actually added
    setLastScanUpdate(Date.now());
  }, [fetchMasterInfo, setScannedItems, setItemToEdit, scannedItems, setIsAlreadyInListModalOpen]);
  
  const parseBarcodePayload = (data: string) => {
    const trimmed = data.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed) as { barcode?: string };
        if (parsed?.barcode) return parsed.barcode;
      } catch {
        return trimmed;
      }
    }
    return trimmed;
  };

  const { start: startScanner, stop: stopScanner, manualScan, sendMessage } = useBarcodeScanner({ wsUrl: WS_ENV_URL, onScan: async (raw) => { await handleBarcode(raw); }, beepSrc: beepSound });

  const cleanupSocket = useCallback(() => {
    if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
    if (validateTimeoutRef.current) window.clearTimeout(validateTimeoutRef.current);
    stopScanner();
  }, [stopScanner]);

  useEffect(() => {
    resetSession();
    if (currentUser?.id) startMutation.mutate({ user_id: currentUser.id, mode: "INBOUND" });
    
    // Cleanup: reset session on unmount
    return () => {
      resetSession();
    };
  }, [currentUser, resetSession]);

  useEffect(() => {
    if (sessionId) startScanner();
    return () => cleanupSocket();
  }, [sessionId, startScanner, cleanupSocket]);

  useEffect(() => {
    if (itemToEdit === null) return;

    const index = scannedItems.findIndex(item => item.id === itemToEdit);
    if (index !== -1) {
        const item = scannedItems[index];
        setEditingItemIndex(index);
        setEditingInstanceId(item.instanceId || -1);
        setEditFormData({ 
            remaining_value: item.quantity,
            is_opened: item.is_opened || false, 
            opened_at: item.opened_at || "", 
            expires_at: item.expiryDate, 
            note: item.note || ""
        });
        setItemToEdit(null);
    }
  }, [scannedItems, itemToEdit]);

  const sendForget = useCallback((rawBarcode: string | string[]) => {
    try {
      const barcodes = Array.isArray(rawBarcode) ? rawBarcode : [rawBarcode];
      barcodes.forEach((barcode) => sendMessage({ action: 'FORGET', data: barcode }));
    } catch (err) {
      console.error('[입고-FORGET] ❌ 전송 실패:', err);
    }
  }, [sendMessage]);

  const handleDelete = (id: string) => {
    const itemToDelete = scannedItems.find(item => item.id === id);
    const rawToForget =
      itemToDelete?.rawBarcodes && itemToDelete.rawBarcodes.length > 0
        ? itemToDelete.rawBarcodes
        : itemToDelete?.rawBarcode
          ? [itemToDelete.rawBarcode]
          : [];
    if (rawToForget.length > 0) {
      sendForget(rawToForget);
    }
    setScannedItems(scannedItems.filter(item => item.id !== id));
    setLineErrors({});
  };
  
  // Auto-validate whenever scannedItems changes (with single-flight guard and debounce)
  useEffect(() => {
    if (scannedItems.length === 0) {
      setLineErrors({});
      setLastValidatedAt(0);
      return;
    }

    // Clear any pending validation timeout
    if (validateTimeoutRef.current) {
      window.clearTimeout(validateTimeoutRef.current);
    }

    const performAutoValidate = async () => {
      // Single-flight guard: exit if validation is already in progress
      if (isValidatingRef.current) return;
      isValidatingRef.current = true;

      try {
        setLineErrors({});
        const preErrors: LineErrorMap = {};
        const today = new Date(); today.setHours(0, 0, 0, 0);
        scannedItems.forEach((item, index) => {
          const expiryDate = new Date(item.expiryDate); expiryDate.setHours(0, 0, 0, 0);
          if (expiryDate < today) preErrors[index] = "유효기간이 만료된 약품입니다.";
          if (item.masterStatus === 'missing') preErrors[index] = "마스터에 등록되지 않은 약품입니다.";
        });
        if (Object.keys(preErrors).length > 0) {
          setLineErrors(preErrors);
          setLastValidatedAt(0);
          return;
        }
        const result = await validateAsyncRef.current({ items: validateItems });
        if (result.errors?.length) {
          const newErrors: LineErrorMap = {};
          result.errors.forEach((e: any) => {
            const itemIndex = commitIndexMap[e.index];
            if (itemIndex !== undefined) newErrors[itemIndex] = e.message;
          });
          setLineErrors(newErrors);
          setLastValidatedAt(0);
        } else {
          setLastValidatedAt(Date.now());
        }
      } catch (err: any) {
        console.error('자동 검증 오류:', err);
      } finally {
        isValidatingRef.current = false;
      }
    };

    // Debounce validation by 150ms to collapse rapid state changes
    validateTimeoutRef.current = window.setTimeout(() => {
      performAutoValidate();
    }, 150);

    return () => {
      if (validateTimeoutRef.current) {
        window.clearTimeout(validateTimeoutRef.current);
      }
    };
  }, [scannedItems, validateItems, commitIndexMap]);

  const displayExpiresAt = useMemo(() => {
    if (!editFormData.expires_at) return '날짜 선택';
    
    const [year, month, day] = editFormData.expires_at.split('-').map(Number);
    const baseDate = new Date(year, month - 1, day);

    if (isNaN(baseDate.getTime())) {
      return format(new Date(editFormData.expires_at), "yyyy-MM-dd");
    }

    const newDate = new Date(baseDate);
    newDate.setHours(newDate.getHours() + 9);

    const displayYear = newDate.getFullYear();
    const displayMonth = (newDate.getMonth() + 1).toString().padStart(2, '0');
    const displayDay = newDate.getDate().toString().padStart(2, '0');
    return `${displayYear}-${displayMonth}-${displayDay}`;
  }, [editFormData.expires_at]);

  const getKstDateTime = () => {
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60 * 1000);
    const kst = new Date(utc + (9 * 60 * 60 * 1000));

    const year = kst.getFullYear();
    const month = (kst.getMonth() + 1).toString().padStart(2, '0');
    const day = kst.getDate().toString().padStart(2, '0');
    const hours = kst.getHours().toString().padStart(2, '0');
    const minutes = kst.getMinutes().toString().padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const handleSaveItemEdit = async () => {
    if (editingItemIndex === null || editingInstanceId === null) return;
    try {
      if (editingInstanceId === -1) {
        setScannedItems(prev => prev.map((item, idx) => {
          if (idx === editingItemIndex) {
            return {
              ...item,
              quantity: editFormData.remaining_value,
              expiryDate: editFormData.expires_at,
              remaining_value: editFormData.remaining_value,
              is_opened: editFormData.is_opened,
              opened_at: editFormData.opened_at,
              expires_at: editFormData.expires_at,
              note: editFormData.note,
              paos_hours: editFormData.paos_hours,
            };
          }
          return item;
        }));
        setModalAlert("임시 수정되었습니다.");
      } else {
        const payload: InventoryUpdateIn = {
          remaining_value: editFormData.remaining_value,
          is_opened: editFormData.is_opened,
          opened_at: editFormData.opened_at || null,
          expires_at: editFormData.expires_at,
          note: editFormData.note,
        };
        await updateInventoryMutation.mutateAsync({ instanceId: editingInstanceId, payload });
        
        if (editingItemIndex !== null) {
          setScannedItems(prev => prev.map((it, idx) => {
            if (idx !== editingItemIndex) return it;
            return {
              ...it,
              quantity: payload.remaining_value ?? it.quantity,
              expiryDate: payload.expires_at ?? it.expiryDate,
              remaining_value: payload.remaining_value ?? it.remaining_value,
              is_opened: payload.is_opened ?? it.is_opened,
              opened_at: payload.opened_at ?? it.opened_at,
              expires_at: payload.expires_at ?? it.expires_at,
              note: payload.note ?? it.note,
              paos_hours: editFormData.paos_hours ?? it.paos_hours,
            };
          }));
          setLastScanUpdate(Date.now());
        }
        setModalAlert("정보가 성공적으로 업데이트되었습니다.");
      }

      if (editingItemIndex !== null && lineErrors[editingItemIndex]) {
        const { [editingItemIndex]: _, ...restErrors } = lineErrors;
        setLineErrors(restErrors);
      }
      setEditingItemIndex(null);
      setEditingInstanceId(null);
    } catch (err: any) {
      setModalAlert(`업데이트 중 오류 발생: ${err.message ?? '알 수 없는 오류'}`);
    }
  };

  const handleResetAndForget = useCallback(() => {
    const barcodesToForget = scannedItems.flatMap((item) => {
      if (item.rawBarcodes && item.rawBarcodes.length > 0) return item.rawBarcodes;
      if (item.rawBarcode) return [item.rawBarcode];
      return [];
    });
    if (barcodesToForget.length > 0) sendForget(barcodesToForget);
    // Do NOT call resetSession() here — it's called on unmount
  }, [scannedItems, sendForget]);

  const handleConfirm = () => {
    if (errorCount > 0) return setModalAlert('오류가 있는 항목을 먼저 해결해주세요.');
    if (scannedItems.length === 0) return setModalAlert('입고할 항목이 없습니다.');
    setShowSummary(true);
  };

  const isValidated = lastValidatedAt !== 0 && lastValidatedAt >= lastScanUpdate;

  const handleFinalConfirm = async () => {
    if (!sessionId || !currentUser?.id) {
      setModalAlert("세션이 만료되었거나 사용자를 찾을 수 없습니다. 다시 시도해주세요.");
      return;
    }
    try {
      const commitResult = await commitMutation.mutateAsync({
          session_id: sessionId,
          user_id: currentUser.id,
          items: commitItems,
      });
      
      const instanceIdsByItem = new Map<number, number[]>();
      const commitInstances = (commitResult as any).instances ?? [];
      commitInstances.forEach((instance: any, idx: number) => {
        const itemIndex = commitIndexMap[idx];
        if (itemIndex === undefined) return;
        const list = instanceIdsByItem.get(itemIndex) ?? [];
        list.push(instance.instance_id);
        instanceIdsByItem.set(itemIndex, list);
      });

      const itemsToUpdate = scannedItems.map((item, idx) => {
        const instanceIds = instanceIdsByItem.get(idx) ?? [];
        const instanceId = instanceIds[0];
        return {
          ...item,
          instanceId,
          instanceIds,
        };
      });
      
      for (let i = 0; i < itemsToUpdate.length; i++) {
        const item = itemsToUpdate[i];
        const instanceIds = item.instanceIds ?? (item.instanceId ? [item.instanceId] : []);
        
        const hasModifications = 
          (item.remaining_value !== undefined && item.remaining_value !== item.quantity) || 
          (item.is_opened !== undefined && item.is_opened !== false) || 
          (item.opened_at && item.opened_at !== "") || 
          (item.expires_at && item.expires_at !== item.expiryDate) || 
          (item.note && item.note !== "");
        
        if (instanceIds.length > 0 && hasModifications) {
          for (const instanceId of instanceIds) {
            try {
              await updateInventoryMutation.mutateAsync({
                instanceId,
                payload: {
                  remaining_value: item.remaining_value,
                  is_opened: item.is_opened,
                  opened_at: item.opened_at || null,
                  expires_at: item.expires_at,
                  note: item.note,
                },
              });
            } catch (err) {
              console.error(`[입고-FINAL] ❌ 항목 ${i} 저장 실패:`, err);
            }
          }
        }
      }
      
      setScannedItems(itemsToUpdate);
      await finishMutation.mutateAsync({ sessionId, userId: currentUser.id });
      
      setIsSuccessModalOpen(true);
      setShowSummary(false);

    } catch (err: any) {
      setModalAlert(`최종 확정 처리 중 오류 발생: ${err.message ?? '알 수 없는 오류'}`);
      setShowSummary(false);
    }
  };

  const goHome = useCallback(() => {
    cleanupSocket();
    navigate('/', { replace: true });
  }, [cleanupSocket, navigate]);

  const handleBack = () => {
    if (scannedItems.length === 0) {
      // Reset happens on unmount; avoid clearing session before navigation
      // to prevent the "tag again" fallback from flashing.
      goHome();
    } else {
      setIsBackConfirmModalOpen(true);
    }
  };

  const renderItemCard = (item: ScannedItem, index: number) => {
    // [수정됨] 카드 표시용 만료 체크 (시간 무시, 날짜만 비교)
    const today = new Date();
    today.setHours(0, 0, 0, 0); // 오늘 00:00:00

    const itemDate = new Date(item.expiryDate);
    itemDate.setHours(0, 0, 0, 0); // 아이템 날짜 00:00:00

    const isExpired = itemDate < today; // 오늘 날짜는 만료 아님 (과거 날짜만 만료)
    
    const lineError = lineErrors[index];
    const hasError = !!lineError;
    
    return (
      <div key={item.id} onClick={() => { setEditingItemIndex(index); setEditingInstanceId(item.instanceId || -1); setEditFormData({ remaining_value: item.remaining_value || item.quantity || 0, is_opened: item.is_opened || false, opened_at: item.opened_at || "", expires_at: item.expires_at || item.expiryDate, original_expiry_date: item.expiryDate, note: item.note || "", paos_hours: item.paos_hours || null }); console.log('=== 약품 정보 수정 모달 열림 ==='); console.log('편집할 item의 paos_hours (원본):', item.paos_hours); }} className={`relative bg-white border-2 rounded-lg p-3 flex flex-col justify-between shadow-md  transition-all min-h-[12rem] cursor-pointer ${hasError ? 'mac-border-red mac-tint-red' : isExpired ? 'mac-border-red mac-tint-red' : 'border-gray-200'}`}>
        <div className="absolute top-2 right-2 z-10"><button onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }} className="p-1.5 bg-gray-100  rounded" title="스캔 취소"><Trash2 className="w-4 h-4 text-gray-600" /></button></div>
        <div>
          <div className="relative mb-2 pr-8">
            <h4 className="font-bold text-lg line-clamp-2">{item.name}</h4>
            {item.masterStatus === 'loading' && <span className="text-sm mac-text-blue">로딩 중...</span>}
            {item.masterStatus === 'missing' && <span className="text-sm mac-text-red">(미등록)</span>}
          </div>
          <div className="space-y-1 text-sm">
            <div className="flex items-center gap-2"><span className="text-gray-600">잔량:</span><span className="font-semibold">{item.quantity}%</span></div>
            <div className="flex items-center gap-1"><CalendarIcon className="w-3 h-3 text-gray-500" /><span className="text-gray-600">유효기한:</span><span className={`font-semibold ${isExpired ? 'mac-text-red' : ''}`}>{item.expiryDate}</span></div>
            <div className="text-gray-600">바코드: <span className="font-semibold text-xs break-all">{item.rawBarcode || item.barcode}</span></div>
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {item.isControlled && (<span className="inline-flex items-center gap-1 px-1.5 py-0.5 mac-solid-red text-white text-xs font-bold rounded"><Shield className="w-2.5 h-2.5" />향정</span>)}
            {isExpired && (<span className="inline-flex items-center gap-1 px-1.5 py-0.5 mac-solid-red text-white text-xs font-bold rounded"><XCircle className="w-2.5 h-2.5" />경과</span>)}
          </div>
          {hasError && (<div className="mt-2 p-1.5 mac-tint-red border mac-border-red rounded text-xs mac-text-red"><strong>오류:</strong> {lineError}</div>)}
        </div>
      </div>
    );
  };

  if (startMutation.isPending) return <div className="flex items-center justify-center h-full"><Loader2 className="w-12 h-12 mac-text-blue animate-spin" /><p className="ml-4 text-lg font-semibold">세션을 시작하는 중입니다...</p></div>;
  if (!sessionId) return <div className="flex flex-col items-center justify-center h-[calc(100vh-180px)] gap-6"><h2 className="text-2xl font-bold">입고 시작</h2><p className="text-gray-600">카드를 태그하여 사용자를 인증해주세요.</p>{startMutation.error && <div className="mac-tint-yellow border-2 mac-border-yellow text-yellow-800 px-4 py-3 rounded-lg">세션 시작 실패: {(startMutation.error as any).message}</div>}</div>;
  if (showSummary) return <ReceivingSummaryScreen onBack={() => setShowSummary(false)} onConfirm={handleFinalConfirm} />;

  return (
    <div className="flex h-[calc(100vh-180px)] gap-4">
      {/* Left Sidebar: Back + Stats + Camera */}
      <div className="w-64 flex-shrink-0 flex flex-col gap-3 overflow-y-auto p-2">
        {/* Back Button */}
        <button onClick={handleBack} className="p-3 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-100 hover:border-gray-400 transition-colors self-start"><ArrowLeft className="w-6 h-6 text-gray-700" /></button>
        
        {/* Stats Card */}
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-3">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">{scannedItems.length}건</div>
            <div className="text-xs text-gray-600 mt-2">총 항목</div>
          </div>
          <div className="flex items-center gap-3 mt-3">
            <div className="flex-1 text-center">
              <div className="text-lg font-bold text-blue-600">{successCount}</div>
              <div className="text-xs text-gray-600">정상</div>
            </div>
            {errorCount > 0 && (
              <>
                <div className="h-8 w-px bg-gray-300" />
                <div className="flex-1 text-center">
                  <div className="text-lg font-bold text-red-600">{errorCount}</div>
                  <div className="text-xs text-gray-600">비정상</div>
                </div>
              </>
            )}
          </div>
        </div>
        
        {/* Video Preview - Larger */}
        <div className="flex justify-center flex-1 min-h-0">
          <div className="w-full">
            <VideoStreamPreview width={240} height={300} />
          </div>
        </div>
      </div>

      {/* Right Content Area: List + Button */}
      <div className="flex-1 flex flex-col gap-4">
        {/* Items List */}
        <div className="flex-1 overflow-y-auto">
          {scannedItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center text-gray-400 py-12"><QrCode className="w-16 h-16 mb-4" /><p className="text-lg font-semibold">바코드 스캐너를 사용하여 약품을 스캔하세요.</p><p className="text-sm">입고할 약품 목록이 여기에 표시됩니다.</p></div>
          ) : (
            <><h3 className="text-lg font-bold mb-3">입고 리스트 ({scannedItems.length}건)</h3><div className="grid grid-cols-2 md:grid-cols-3 gap-3">{scannedItems.map((item, index) => renderItemCard(item, index))}</div></>
          )}
        </div>

        {/* Bottom Button - Only Confirm */}
        <div className="bg-white border-t-2 border-gray-200 pt-4 flex gap-4">
          <button onClick={handleConfirm} disabled={scannedItems.length === 0 || commitMutation.isPending || !isValidated} className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-lg disabled:bg-gray-300 disabled:cursor-not-allowed"><Check className="w-6 h-6" />입고 확정 ({successCount}건)</button>
        </div>
      </div>

      <AlertDialog open={isBackConfirmModalOpen} onOpenChange={setIsBackConfirmModalOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><div className="flex items-start gap-4"><div className="flex-shrink-0 p-3 mac-tint-red rounded-full"><AlertTriangle className="w-6 h-6 mac-text-red" /></div><div className="flex-1"><AlertDialogTitle className="text-xl font-bold">업무를 중단하시겠습니까?</AlertDialogTitle><AlertDialogDescription className="mt-2 text-base text-gray-600">현재 스캔한 입고 목록이 모두 삭제됩니다. 정말로 뒤로 가시겠습니까?</AlertDialogDescription></div></div></AlertDialogHeader>
          <AlertDialogFooter className="mt-6 sm:justify-end gap-3">
            <AlertDialogCancel className="w-full sm:w-auto px-8 py-3 text-lg">취소</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setIsBackConfirmModalOpen(false); goHome(); }} className="w-full sm:w-auto px-8 py-3 text-lg bg-black text-white hover:bg-gray-800">확인</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={editingItemIndex !== null} onOpenChange={(open) => { if (!open) setEditingItemIndex(null); }}>
        <AlertDialogContent className="max-w-2xl p-6"> {/* Increased modal width and padding */}
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-bold mb-2">약품 정보 수정</AlertDialogTitle> {/* Larger title */}
            <AlertDialogDescription className="text-base text-gray-700">입고된 약품의 정보를 수정할 수 있습니다. 터치에 적합한 큰 입력 필드를 사용하세요.</AlertDialogDescription> {/* Larger description */}
          </AlertDialogHeader>
          <div className="space-y-6 my-6"> {/* Increased vertical spacing between fields */}

            <div class="rounded-lg bg-gray-50 border border-gray-200 p-3">
              <div class="flex items-center justify-between gap-2">
                <div class="text-xs font-extrabold text-gray-700">잔량 조절</div>
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditFormData(prev => ({ ...prev, remaining_value: Math.max(0, prev.remaining_value - 1) }))}
                    class="h-9 w-9 inline-flex items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700  active:scale-[0.98] transition"
                    aria-label="minus 1"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <div class="min-w-[56px] text-center">
                    <div class="text-[11px] text-gray-500 leading-none">현재</div>
                    <div class="text-base font-extrabold mac-text-blue leading-tight">{editFormData.remaining_value}%</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditFormData(prev => ({ ...prev, remaining_value: Math.min(100, prev.remaining_value + 1) }))}
                    class="h-9 w-9 inline-flex items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700  active:scale-[0.98] transition"
                    aria-label="plus 1"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div class="grid grid-cols-5 gap-2 mt-3">
                {[0, 25, 50, 75, 100].map(percent => (
                  <button
                    key={percent}
                    type="button"
                    onClick={() => setEditFormData(prev => ({ ...prev, remaining_value: percent }))}
                    class={`h-9 rounded-md border text-xs font-extrabold transition ${
                      editFormData.remaining_value === percent
                        ? 'mac-solid-blue text-white mac-border-blue shadow-sm'
                        : 'bg-white text-gray-700 border-gray-200 '
                    }`}
                  >
                    {percent}%
                  </button>
                ))}
              </div>
              <div class="mt-2 text-[11px] text-gray-500">* 잔량은 0~100% 기준으로 저장됩니다.</div>
            </div>
            <div className="flex items-center space-x-3"> {/* Checkbox row */}
              <input
                type="checkbox"
                id="is_opened_checkbox"
                checked={editFormData.is_opened}
                onChange={(e) => {
                  const isChecked = e.target.checked;
                  let openedAtValue = editFormData.opened_at;
                  if (isChecked && !openedAtValue) {
                    openedAtValue = getKstDateTime(); // Use KST function
                  } else if (!isChecked) {
                    openedAtValue = ""; // Clear if unchecked
                  }
                  setEditFormData(prev => ({ ...prev, is_opened: isChecked, opened_at: openedAtValue }));
                }}
                className="h-6 w-6 rounded mac-text-blue focus:ring-blue-500" // Larger checkbox
              />
              <label htmlFor="is_opened_checkbox" className="text-lg font-semibold cursor-pointer">개봉 여부</label> {/* Larger clickable label */}
            </div>
            {/* Reverted "개봉 시간" to datetime-local input */}
            <div>
              <label className="block text-lg font-semibold mb-2">개봉 시간</label> {/* Larger label */}
              <input
                type="datetime-local" // Reverted to datetime-local
                value={editFormData.opened_at}
                onChange={(e) => setEditFormData({ ...editFormData, opened_at: e.target.value })}
                className="w-full px-4 py-3 border-3 border-gray-300 rounded-lg text-base focus:outline-none focus:mac-border-blue" // Larger input field
                disabled={!editFormData.is_opened}
                max={new Date().toISOString().slice(0, 16)} // Added max attribute
              />
            </div>
            {/* Popover Calendar for "유효기한" (with opaque background) */}
            <div>
              <label className="block text-lg font-semibold mb-2">유효기한</label> {/* Larger label */}
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    className="w-full px-4 py-3 border-3 border-gray-300 rounded-lg text-base focus:outline-none focus:mac-border-blue flex justify-between items-center"
                  >
                    {displayExpiresAt}
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" /> {/* Changed to CalendarIcon */}
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-white shadow-lg"> {/* Added bg-white shadow-lg */}
                  <UiCalendar
                    mode="single"
                    selected={editFormData.expires_at ? new Date(editFormData.expires_at) : undefined}
                    onSelect={(date) => {
                      setEditFormData({ ...editFormData, expires_at: date ? format(date, "yyyy-MM-dd") : "" });
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <AlertDialogFooter className="mt-8 flex-col sm:flex-row sm:justify-end gap-4"> {/* Larger gap and stacked on small screens */}
            <AlertDialogCancel className="w-full sm:w-auto px-8 py-4 text-lg">취소</AlertDialogCancel> {/* Larger button */}
            <AlertDialogAction
              onClick={async (e) => {
                e.preventDefault();
                await handleSaveItemEdit();
              }}
              className="w-full sm:w-auto px-8 py-4 text-lg mac-solid-blue  text-white" // Larger button
            >
              저장
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>      <AlertDialog open={isDuplicateModalOpen} onOpenChange={setIsDuplicateModalOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>중복된 약품</AlertDialogTitle>
            <AlertDialogDescription>
              이미 재고에 등록되어 있는 약품입니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setIsDuplicateModalOpen(false)}>확인</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={isAlreadyInListModalOpen} onOpenChange={setIsAlreadyInListModalOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>이미 스캔된 약품</AlertDialogTitle>
            <AlertDialogDescription>
              이 약품은 현재 입고 목록에 이미 등록되어 있습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setIsAlreadyInListModalOpen(false)}>확인</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!modalAlert} onOpenChange={(open) => {
        if (!open) { // If the dialog is closing for any reason other than "확인" click
          setModalAlert(null);
        }
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>알림</AlertDialogTitle>
            <AlertDialogDescription>{modalAlert}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => {
              if (modalAlert === "입고 처리가 성공적으로 완료되었습니다.") {
                setShowSummary(false);
                navigate('/');
              }
              setModalAlert(null);
            }}>확인</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Success Modal */}
      <AlertDialog open={isSuccessModalOpen} onOpenChange={setIsSuccessModalOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>성공</AlertDialogTitle>
            <AlertDialogDescription>
              입고 처리가 성공적으로 완료되었습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => {
              navigate('/');
            }}>확인</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { QrCode, Trash2, AlertTriangle, Shield, Calendar, Check, ArrowLeft, RefreshCw, XCircle, Loader2 } from 'lucide-react';
import { useAuth } from "@/providers/AuthProvider";
import { useReceivingStore, type ScannedItem } from "@/store/receivingStore";
import { ReceivingSummaryScreen } from '@/components/features/receiving/ReceivingSummaryScreen';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/common/ui/alert-dialog';
import { validateInbound, commitInbound } from "@/api/inbound";
import { startSession, finishSession } from "@/api/sessions";
import { fetchMediItemByBarcode } from "@/api/medi";
import { updateInventory, type InventoryUpdateIn } from "@/api/inventory";
import beepSound from "@/assets/sound/short-beep.mp3";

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
  const [editFormData, setEditFormData] = useState({
    remaining_value: 0,
    is_opened: false,
    opened_at: "",
    expires_at: "",
    note: "",
  });
  // validation tracking: track when scannedItems last changed and when validation last passed
  const [lastScanUpdate, setLastScanUpdate] = useState<number>(0);
  const [lastValidatedAt, setLastValidatedAt] = useState<number>(0);
  
    const [lineErrors, setLineErrors] = useState<LineErrorMap>({});
  const [itemToEdit, setItemToEdit] = useState<string | null>(null);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);

  const { commitItems, validateItems, commitIndexMap } = useMemo(() => {
    const indexMap: number[] = [];
    const commit = scannedItems.flatMap((item, itemIndex) => {
      const rawList =
        item.rawBarcodes && item.rawBarcodes.length > 0
          ? item.rawBarcodes
          : Array.from({ length: Math.max(1, item.quantity) }, () => item.rawBarcode ?? item.barcode);
      const expiryWithTz = `${item.expiryDate}T23:59:59+09:00`;
      return rawList.map((raw) => {
        indexMap.push(itemIndex);
        return {
          barcode: item.barcode,
          rawBarcode: raw,
          expiry_date: expiryWithTz,
          quantity: 1,
          note: item.note ?? null,
        };
      });
    });
    const validate = scannedItems.map((item) => ({
      barcode: item.barcode,
      rawBarcode:
        item.rawBarcode ??
        (item.rawBarcodes && item.rawBarcodes.length > 0 ? item.rawBarcodes[0] : item.barcode),
      expiry_date: `${item.expiryDate}T23:59:59+09:00`,
      quantity: item.quantity,
      note: item.note ?? null,
    }));
    return { commitItems: commit, validateItems: validate, commitIndexMap: indexMap };
  }, [scannedItems]);
  const errorCount = useMemo(() => Object.keys(lineErrors).length, [lineErrors]);
  const successCount = useMemo(() => scannedItems.length - errorCount, [scannedItems, errorCount]);

  const devLog = useCallback((...args: unknown[]) => { if (import.meta.env.DEV) console.debug("[입고]", ...args) }, []);

  // update scan-timestamp whenever scannedItems change (used to validate whether validation is up-to-date)
  useEffect(() => {
    setLastScanUpdate(Date.now());
  }, [scannedItems]);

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
      alert(`세션 시작 중 오류: ${err.message ?? '알 수 없는 오류'}`);
      navigate(-1);
    }
  });

  const validateMutation = useMutation({ mutationFn: validateInbound });
  const commitMutation = useMutation({ mutationFn: commitInbound });
  const finishMutation = useMutation({ mutationFn: ({ sessionId, userId }: { sessionId: string; userId: number }) => finishSession(sessionId, { user_id: userId }) });
  const updateInventoryMutation = useMutation({ mutationFn: ({ instanceId, payload }: { instanceId: number; payload: InventoryUpdateIn }) => updateInventory(instanceId, payload) });
  
  const playBeep = useCallback(async () => {
    try {
      if (!audioRef.current) {
        const audio = new Audio(beepSound);
        audio.preload = "auto";
        audioRef.current = audio;
      }
      audioRef.current.currentTime = 0;
      await audioRef.current.play();
    } catch (err) { devLog("소리 재생 실패", err) }
  }, [devLog]);
  
  const fetchMasterInfo = useCallback(async (barcode: string) => {
    try {
      const data = await queryClient.fetchQuery({ queryKey: ["medi", barcode], queryFn: () => fetchMediItemByBarcode(barcode), staleTime: 1000 * 60 * 5 });
      setScannedItems(prev => prev.map(item => item.barcode === barcode ? { ...item, name: data.item_name, unit: data.unit, capacity: data.capacity, methods: data.method, isControlled: data.is_controlled, masterStatus: "found" } : item));
    } catch (err) {
      devLog("마스터 정보 조회 실패", err);
      setScannedItems(prev => prev.map(item => item.barcode === barcode ? { ...item, name: item.name || "(미등록)", masterStatus: "missing", warningMessage: "마스터 정보를 찾을 수 없습니다." } : item));
    }
  }, [devLog, queryClient, setScannedItems]);
  
  const handleBarcode = useCallback(async (barcode: string) => {
    console.log('[입고-SCAN] 바코드 수신:', barcode);
    const cleaned = barcode.trim();
    if (!cleaned) return;
    const parsed = parseGs1Barcode(cleaned);
    const gtin = parsed.gtin;
    const isExpiryDateValid = parsed.expiryDate !== null;
    const expiryDate = parsed.expiryDate ?? format(new Date(), "yyyy-MM-dd");
    console.log('[입고-SCAN] 파싱 결과:', { gtin, expiryDate, isExpiryDateValid });
    await playBeep();
    let shouldFetchMaster = false;
    setScannedItems(prev => {
      const index = prev.findIndex(item => item.barcode === gtin && item.expiryDate === expiryDate);
      if (index >= 0) {
        console.log('[입고-SCAN] ✅ 기존 항목 수량 증가:', gtin, 'quantity:', prev[index].quantity + 1);
        const next = [...prev];
        const currentRawList = next[index].rawBarcodes ?? (next[index].rawBarcode ? [next[index].rawBarcode] : []);
        next[index] = {
          ...next[index],
          quantity: next[index].quantity + 1,
          rawBarcode: parsed.raw,
          rawBarcodes: [...currentRawList, parsed.raw],
        };
        return next;
      }
      console.log('[입고-SCAN] ✅ 새로운 항목 추가:', gtin);
      shouldFetchMaster = true;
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
          quantity: 1,
          note,
          masterStatus: "loading",
        },
      ];
    });
    if (shouldFetchMaster) await fetchMasterInfo(gtin);

    if (!isExpiryDateValid) {
        setItemToEdit(parsed.raw);
    }
  }, [fetchMasterInfo, playBeep, setScannedItems, setItemToEdit]);
  
  const connectSocket = useCallback(() => {
    if (!WS_ENV_URL) {
      console.warn('[입고-WS] ❌ WS_ENV_URL이 설정되지 않음');
      return;
    }
    console.log('[입고-WS] 연결 시작:', WS_ENV_URL);
    const ws = new WebSocket(WS_ENV_URL);
    wsRef.current = ws;
    ws.onopen = () => {
      console.log('[입고-WS] ✅ 연결됨');
      devLog("웹소켓 연결됨");
      // START 메시지 전송
      try {
        const startPayload = JSON.stringify({ action: "START" });
        ws.send(startPayload);
        console.log('[입고-WS] ✅ START 메시지 전송됨');
      } catch (err) {
        console.error('[입고-WS] ❌ START 메시지 전송 실패:', err);
      }
    };
    ws.onclose = () => {
      console.log('[입고-WS] ⚠️ 연결 끊김');
      devLog("웹소켓 연결 끊김");
    };
    ws.onerror = (err) => {
      console.error('[입고-WS] ❌ 오류:', err);
      devLog("웹소켓 오류", err);
    };
    ws.onmessage = async (event) => {
      const raw = String(event.data ?? "");
      if (!raw) return;

      if (raw.trim().startsWith("{")) {
        try {
          const message = JSON.parse(raw) as { type?: string; data?: any };
          console.log('[입고-WS] JSON 메시지 수신:', message.type);
          if (message.type === 'SCAN_RESULT') {
            const codes = message.data;
            if (Array.isArray(codes)) {
              for (const code of codes) {
                if (typeof code === 'string') await handleBarcode(code);
              }
            } else if (typeof codes === 'string') {
              await handleBarcode(codes);
            }
            return;
          } else if (message.type === 'STATUS_CHANGE') {
            console.log('[입고-WS] ℹ️ 상태 변경:', message.data);
            return;
          }
          // 다른 타입의 JSON 메시지는 로그만 남기고 반환
          console.log('[입고-WS] ℹ️ 미처리 메시지 타입:', message.type);
          return;
        } catch (err) {
          console.error('[입고-WS] ❌ JSON 파싱 실패:', err);
          return;
        }
      }
      
      // 일반 텍스트 바코드 처리
      const barcode = parseBarcodePayload(raw);
      if (barcode) {
        await handleBarcode(barcode);
      }
    };
  }, [devLog, handleBarcode]);
  const cleanupSocket = useCallback(() => {
    if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
    wsRef.current?.close();
  }, []);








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

// ... (other functions) ...



  useEffect(() => {
    resetSession();
    if (currentUser?.id) startMutation.mutate({ user_id: currentUser.id, mode: "INBOUND" });
  }, [currentUser]);

  useEffect(() => {
    if (sessionId) connectSocket();
    return () => cleanupSocket();
  }, [sessionId, connectSocket, cleanupSocket]);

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
        setItemToEdit(null); // Reset the trigger
    }
}, [scannedItems, itemToEdit]);

  const sendForget = useCallback((rawBarcode: string | string[]) => {
    console.log('[입고-FORGET] 시작:', { wsRef: !!wsRef.current, readyState: wsRef.current?.readyState, rawBarcode });
    
    if (!wsRef.current) {
      console.warn('[입고-FORGET] ❌ WebSocket이 초기화되지 않음');
      return;
    }
    
    if (wsRef.current.readyState !== WebSocket.OPEN) {
      console.warn('[입고-FORGET] ❌ WebSocket 연결 안 됨. State:', wsRef.current.readyState, '(0=CONNECTING, 1=OPEN, 2=CLOSING, 3=CLOSED)');
      return;
    }
    
    try {
      const barcodes = Array.isArray(rawBarcode) ? rawBarcode : [rawBarcode];
      barcodes.forEach((barcode) => {
        const payload = JSON.stringify({ action: "FORGET", data: barcode });
        wsRef.current?.send(payload);
        console.log('[입고-FORGET] ✅ 전송 성공:', barcode);
        devLog('Sent FORGET for:', barcode);
      });
    } catch (err) {
      console.error('[입고-FORGET] ❌ 전송 실패:', err);
      devLog('Failed to send FORGET command', err);
    }
  }, [devLog]);

  const handleDelete = (id: string) => {
    console.log('[입고-DELETE] 삭제 시작:', id);
    const itemToDelete = scannedItems.find(item => item.id === id);
    console.log('[입고-DELETE] 삭제할 항목:', itemToDelete);
    
    const rawToForget =
      itemToDelete?.rawBarcodes && itemToDelete.rawBarcodes.length > 0
        ? itemToDelete.rawBarcodes
        : itemToDelete?.rawBarcode
          ? [itemToDelete.rawBarcode]
          : [];
    if (rawToForget.length > 0) {
      console.log('[입고-DELETE] FORGET 전송:', rawToForget);
      sendForget(rawToForget);
      // FORGET 명령이 Jetson에서 처리될 시간을 줌 (100ms)
      setTimeout(() => {
        console.log('[입고-DELETE] FORGET 처리 대기 완료');
      }, 100);
    }
    
    setScannedItems(scannedItems.filter(item => item.id !== id));
    setLineErrors({});
    console.log('[입고-DELETE] ✅ UI에서 삭제됨');
  };
  
  const handleValidate = async () => {
    setLineErrors({});
    if (validateItems.length === 0) return alert("검증할 항목이 없습니다.");
    
    // 프론트엔드 사전 검증: 유효기간 만료, 마스터 미등록
    const preErrors: LineErrorMap = {};
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    scannedItems.forEach((item, index) => {
      // 유효기간 만료 검증
      const expiryDate = new Date(item.expiryDate);
      expiryDate.setHours(0, 0, 0, 0);
      if (expiryDate < today) {
        preErrors[index] = "유효기간이 만료된 약품입니다.";
        return;
      }
      
      // 마스터 미등록 검증
      if (item.masterStatus === 'missing') {
        preErrors[index] = "마스터에 등록되지 않은 약품입니다.";
      }
    });
    
    // 프론트 검증 에러가 있으면 여기서 반환
    if (Object.keys(preErrors).length > 0) {
      setLineErrors(preErrors);
      alert("오류가 발견되었습니다. 각 항목을 확인해주세요.");
      return;
    }
    
    // 프론트 검증 통과 후 서버 검증 진행
    try {
      const result = await validateMutation.mutateAsync({ items: validateItems });
      if (result.errors?.length) {
        const newErrors: LineErrorMap = {};
        result.errors.forEach((e: any) => {
          const itemIndex = commitIndexMap[e.index];
          if (itemIndex === undefined) return;
          newErrors[itemIndex] = e.message;
        });
        setLineErrors(newErrors);
        alert("오류가 발견되었습니다. 각 항목을 확인해주세요.");
        // validation failed
        setLastValidatedAt(0);
      } else {
        alert("모든 항목이 성공적으로 검증되었습니다.");
        // mark validation as up-to-date
        setLastValidatedAt(Date.now());
      }
    } catch (err: any) { alert(`검증 중 오류 발생: ${err.message ?? '알 수 없는 오류'}`) }
  };

  const handleSaveItemEdit = async () => {
    if (editingItemIndex === null || editingInstanceId === null) return;
    
    try {
      // 입고 전: scannedItems 수정 (임시)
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
            };
          }
          return item;
        }));
        alert("임시 수정되었습니다.");
      } else {
        // 입고 후: API로 저장
        const payload: InventoryUpdateIn = {
          remaining_value: editFormData.remaining_value,
          is_opened: editFormData.is_opened,
          opened_at: editFormData.opened_at || null,
          expires_at: editFormData.expires_at,
          note: editFormData.note,
        };

        console.log("[입고-EDIT] 수정할 instanceId:", editingInstanceId);
        console.log("[입고-EDIT] API 전송할 payload:", payload);
        console.log("[입고-EDIT] formData 원본:", editFormData);
        
        const result = await updateInventoryMutation.mutateAsync({
          instanceId: editingInstanceId,
          payload,
        });
        console.log("[입고-EDIT] API 응답:", result);
        // reflect the change in local scannedItems so card shows updated values immediately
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
            };
          }));
          // mark that scanned items changed (invalidate previous validation)
          setLastScanUpdate(Date.now());
        }
        alert("정보가 성공적으로 업데이트되었습니다.");
      }

      // 사용자가 항목을 수정했을 때, 해당 항목의 오류를 즉시 제거합니다.
      // 수정은 오류를 해결하려는 시도로 간주합니다.
      if (editingItemIndex !== null && lineErrors[editingItemIndex]) {
        const { [editingItemIndex]: _, ...restErrors } = lineErrors;
        setLineErrors(restErrors);
      }
      
      setEditingItemIndex(null);
      setEditingInstanceId(null);
    } catch (err: any) {
      alert(`업데이트 중 오류 발생: ${err.message ?? '알 수 없는 오류'}`);
    }
  };

  const handleResetAndForget = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      const barcodesToForget = scannedItems.flatMap((item) => {
        if (item.rawBarcodes && item.rawBarcodes.length > 0) return item.rawBarcodes;
        if (item.rawBarcode) return [item.rawBarcode];
        return [];
      });
      if (barcodesToForget.length > 0) {
        sendForget(barcodesToForget);
      }
    }
    resetSession();
  }, [scannedItems, resetSession, sendForget]);

  const handleConfirm = () => {
    if (errorCount > 0) return alert('오류가 있는 항목을 먼저 해결해주세요.');
    if (scannedItems.length === 0) return alert('입고할 항목이 없습니다.');
    setShowSummary(true);
  };

  const isValidated = lastValidatedAt !== 0 && lastValidatedAt >= lastScanUpdate;

  const handleFinalConfirm = async () => {
    if (!sessionId || !currentUser?.id) {
      alert("세션이 만료되었거나 사용자를 찾을 수 없습니다. 다시 시도해주세요.");
      return;
    }
    try {
      const commitResult = await commitMutation.mutateAsync({
          session_id: sessionId,
          user_id: currentUser.id,
          items: commitItems,
      });
      
      console.log("[입고-FINAL] commitResult:", commitResult);
      console.log("[입고-FINAL] 현재 scannedItems:", scannedItems);
      
      const instanceIdsByItem = new Map<number, number[]>();
      const commitInstances = (commitResult as any).instances ?? [];
      commitInstances.forEach((instance: any, idx: number) => {
        const itemIndex = commitIndexMap[idx];
        if (itemIndex === undefined) return;
        const list = instanceIdsByItem.get(itemIndex) ?? [];
        list.push(instance.instance_id);
        instanceIdsByItem.set(itemIndex, list);
      });

      // ✅ 수정된 값들을 PATCH로 저장 (현재 scannedItems 직접 사용)
      const itemsToUpdate = scannedItems.map((item, idx) => {
        const instanceIds = instanceIdsByItem.get(idx) ?? [];
        const instanceId = instanceIds[0];
        return {
          ...item,
          instanceId,
          instanceIds,
        };
      });
      
      console.log("[입고-FINAL] 저장할 항목들:", itemsToUpdate);
      
      for (let i = 0; i < itemsToUpdate.length; i++) {
        const item = itemsToUpdate[i];
        const instanceIds = item.instanceIds ?? (item.instanceId ? [item.instanceId] : []);
        
        // 수정된 값이 있으면 저장
        const hasModifications = 
          (item.remaining_value !== undefined && item.remaining_value !== item.quantity) || 
          (item.is_opened !== undefined && item.is_opened !== false) || 
          (item.opened_at && item.opened_at !== "") || 
          (item.expires_at && item.expires_at !== item.expiryDate) || 
          (item.note && item.note !== "");
        
        console.log(`[입고-FINAL] 항목 ${i}:`, {
          barcode: item.barcode,
          instanceIds,
          hasModifications,
          remaining_value: item.remaining_value,
          is_opened: item.is_opened,
          opened_at: item.opened_at,
          expires_at: item.expires_at,
          note: item.note,
        });
        
        if (instanceIds.length > 0 && hasModifications) {
          for (const instanceId of instanceIds) {
            console.log(`[입고-FINAL] ✅ 항목 ${i}(instanceId: ${instanceId}) PATCH 전송`, {
              remaining_value: item.remaining_value,
              is_opened: item.is_opened,
              opened_at: item.opened_at || null,
              expires_at: item.expires_at,
              note: item.note,
            });
            
            try {
              const patchResult = await updateInventoryMutation.mutateAsync({
                instanceId,
                payload: {
                  remaining_value: item.remaining_value,
                  is_opened: item.is_opened,
                  opened_at: item.opened_at || null,
                  expires_at: item.expires_at,
                  note: item.note,
                },
              });
              console.log(`[입고-FINAL] ✅ 항목 ${i} 저장 성공:`, patchResult);
            } catch (err) {
              console.error(`[입고-FINAL] ❌ 항목 ${i} 저장 실패:`, err);
            }
          }
        }
      }
      
      // 입고 후 state 업데이트
      setScannedItems(itemsToUpdate);
      
      await finishMutation.mutateAsync({ sessionId, userId: currentUser.id });
      
      alert("입고 처리가 성공적으로 완료되었습니다.");
      setShowSummary(false);
      
      handleResetAndForget();
      navigate('/');
    } catch (err: any) {
      alert(`최종 확정 처리 중 오류 발생: ${err.message ?? '알 수 없는 오류'}`);
      setShowSummary(false);
    }
  };

  const handleBack = () => {
    if (scannedItems.length > 0) setIsBackConfirmModalOpen(true);
    else { 
      handleResetAndForget();
      navigate('/'); 
    }
  };

  const renderItemCard = (item: ScannedItem, index: number) => {
    const isExpired = new Date(item.expiryDate) < new Date();
    const lineError = lineErrors[index];
    const hasError = !!lineError;
    return (
      <div key={item.id} onClick={() => { setEditingItemIndex(index); setEditingInstanceId(item.instanceId || -1); setEditFormData({ remaining_value: item.remaining_value || item.quantity || 0, is_opened: item.is_opened || false, opened_at: item.opened_at || "", expires_at: item.expires_at || item.expiryDate, note: item.note || "" }); }} className={`relative bg-white border-2 rounded-lg p-3 flex flex-col justify-between shadow-md hover:shadow-lg transition-all min-h-[12rem] cursor-pointer ${hasError ? 'border-red-300 bg-red-50' : isExpired ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}>
        <div className="absolute top-2 right-2 z-10"><button onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }} className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded" title="스캔 취소"><Trash2 className="w-4 h-4 text-gray-600" /></button></div>
        <div>
          <div className="relative mb-2 pr-8">
            <h4 className="font-bold text-lg line-clamp-2">{item.name}</h4>
            {item.masterStatus === 'loading' && <span className="text-sm text-blue-500">로딩 중...</span>}
            {item.masterStatus === 'missing' && <span className="text-sm text-red-500">(미등록)</span>}
          </div>
          <div className="space-y-1 text-sm">
            <div className="flex items-center gap-2"><span className="text-gray-600">수량:</span><span className="font-semibold">{item.quantity}</span></div>
            <div className="flex items-center gap-1"><Calendar className="w-3 h-3 text-gray-500" /><span className="text-gray-600">유효기한:</span><span className={`font-semibold ${isExpired ? 'text-red-600' : ''}`}>{item.expiryDate}</span></div>
            <div className="text-gray-600">바코드: <span className="font-semibold text-xs break-all">{item.rawBarcode || item.barcode}</span></div>
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {item.isControlled && (<span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-red-600 text-white text-xs font-bold rounded"><Shield className="w-2.5 h-2.5" />향정</span>)}
            {isExpired && (<span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-red-600 text-white text-xs font-bold rounded"><XCircle className="w-2.5 h-2.5" />경과</span>)}
          </div>
          {hasError && (<div className="mt-2 p-1.5 bg-red-100 border border-red-300 rounded text-xs text-red-700"><strong>오류:</strong> {lineError}</div>)}
        </div>
      </div>
    );
  };

  if (startMutation.isPending) return <div className="flex items-center justify-center h-full"><Loader2 className="w-12 h-12 text-blue-600 animate-spin" /><p className="ml-4 text-lg font-semibold">세션을 시작하는 중입니다...</p></div>;
  if (!sessionId) return <div className="flex flex-col items-center justify-center h-[calc(100vh-180px)] gap-6"><h2 className="text-2xl font-bold">입고 시작</h2><p className="text-gray-600">카드를 태그하여 사용자를 인증해주세요.</p>{startMutation.error && <div className="bg-yellow-50 border-2 border-yellow-300 text-yellow-800 px-4 py-3 rounded-lg">세션 시작 실패: {(startMutation.error as any).message}</div>}</div>;
  if (showSummary) return <ReceivingSummaryScreen onBack={() => setShowSummary(false)} onConfirm={handleFinalConfirm} />;

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-4">
          <button onClick={handleBack} className="p-3 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-100 hover:border-gray-400 transition-colors"><ArrowLeft className="w-6 h-6 text-gray-700" /></button>
          <div className="flex items-center justify-between flex-1">
            <div><div className="text-sm text-gray-600 mb-1">진행 중 세션</div><div className="font-bold text-lg">입고 업무 - {format(new Date(sessionStartedAt || Date.now()), 'yyyy-MM-dd HH:mm')}</div></div>
            <div className="flex items-center gap-6">
              <div className="text-center"><div className="text-2xl font-bold text-blue-600">{successCount}건</div><div className="text-xs text-gray-600">정상</div></div>
              {errorCount > 0 && (<><div className="h-10 w-px bg-gray-300" /><div className="text-center"><div className="text-2xl font-bold text-red-600">{errorCount}건</div><div className="text-xs text-gray-600">오류</div></div></>)}
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto mb-4">
        {scannedItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-400 py-12"><QrCode className="w-16 h-16 mb-4" /><p className="text-lg font-semibold">바코드 스캐너를 사용하여 약품을 스캔하세요.</p><p className="text-sm">입고할 약품 목록이 여기에 표시됩니다.</p></div>
        ) : (
          <><h3 className="text-lg font-bold mb-3">입고 리스트 ({scannedItems.length}건)</h3><div className="grid grid-cols-2 md:grid-cols-4 gap-3">{scannedItems.map((item, index) => renderItemCard(item, index))}</div></>
        )}
      </div>

      <div className="bg-white border-t-2 border-gray-200 pt-4 flex gap-4">
        <button onClick={handleValidate} className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gray-100 hover:bg-gray-200 rounded-lg font-bold text-lg"><RefreshCw className="w-6 h-6" />전체 유효성 검사</button>
        <button onClick={handleConfirm} disabled={scannedItems.length === 0 || commitMutation.isPending || !isValidated} className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-lg disabled:bg-gray-300 disabled:cursor-not-allowed"><Check className="w-6 h-6" />입고 확정 ({successCount}건)</button>
      </div>

      <AlertDialog open={isBackConfirmModalOpen} onOpenChange={setIsBackConfirmModalOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><div className="flex items-start gap-4"><div className="flex-shrink-0 p-3 bg-red-100 rounded-full"><AlertTriangle className="w-6 h-6 text-red-600" /></div><div className="flex-1"><AlertDialogTitle className="text-xl font-bold">업무를 중단하시겠습니까?</AlertDialogTitle><AlertDialogDescription className="mt-2 text-base text-gray-600">현재 스캔한 입고 목록이 모두 삭제됩니다. 정말로 뒤로 가시겠습니까?</AlertDialogDescription></div></div></AlertDialogHeader>
          <AlertDialogFooter className="mt-6 sm:justify-end gap-3">
            <AlertDialogCancel className="w-full sm:w-auto px-8 py-3 text-lg">취소</AlertDialogCancel>
            <AlertDialogAction onClick={() => { handleResetAndForget(); navigate('/'); }} className="w-full sm:w-auto px-8 py-3 text-lg bg-black text-white hover:bg-gray-800">확인</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={editingItemIndex !== null} onOpenChange={(open) => { if (!open) setEditingItemIndex(null); }}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>약품 정보 수정</AlertDialogTitle>
            <AlertDialogDescription>입고된 약품의 정보를 수정할 수 있습니다.</AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4 my-4">
            <div>
              <label className="block text-sm font-semibold mb-1">수량</label>
              <input
                type="number"
                value={editFormData.remaining_value}
                onChange={(e) => setEditFormData({ ...editFormData, remaining_value: Number(e.target.value) })}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                step="0.01"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">개봉 여부</label>
              <input
                type="checkbox"
                checked={editFormData.is_opened}
                onChange={(e) => setEditFormData({ ...editFormData, is_opened: e.target.checked })}
                className="w-4 h-4"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">개봉 시간</label>
              <input
                type="datetime-local"
                value={editFormData.opened_at}
                onChange={(e) => setEditFormData({ ...editFormData, opened_at: e.target.value })}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                disabled={!editFormData.is_opened}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">유효기한</label>
              <input
                type="date"
                value={editFormData.expires_at}
                onChange={(e) => setEditFormData({ ...editFormData, expires_at: e.target.value })}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">메모</label>
              <textarea
                value={editFormData.note}
                onChange={(e) => setEditFormData({ ...editFormData, note: e.target.value })}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                rows={2}
              />
            </div>
          </div>
          <AlertDialogFooter className="mt-6 gap-3">
            <AlertDialogCancel className="px-6 py-2">취소</AlertDialogCancel>
            <AlertDialogAction
              onClick={async (e) => {
                e.preventDefault();
                await handleSaveItemEdit();
              }}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white"
            >
              저장
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

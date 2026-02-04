import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { QrCode, Trash2, Check, ArrowLeft, Loader2, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import { useDispensingStore, ScannedDispensingItem } from '@/store/dispensingStore';
import { DispensingDisposalModal } from '@/components/features/dispensing/DispensingDisposalModal';
import { DispensingSummaryScreen } from '@/components/features/dispensing/DispensingSummaryScreen';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/common/ui/alert-dialog';
import { format } from 'date-fns';
import { useMutation } from '@tanstack/react-query';
import { startSession } from '@/api/sessions';
import { validateOutbound, commitOutbound } from '@/api/outbound';
import { fetchMediItemByBarcode } from '@/api/medi';
import beepSound from "@/assets/sound/short-beep.mp3";

const WS_ENV_URL = (import.meta.env.VITE_JETSON_WS_URL as string | undefined) || (import.meta.env.VITE_BARCODE_WS_URL as string | undefined) || "";

const parseGs1Barcode = (raw: string) => {
  const trimmed = raw.trim();
  const matches = [...trimmed.matchAll(/\((\d{2})\)([^()]+)/g)];
  const data: Record<string, string> = {};
  for (const match of matches) {
    const key = match[1];
    const value = match[2];
    if (key && value) data[key] = value;
  }
  const gtin = data["01"] ?? null;
  return { gtin, raw: trimmed };
};

export function DispensingScreen() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const {
    sessionId,
    sessionStartedAt,
    scannedItems,
    setSessionId,
    setSessionStartedAt,
    addItem,
    removeItem,
    resetSession,
  } = useDispensingStore();

  const [showSummary, setShowSummary] = useState(false);
  const [isBackConfirmModalOpen, setIsBackConfirmModalOpen] = useState(false);
  const [disposingItem, setDisposingItem] = useState<ScannedDispensingItem | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  
  const devLog = useCallback((...args: unknown[]) => { if (import.meta.env.DEV) console.debug("[출고]", ...args) }, []);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  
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

  const handleBarcode = useCallback(async (barcode: string) => {
    const trimmedBarcode = barcode.trim();
    if (!trimmedBarcode) return;

    devLog('바코드 수신:', trimmedBarcode);
    await playBeep();
    
    if (scannedItems.some(item => item.rawBarcode === trimmedBarcode)) {
      devLog('이미 목록에 있는 바코드입니다:', trimmedBarcode);
      return;
    }

    try {
      // 1. 검증 요청 (수량 0으로 보내도 백엔드가 무시하므로 괜찮음)
      const validationResult = await validateOutbound({ 
        lines: [{ raw_barcode: trimmedBarcode, quantity: 0 }] 
      });

      if (!validationResult.ok || validationResult.errors?.length) {
        const errorMsg = validationResult.errors?.[0]?.message || "재고를 찾을 수 없습니다.";
        throw new Error(errorMsg);
      }

      // 2. 서버에서 받은 전량(remaining_value) 정보 확인
      const validatedInfo = validationResult.validated_items?.find(v => v.raw_barcode === trimmedBarcode);
      if (!validatedInfo) {
          throw new Error("서버에서 상세 정보를 받지 못했습니다.");
      }

      const { gtin } = parseGs1Barcode(trimmedBarcode);
      if (!gtin) throw new Error("바코드 파싱 실패");
      
      const masterData = await fetchMediItemByBarcode(gtin);
      
      const newItem: ScannedDispensingItem = {
        rawBarcode: trimmedBarcode,
        instance_id: validatedInfo.instance_id, 
        item_name: masterData.item_name,
        unit: masterData.unit,
        mode: 'DISPENSE',
        quantity: validatedInfo.remaining_value, // [자동입력] 전량
        status: 'valid',
      };
      
      addItem(newItem);

    } catch (err: any) {
      devLog('항목 추가 실패:', err);
      setApiError(err.message || '알 수 없는 오류가 발생했습니다.');
    }
  }, [scannedItems, addItem, devLog, playBeep]);

  const connectSocket = useCallback(() => {
    if (!WS_ENV_URL) return;
    const ws = new WebSocket(WS_ENV_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      try { ws.send(JSON.stringify({ action: "START" })); } catch (err) {}
    };
    ws.onmessage = async (event) => {
      const raw = String(event.data ?? "");
      if (!raw) return;
      if (raw.trim().startsWith("{")) {
        try {
          const message = JSON.parse(raw);
          if (message.type === 'SCAN_RESULT') {
            const codes = message.data;
            if (Array.isArray(codes)) {
              for (const code of codes) await handleBarcode(code);
            } else if (typeof codes === 'string') {
              await handleBarcode(codes);
            }
          }
        } catch {}
      } else if (raw.trim()) {
          await handleBarcode(raw);
      }
    };
  }, [handleBarcode]);

  const startMutation = useMutation({
    mutationFn: startSession,
    onSuccess: (data) => {
      setSessionId(data.session_id);
      setSessionStartedAt(data.started_at);
    },
  });

const commitMutation = useMutation({
    mutationFn: async () => {
      if (!sessionId || !currentUser?.id) throw new Error("세션 정보 없음");
      
      const itemsToCommit = scannedItems.map(item => ({
          raw_barcode: item.rawBarcode,
          quantity: item.quantity 
      }));

      await commitOutbound({
          session_id: sessionId,
          user_id: currentUser.id,
          // [수정] items -> lines 로 변경해야 백엔드가 인식합니다.
          lines: itemsToCommit 
      });
    },
    onSuccess: () => {
      alert("출고가 성공적으로 확정되었습니다.");
      resetSession();
      navigate('/');
    },
    onError: (err: any) => {
      alert(`최종 확정 처리 중 오류 발생: ${err.message}`);
      setShowSummary(false);
    }
  });
  
  const handleFinalConfirm = () => commitMutation.mutate();
  const handleBack = () => {
    if (scannedItems.length > 0) setIsBackConfirmModalOpen(true);
    else { resetSession(); navigate('/'); }
  };

  useEffect(() => {
    resetSession();
    if (currentUser?.id) startMutation.mutate({ user_id: currentUser.id, mode: "OUTBOUND" });
  }, [currentUser, resetSession]);

  useEffect(() => {
    if (sessionId) connectSocket();
    return () => { wsRef.current?.close(); };
  }, [sessionId, connectSocket]);
  
  if (startMutation.isPending) return <div className="flex items-center justify-center h-full"><Loader2 className="w-12 h-12 text-blue-600 animate-spin" /><p className="ml-4 text-lg font-semibold">세션을 시작하는 중입니다...</p></div>;
  if (!sessionId) return <div className="flex flex-col items-center justify-center h-[calc(100vh-180px)] gap-6"><h2 className="text-2xl font-bold">출고 시작</h2><p className="text-gray-600">카드를 태그하여 사용자를 인증해주세요.</p></div>;

  const renderItemCard = (item: ScannedDispensingItem) => (
    <div key={item.rawBarcode} className="relative bg-white border-2 rounded-lg p-3 shadow-md min-h-[12rem]">
      <div className="absolute top-2 right-2 z-10">
        <button onClick={() => removeItem(item.rawBarcode)} className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded">
          <Trash2 className="w-4 h-4 text-gray-600" />
        </button>
      </div>
      <div>
        <h4 className="font-bold text-lg line-clamp-2">{item.item_name || '이름 정보 없음'}</h4>
        <div className="text-gray-600 text-xs break-all mt-2">바코드: {item.rawBarcode}</div>
        <div className="text-blue-600 font-bold mt-2">출고 수량: {item.quantity} (전량)</div>
        {item.status === 'error' && <div className="text-red-500 text-sm mt-1">{item.error_message}</div>}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      {showSummary ? (
        <DispensingSummaryScreen items={scannedItems} onBack={() => setShowSummary(false)} onConfirm={handleFinalConfirm} />
      ) : (
        <>
          <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-4">
              <button onClick={handleBack} className="p-3 bg-white border-2 border-gray-300 rounded-lg">
                <ArrowLeft className="w-6 h-6 text-gray-700" />
              </button>
              <div className="flex items-center justify-between flex-1">
                <div>
                  <div className="text-sm text-gray-600 mb-1">진행 중 세션</div>
                  <div className="font-bold text-lg">{sessionId ? `출고 업무 - ${format(new Date(sessionStartedAt || Date.now()), 'yyyy-MM-dd HH:mm')}`: '세션 시작 대기 중...'}</div>
                </div>
                <div className="text-center"><div className="text-2xl font-bold text-green-600">{scannedItems.length}건</div><div className="text-xs text-gray-600">출고 대상</div></div>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto mb-4">
            {scannedItems.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-400 py-12">
                <QrCode className="w-16 h-16 mb-4" /><p className="text-lg font-semibold">QR 코드 또는 바코드를 스캔하세요</p>
              </div>
            ) : (<div className="grid grid-cols-2 md:grid-cols-4 gap-3">{scannedItems.map(renderItemCard)}</div>)}
          </div>

          <div className="bg-white border-t-2 border-gray-200 pt-4 flex gap-4">
            <button onClick={() => handleBarcode(prompt("스캔할 전체 바코드 값을 입력하세요:") || "")} className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gray-100 hover:bg-gray-200 rounded-lg font-bold text-lg">
              <QrCode className="w-6 h-6" /> 수동 스캔
            </button>
            <button onClick={() => setShowSummary(true)} disabled={scannedItems.length === 0} className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold text-lg disabled:bg-gray-300">
              <Check className="w-6 h-6" /> 출고 확정 ({scannedItems.length}건)
            </button>
          </div>

          <DispensingDisposalModal isOpen={!!disposingItem} item={disposingItem} onClose={() => setDisposingItem(null)} onConfirm={() => {}} />
        </>
      )}

      <AlertDialog open={isBackConfirmModalOpen} onOpenChange={setIsBackConfirmModalOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>업무를 중단하시겠습니까?</AlertDialogTitle>
            <AlertDialogDescription>현재 스캔한 출고 목록이 모두 삭제됩니다.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction onClick={() => { resetSession(); navigate('/'); }}>확인</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      <AlertDialog open={!!apiError} onOpenChange={() => setApiError(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>오류</AlertDialogTitle>
            <AlertDialogDescription>{apiError}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setApiError(null)}>확인</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
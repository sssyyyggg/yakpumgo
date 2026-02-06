import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { QrCode, Trash2, Check, ArrowLeft, Loader2, Calendar, AlertTriangle, XCircle, ArchiveRestore } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import { useQueryClient } from '@tanstack/react-query';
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
import { commitDiscard } from '@/api/discard'; 
import { fetchMediItemByBarcode } from '@/api/medi';
import { fetchInventoryItemDetail } from '@/api/inventory';
import beepSound from "@/assets/sound/short-beep.mp3";
import { useBarcodeScanner } from '@/hooks/useBarcodeScanner';
import { VideoStreamPreview } from '@/components/common/ui/VideoStreamPreview';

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

type TabType = 'dispensing' | 'disposal';

export function DispensingScreen() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const queryClient = useQueryClient(); // Added initialization

  const {
    sessionId,
    sessionStartedAt,
    scannedItems,
    setSessionId,
    setSessionStartedAt,
    addItem,
    updateItem, 
    removeItem,
    resetSession,
  } = useDispensingStore();

  const [activeTab, setActiveTab] = useState<TabType>('dispensing');
  const [showSummary, setShowSummary] = useState(false);
  const [isBackConfirmModalOpen, setIsBackConfirmModalOpen] = useState(false);
  const [disposingItem, setDisposingItem] = useState<ScannedDispensingItem | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [expiryWarning, setExpiryWarning] = useState<{ barcode_id: string; expires_at: string } | null>(null);
  const [modalAlert, setModalAlert] = useState<string | null>(null);

  const isValidatingRef = useRef(false);
  const validateTimeoutRef = useRef<number | null>(null);

  const dispensingItems = useMemo(() => scannedItems.filter(item => item.mode === 'DISPENSE'), [scannedItems]);
  const disposalItems = useMemo(() => scannedItems.filter(item => item.mode === 'DISCARD'), [scannedItems]);
  const currentList = activeTab === 'dispensing' ? dispensingItems : disposalItems;

  const devLog = useCallback((...args: unknown[]) => { if (import.meta.env.DEV) console.debug("[출고]", ...args) }, []);


  

  const handleBarcode = useCallback(async (barcode: string) => {
    const trimmedBarcode = barcode.trim();
    if (!trimmedBarcode) return;

    devLog('바코드 수신:', trimmedBarcode);
    
    if (scannedItems.some(item => item.rawBarcode === trimmedBarcode)) {
      setModalAlert('이미 목록에 있는 약품입니다.');
      return;
    }

    // Immediately add item with loading state (optimistic update)
    const { gtin } = parseGs1Barcode(trimmedBarcode);
    const optimisticItem: ScannedDispensingItem = {
      rawBarcode: trimmedBarcode,
      mode: 'DISPENSE',
      quantity: 0,
      item_name: gtin ? `로딩 중... (${gtin})` : '로딩 중...',
      instance_id: 0,
      status: 'loading',
      loadingStage: 'parsing',
      unit: '',
      expires_at: undefined,
    };
    addItem(optimisticItem);
    setActiveTab('dispensing');

    // Background validation
    try {
      // Step 1: validateOutbound
      updateItem(trimmedBarcode, { loadingStage: 'validating' });
      const validationResult = await validateOutbound({ 
        lines: [{ raw_barcode: trimmedBarcode, quantity: 0 }] 
      });

      if (!validationResult.ok || validationResult.errors?.length) {
        const errorMsg = validationResult.errors?.[0]?.message || "재고를 찾을 수 없습니다.";
        
        // Check for inventory not found error
        if (typeof errorMsg === 'string' && errorMsg.startsWith("Inventory not found for barcode:")) {
          updateItem(trimmedBarcode, { status: 'error', error_message: '재고가 아닌 약품이 스캔되었습니다.' });
          setApiError('재고가 아닌 약품이 스캔되었습니다.');
          // Auto-delete after a short delay to show the message
          setTimeout(() => removeItem(trimmedBarcode), 2000);
          return;
        }
        
        updateItem(trimmedBarcode, { status: 'error', error_message: errorMsg });
        setApiError(errorMsg);
        return;
      }

      const validatedInfo = validationResult.validated_items?.find(v => v.raw_barcode === trimmedBarcode);
      if (!validatedInfo) {
        updateItem(trimmedBarcode, { status: 'error', error_message: '서버에서 상세 정보를 받지 못했습니다.' });
        setApiError('서버에서 상세 정보를 받지 못했습니다.');
        return;
      }

      const expiryRaw = validatedInfo.expires_at || (validatedInfo as any).expiresAt;
      console.log(`[디버그] 바코드: ${trimmedBarcode}, 서버 유효기한: ${expiryRaw}`);

      // Step 2: fetchMediItemByBarcode
      updateItem(trimmedBarcode, { loadingStage: 'fetching-master' });
      if (!gtin) {
        updateItem(trimmedBarcode, { status: 'error', error_message: '바코드 파싱 실패' });
        setApiError('바코드 파싱 실패');
        return;
      }
      
      const masterData = await fetchMediItemByBarcode(gtin);
      
      const todayStr = format(new Date(), "yyyy-MM-dd");
      let isExpired = false;
      if (expiryRaw) {
        const itemExpStr = format(new Date(expiryRaw), "yyyy-MM-dd");
        if (itemExpStr < todayStr) {
          isExpired = true;
        }
      }

      // Step 3: checking expiry and earlier instances
      updateItem(trimmedBarcode, { loadingStage: 'checking-expiry' });
      try {
        const inventoryDetail = await fetchInventoryItemDetail(masterData.item_id);
        if (inventoryDetail.instances && inventoryDetail.instances.length > 0) {
          const currentInstanceId = validatedInfo.instance_id;
          const currentExpiryStr = expiryRaw ? format(new Date(expiryRaw), "yyyy-MM-dd") : null;
          
          const earlierExpiryInstance = inventoryDetail.instances
            .filter(inst => inst.instance_id !== currentInstanceId && inst.expires_at)
            .reduce<{ expires_at: string; barcode_id: string | null } | null>((earliest, current) => {
              const currentExpiry = format(new Date(current.expires_at!), "yyyy-MM-dd");
              if (currentExpiry < todayStr) return earliest;
              if (currentExpiryStr && currentExpiry < currentExpiryStr) {
                if (!earliest || currentExpiry < format(new Date(earliest.expires_at), "yyyy-MM-dd")) {
                  return { expires_at: current.expires_at!, barcode_id: current.barcode_id || null };
                }
              }
              return earliest;
            }, null);
          
          if (earlierExpiryInstance) {
            setExpiryWarning(earlierExpiryInstance);
          }
        }
      } catch (err) {
        devLog('유통기한 경고 체크 실패:', err);
      }

      // All done - update item with final data
      const finalItem: ScannedDispensingItem = {
        rawBarcode: trimmedBarcode,
        instance_id: validatedInfo.instance_id,
        item_name: masterData.item_name,
        unit: masterData.unit,
        mode: isExpired ? 'DISCARD' : 'DISPENSE',
        quantity: validatedInfo.remaining_value,
        status: 'valid',
        expires_at: expiryRaw,
        disposalReason: isExpired ? '유효기한 경과' : undefined,
      };
      updateItem(trimmedBarcode, finalItem);

      if (isExpired) {
        setActiveTab('disposal');
      }

    } catch (err: any) {
      devLog('항목 추가 실패:', err);
      
      let displayMessage = err.message || '알 수 없는 오류가 발생했습니다.';
      const inventoryNotFoundPrefix = "Inventory not found for barcode:";
      
      // Check for inventory not found error
      if (typeof err.message === 'string' && err.message.startsWith(inventoryNotFoundPrefix)) {
        displayMessage = `재고가 아닌 약품이 스캔되었습니다.`;
        removeItem(trimmedBarcode); // Auto-delete the item
        setApiError(displayMessage);
        return;
      }
      
      updateItem(trimmedBarcode, { status: 'error', error_message: displayMessage });
      setApiError(displayMessage);
    }
  }, [scannedItems, addItem, updateItem, devLog, queryClient]);

  // start/stop scanner when session changes

  const { start: startScanner, stop: stopScanner, manualScan, sendMessage } = useBarcodeScanner({ wsUrl: WS_ENV_URL, onScan: async (raw) => { await handleBarcode(raw); }, beepSrc: beepSound });

  const cleanupSocket = useCallback(() => {
    if (validateTimeoutRef.current) window.clearTimeout(validateTimeoutRef.current);
    stopScanner();
  }, [stopScanner]);

  const goHome = useCallback(() => {
    cleanupSocket();
    navigate('/', { replace: true });
  }, [cleanupSocket, navigate]);

  const startMutation = useMutation({
    mutationFn: startSession,
    onSuccess: (data) => {
      setSessionId(data.session_id);
      setSessionStartedAt(data.started_at);
    },
  });

  const commitOutboundMutation = useMutation({
    mutationFn: async () => {
      if (!sessionId || !currentUser?.id) throw new Error("세션 정보 없음");
      const itemsToCommit = dispensingItems.map(item => ({
          raw_barcode: item.rawBarcode,
          quantity: item.quantity 
      }));
      await commitOutbound({
          session_id: sessionId,
          user_id: currentUser.id,
          lines: itemsToCommit 
      });
    },
    onError: (err: any) => setApiError(`출고 확정 오류: ${err.message}`)
  });

  const commitDiscardMutation = useMutation({
    mutationFn: async () => {
      if (!sessionId || !currentUser?.id) throw new Error("세션 정보 없음");
      
      const itemsToDiscard = disposalItems.map(item => ({
          raw_barcode: item.rawBarcode,
          quantity: item.quantity,
          reason: item.disposalReason || "기타"
      }));
      
      await commitDiscard({
          session_id: sessionId,
          user_id: currentUser.id,
          lines: itemsToDiscard 
      });
    },
    onError: (err: any) => setApiError(`폐기 확정 오류: ${err.message}`)
  });
  
  const handleFinalConfirm = () => {
    // A. 폐기 목록에 사유가 없는 아이템이 있는지 먼저 확인
    if (disposalItems.some(item => !item.disposalReason)) {
      setModalAlert("폐기 사유가 선택되지 않은 항목이 있습니다.");
      setActiveTab('disposal'); // 사용자가 오류를 쉽게 찾도록 폐기 탭으로 전환
      setShowSummary(false);    // 요약 화면을 닫고 문제가 있는 목록을 보여줌
      return;
    }

    // B. 출고와 폐기 API를 호출할 Promise 배열 생성
    const promises = [];
    if (dispensingItems.length > 0) {
      promises.push(commitOutboundMutation.mutateAsync());
    }
    if (disposalItems.length > 0) {
      promises.push(commitDiscardMutation.mutateAsync());
    }

    // C. 처리할 항목이 없으면 함수 종료
    if (promises.length === 0) {
      setModalAlert("처리할 항목이 없습니다.");
      return;
    }

    // D. Promise.all을 사용하여 모든 API 호출을 동시에 실행하고 모두 성공하기를 기다림
    Promise.all(promises)
      .then(() => {
        // E. 모든 작업이 성공했을 때만 성공 알림 및 세션 초기화
        setApiError("출고 및 폐기 처리가 성공적으로 완료되었습니다.");
        // resetSession();
        // navigate('/');
      })
      .catch((err) => {
        // F. 작업 중 하나라도 실패하면 오류 알림
        setApiError(`처리 중 오류가 발생했습니다: ${err.message}`);
      });
  };

  const handleBack = () => {
    if (scannedItems.length > 0) setIsBackConfirmModalOpen(true);
    else goHome();
  };

  const toggleItemMode = (rawBarcode: string, targetMode: 'DISPENSE' | 'DISCARD') => {
    const item = scannedItems.find(i => i.rawBarcode === rawBarcode);
    let defaultReason = item?.disposalReason;
    
    if (targetMode === 'DISCARD' && !defaultReason) {
        const todayStr = format(new Date(), "yyyy-MM-dd");
        if (item?.expires_at) {
            const expStr = format(new Date(item.expires_at), "yyyy-MM-dd");
            if (expStr < todayStr) defaultReason = "유효기한 경과";
        }
    }

    updateItem(rawBarcode, { mode: targetMode, disposalReason: defaultReason });
  };

  useEffect(() => {
    resetSession();
    if (currentUser?.id) startMutation.mutate({ user_id: currentUser.id, mode: "OUTBOUND" });
    
    // Cleanup: reset session on unmount
    return () => {
      resetSession();
    };
  }, [currentUser, resetSession]);

  useEffect(() => {
    if (sessionId) startScanner();
    return () => cleanupSocket();
  }, [sessionId, startScanner, cleanupSocket]);
  
  if (startMutation.isPending) return <div className="flex items-center justify-center h-full"><Loader2 className="w-12 h-12 text-blue-600 animate-spin" /><p className="ml-4 text-lg font-semibold">세션을 시작하는 중입니다...</p></div>;
  if (!sessionId) return <div className="flex flex-col items-center justify-center h-[calc(100vh-180px)] gap-6"><h2 className="text-2xl font-bold">출고 시작</h2><p className="text-gray-600">카드를 태그하여 사용자를 인증해주세요.</p></div>;

  const renderItemCard = (item: ScannedDispensingItem) => {
    const todayStr = format(new Date(), "yyyy-MM-dd");
    let isExpired = false;
    
    if (item.expires_at) {
        const itemExpStr = format(new Date(item.expires_at), "yyyy-MM-dd");
        if (itemExpStr < todayStr) {
            isExpired = true;
        }
    }

    const isDispensingMode = item.mode === 'DISPENSE';
    const isLoading = item.status === 'loading';
    const isError = item.status === 'error';

    const loadingStageLabel = {
      'parsing': '파싱 중...',
      'validating': '검증 중...',
      'fetching-master': '정보 조회 중...',
      'checking-expiry': '유통기한 확인 중...'
    }[item.loadingStage ?? 'parsing'];

    return (
      <div key={item.rawBarcode} className={`relative bg-white border-2 rounded-lg p-3 shadow-md min-h-[12rem] flex flex-col justify-between ${
        isError ? 'border-orange-400 bg-orange-50' : 
        isLoading ? 'border-blue-200 bg-blue-50' :
        isExpired ? 'border-red-400 bg-red-50' : 'border-gray-200'
      }`}>
        <div className="absolute top-2 right-2 z-10">
          <button onClick={() => removeItem(item.rawBarcode)} className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded">
            <Trash2 className="w-4 h-4 text-gray-600" />
          </button>
        </div>
        <div>
          <h4 className="font-bold text-lg line-clamp-2">{item.item_name || '이름 정보 없음'}</h4>
          <div className="text-gray-600 text-xs break-all mt-2">바코드: {item.rawBarcode}</div>
          
          {isLoading && (
            <div className="mt-3 flex items-center gap-2 text-blue-600">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm font-semibold">{loadingStageLabel}</span>
            </div>
          )}
          
          {isError && (
            <div className="mt-3 p-2 bg-orange-100 border border-orange-300 rounded text-xs text-orange-700 font-semibold">
              ⚠️ {item.error_message || '오류 발생'}
            </div>
          )}
          
          {!isLoading && !isError && (
            <>
              <div className="text-blue-600 font-bold mt-2">수량: {item.quantity} (전량)</div>
              
              {item.expires_at && (
                <div className="flex items-center gap-1 text-sm mt-2">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <span className={`font-semibold ${isExpired ? 'text-red-600' : 'text-gray-700'}`}>
                    {format(new Date(item.expires_at), 'yyyy-MM-dd')}
                  </span>
                </div>
              )}

              {isExpired && (
                <div className="mt-2 flex items-center gap-1 text-red-600 text-xs font-bold">
                  <XCircle className="w-3 h-3" /> 유효기한 경과
                </div>
              )}
            </>
          )}
        </div>

        {!isLoading && !isError && (
          <div className="mt-4 pt-3 border-t border-gray-200/50">
            {isDispensingMode ? (
              isExpired ? (
                <button 
                  onClick={() => toggleItemMode(item.rawBarcode, 'DISCARD')}
                  className="w-full flex items-center justify-center gap-2 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg text-sm font-bold transition-colors"
                >
                  <AlertTriangle className="w-4 h-4" /> 폐기 대상으로 이동
                </button>
              ) : (
                <div className="text-center text-xs text-gray-400 py-2">정상 출고 대상</div>
              )
            ) : (
              <div className="space-y-2">
                <select 
                  value={item.disposalReason || ""}
                  onChange={(e) => updateItem(item.rawBarcode, { disposalReason: e.target.value })}
                  className="w-full text-sm p-1 border rounded bg-white"
                >
                  <option value="">사유 선택</option>
                  <option value="유효기한 경과">유효기한 경과</option>
                  <option value="파손/훼손">파손/훼손</option>
                  <option value="변질/오염">변질/오염</option>
                  <option value="기타">기타</option>
                </select>
                <button 
                  onClick={() => toggleItemMode(item.rawBarcode, 'DISPENSE')}
                  className="w-full flex items-center justify-center gap-2 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-bold transition-colors"
                >
                  <ArchiveRestore className="w-4 h-4" /> 출고 리스트로 복구
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-[calc(100vh-180px)] gap-4">
      {showSummary ? (
        <div className="flex-1">
          <DispensingSummaryScreen items={scannedItems} onBack={() => setShowSummary(false)} onConfirm={handleFinalConfirm} />
        </div>
      ) : (
        <>
          {/* Left Sidebar: Back + Stats + Camera */}
          <div className="w-64 flex-shrink-0 flex flex-col gap-3 overflow-y-auto p-2">
            {/* Back Button */}
            <button onClick={handleBack} className="p-3 bg-white border-2 border-gray-300 rounded-lg self-start">
              <ArrowLeft className="w-6 h-6 text-gray-700" />
            </button>

            {/* Stats Card */}
            <div className={`border-2 rounded-lg p-3 ${activeTab === 'disposal' ? 'bg-red-50 border-red-200' : 'bg-blue-50 border-blue-200'}`}>
              <div className="text-center">
                <div className={`text-3xl font-bold ${activeTab === 'disposal' ? 'text-red-600' : 'text-blue-600'}`}>
                  {currentList.length}건
                </div>
                <div className="text-xs text-gray-600 mt-2">
                  {activeTab === 'disposal' ? '폐기 대상' : '출고 대상'}
                </div>
              </div>
              <div className="mt-2 text-center text-sm text-gray-600">
                {activeTab === 'disposal' ? '폐기 리스트' : '출고 리스트'}
              </div>
            </div>

            {/* Video Preview - Larger */}
            <div className="flex justify-center flex-1 min-h-0">
              <div className="w-full">
                <VideoStreamPreview width={240} height={300} />
              </div>
            </div>
          </div>

          {/* Right Content Area: List + Buttons */}
          <div className="flex-1 flex flex-col gap-4">
            {/* Tab Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('dispensing')}
                className={`flex-1 px-6 py-3 rounded-lg font-bold text-lg transition-colors flex items-center justify-center gap-2 ${
                  activeTab === 'dispensing' 
                  ? 'bg-blue-50 text-blue-700 border-2 border-blue-200' 
                  : 'bg-white text-gray-400 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                출고 리스트 ({dispensingItems.length})
              </button>
              <button
                onClick={() => setActiveTab('disposal')}
                className={`flex-1 px-6 py-3 rounded-lg font-bold text-lg transition-colors flex items-center justify-center gap-2 ${
                  activeTab === 'disposal' 
                  ? 'bg-red-50 text-red-700 border-2 border-red-200' 
                  : 'bg-white text-gray-400 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                폐기 리스트 ({disposalItems.length})
              </button>
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto">
              {currentList.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center text-gray-400 py-12">
                  {activeTab === 'dispensing' ? (
                    <>
                      <QrCode className="w-16 h-16 mb-4" />
                      <p className="text-lg font-semibold">QR 코드 또는 바코드를 스캔하세요</p>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-16 h-16 mb-4" />
                      <p className="text-lg font-semibold">폐기 처리된 항목이 없습니다</p>
                    </>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">{currentList.map(renderItemCard)}</div>
              )}
            </div>

            {/* Bottom Button - Only Confirm */}
            <div className="bg-white border-t-2 border-gray-200 pt-4 flex gap-4">
              <button 
                onClick={() => setShowSummary(true)} 
                disabled={currentList.length === 0} 
                className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-lg font-bold text-lg text-white disabled:bg-gray-300 ${
                  activeTab === 'disposal' 
                  ? 'bg-red-600 hover:bg-red-700' 
                  : 'bg-green-600 hover:bg-green-700'
                }`}
              >
                <Check className="w-6 h-6" /> 
                {activeTab === 'disposal' ? `폐기 확정 (${disposalItems.length}건)` : `출고 확정 (${dispensingItems.length}건)`}
              </button>
            </div>
          </div>

          <DispensingDisposalModal isOpen={!!disposingItem} item={disposingItem} onClose={() => setDisposingItem(null)} onConfirm={() => {}} />
        </>
      )}

      <AlertDialog open={isBackConfirmModalOpen} onOpenChange={setIsBackConfirmModalOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>업무를 중단하시겠습니까?</AlertDialogTitle>
            <AlertDialogDescription>현재 스캔한 목록이 모두 삭제됩니다.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setIsBackConfirmModalOpen(false); goHome(); }}>확인</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      <AlertDialog open={!!apiError} onOpenChange={() => setApiError(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{apiError === "출고 및 폐기 처리가 성공적으로 완료되었습니다." ? "성공" : "오류"}</AlertDialogTitle>
            <AlertDialogDescription>{apiError}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => {
              if (apiError === "출고 및 폐기 처리가 성공적으로 완료되었습니다.") {
                goHome();
              }
              setApiError(null);
            }}>확인</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!expiryWarning} onOpenChange={() => setExpiryWarning(null)}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-600" />
              <AlertDialogTitle>유통기한 주의</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="mt-4 text-base">
              유통기한이 더 얼마 안남은 동일 약품이 존재합니다.
              <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="text-sm font-semibold text-gray-700 mb-1">식별 번호</div>
                <div className="text-lg font-bold text-amber-700 break-all">{expiryWarning?.barcode_id || 'N/A'}</div>
                {expiryWarning?.expires_at && (
                  <>
                    <div className="text-sm font-semibold text-gray-700 mt-2 mb-1">유통기한</div>
                    <div className="text-lg font-bold text-red-600">
                      {format(new Date(expiryWarning.expires_at), "yyyy-MM-dd")}
                    </div>
                  </>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setExpiryWarning(null)} className="bg-blue-600 hover:bg-blue-700">
              확인
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

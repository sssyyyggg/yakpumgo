import { useState, useEffect } from 'react';
import { QrCode, Keyboard, Plus, Check, Edit2, Trash2, AlertTriangle, Shield, Calendar, RefreshCw, XCircle, ArrowLeft, Edit3, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import { ItemEditScreen } from '@/components/features/inventory/ItemEditScreen';
import { DispensingDisposalModal } from '@/components/features/dispensing/DispensingDisposalModal';
import { ReceivingSummaryScreen } from '@/components/features/receiving/ReceivingSummaryScreen';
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
import { Input } from '@/components/common/ui/input';
import { Button } from '@/components/common/ui/button';
import { format } from 'date-fns';
import { validateInbound, InboundValidateIn, InboundItemIn, ValidationResult, ValidationMessage } from '@/api/inbound';
import { startSession } from '@/api/sessions'; // 추가

interface ScannedItem {
  id: string; // Will use barcode as id for now
  barcode: string;
  medicineName: string;
  quantity: number;
  remainingPercent: number;
  expiryDate: string;
  isNarcotic: boolean;
  isExpiryWarning: boolean;
  isExpired: boolean;
  isTemporary: boolean;
  hasError?: boolean;
  errorMessage?: string;
  isModified?: boolean;
  lotNumber?: string;
  memo?: string;
  category?: string;
  storageTemp?: string;
  isDisposed?: boolean;
  disposalReason?: string;
  disposalMemo?: string;
  disposalBy?: string;
  note?: string | null;
}

type TabType = 'receiving' | 'disposed';

// Translation map for backend messages
const translatedMessages: { [key: string]: string } = {
  "barcode not found in item_master": "바코드가 등록되어 있지 않습니다.",
  "expiry_date is in the past": "유효기한이 이미 지났습니다.",
  "All fields are required.": "모든 필드를 입력해주세요.",
  "Quantity must be greater than 0.": "수량은 0보다 커야 합니다.",
  "Invalid expiry date. Please use YYYY-MM-DD format.": "유효하지 않은 유효기한입니다. YYYY-MM-DD 형식으로 입력해주세요.",
  "An active session already exists.": "이미 활성화된 세션이 존재합니다.",
  "Unknown error occurred": "알 수 없는 오류가 발생했습니다.",
  "세션을 시작할 수 없습니다: 사용자 정보가 없습니다.": "세션을 시작할 수 없습니다: 사용자 정보가 없습니다.",
  "세션 시작 중 오류가 발생했습니다: 알 수 없는 오류": "세션 시작 중 오류가 발생했습니다: 알 수 없는 오류",
  "Validation Failed": "유효성 검사에 실패했습니다."
};

const translateMessage = (message: string | undefined): string => {
  if (!message) return "";
  return translatedMessages[message] || message;
};

export function ReceivingScanScreen() {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth(); // Corrected: combined useAuth and removed duplicate navigate

  const [scannedItems, setScannedItems] = useState<ScannedItem[]>([]); // Initialize with empty array
  // ...
  const [activeTab, setActiveTab] = useState<TabType>('receiving');
  const [isScanning, setIsScanning] = useState(false);
  const [editingItem, setEditingItem] = useState<ScannedItem | null>(null);
  const [disposingItem, setDisposingItem] = useState<ScannedItem | null>(null);
  const [showDisposalScreen, setShowDisposalScreen] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [isBackConfirmModalOpen, setIsBackConfirmModalOpen] = useState(false);

  // 세션 상태 관리
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isSessionLoading, setIsSessionLoading] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);

  const [sessionStartTime] = useState<Date>(new Date()); // Store session start time for display

  // State for manual input
  const [barcodeInput, setBarcodeInput] = useState<string>('');
  const [quantityInput, setQuantityInput] = useState<number | ''>(1);
  const [expiryDateInput, setExpiryDateInput] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [newInputError, setNewInputError] = useState<string | null>(null);

  // Fetch or create session on component mount
  useEffect(() => {
    const initializeSession = async () => {
      if (!currentUser?.id) {
        setSessionError("세션을 시작할 수 없습니다: 사용자 정보가 없습니다.");
        setIsSessionLoading(false);
        return;
      }

      try {
        const sessionData = await startSession({
          user_id: currentUser.id,
          mode: "INBOUND",
        });
        setSessionId(sessionData.session_id);
        console.log("New session started:", sessionData.session_id);
      } catch (error: any) {
        const detail = error.detail;
        if (detail?.code === "ACTIVE_SESSION_EXISTS") {
          // If a session already exists, use it
          const existingSessionId = detail.active_session.session_id;
          setSessionId(existingSessionId);
          console.log(
            "An active session already exists. Reusing session:",
            existingSessionId
          );
        } else {
          const errorMessage = detail?.message || error.message || "알 수 없는 오류";
          setSessionError(`세션 시작 중 오류가 발생했습니다: ${errorMessage}`);
          alert(`세션 시작 중 오류가 발생했습니다. 이전 화면으로 돌아갑니다.`);
          navigate(-1);
        }
      } finally {
        setIsSessionLoading(false);
      }
    };

    initializeSession();
  }, [currentUser, navigate]);
  
  const receivingItems = scannedItems.filter(item => !item.isDisposed);
  const disposedItems = scannedItems.filter(item => item.isDisposed);
      
      const successCount = receivingItems.filter(item => !item.hasError && !item.isExpired).length;
      const errorCount = receivingItems.filter(item => item.hasError).length;
      const expiredCount = receivingItems.filter(item => item.isExpired).length;
    
      const handleAddManualItem = () => {
            setNewInputError(null);
            if (!barcodeInput || !quantityInput || !expiryDateInput) {
              setNewInputError(translateMessage('All fields are required.'));
              return;
            }
            if (quantityInput <= 0) {
              setNewInputError(translateMessage('Quantity must be greater than 0.'));
              return;
            }
            if (isNaN(new Date(expiryDateInput).getTime())) {
              setNewInputError(translateMessage('Invalid expiry date. Please use YYYY-MM-DD format.'));
              return;
            }    
        const newItem: ScannedItem = {
          id: barcodeInput, // Use barcode as ID for now
          barcode: barcodeInput,
          medicineName: `수동입력-${barcodeInput}`, // 임시 이름
          quantity: quantityInput,
          remainingPercent: 100,
          expiryDate: expiryDateInput,
          isNarcotic: false, // Default to false, will be validated by API
          isExpiryWarning: false,
          isExpired: false,
          isTemporary: true, // Mark as temporary until validated by API
        };
    
        setScannedItems(prev => [...prev, newItem]);
        setBarcodeInput('');
        setQuantityInput(1);
        setExpiryDateInput(format(new Date(), 'yyyy-MM-dd'));
      };
    
      const handleValidateScannedItems = async () => {
        // Only validate temporary items or items that haven't been successfully validated yet
        const itemsToValidate = receivingItems
          .filter(item => item.isTemporary || item.hasError) // Validate temporary items or those with errors
          .map(item => ({
            barcode: item.barcode,
            expiry_date: item.expiryDate,
            quantity: item.quantity,
            note: item.memo,
          }));
    
        if (itemsToValidate.length === 0) {
          console.log('No new or erroneous items to validate.');
          return;
        }
    
        try {
          const payload: InboundValidateIn = { items: itemsToValidate };
          const result: ValidationResult = await validateInbound(payload);
    
          setScannedItems(prevScannedItems => {
            return prevScannedItems.map(item => {
              // Reset error/warning states for items that were just validated
              const updatedItem = { ...item, hasError: false, errorMessage: undefined, isExpiryWarning: false };
    
                        // Apply errors from API response
                        const error = result.errors.find(
                          (err) => itemsToValidate[err.index]?.barcode === item.barcode
                        ); // Find error for this item based on barcode
                        if (error) {
                          updatedItem.hasError = true;
                          updatedItem.errorMessage = error.message;
                          updatedItem.isTemporary = true; // Mark as temporary again if it has an error
                        }    
              // Apply warnings from API response (e.g., expiry warning)
              const warning = result.warnings.find(warn => warn.code === 'EXPIRY_WARNING' && itemsToValidate[warn.index].barcode === item.barcode);
              if (warning) {
                updatedItem.isExpiryWarning = true;
              }
              
              // If no error, it's successfully validated (no longer temporary)
              if (!updatedItem.hasError && updatedItem.isTemporary) {
                updatedItem.isTemporary = false;
                // Optionally update medicineName or other details if API provides them
                updatedItem.medicineName = item.medicineName.startsWith('수동입력-') ? `API검증-${item.barcode}` : item.medicineName; // Placeholder update
              }
              
              return updatedItem;
            });
                });
                if (result.ok) {
                  alert('모든 항목이 성공적으로 검증되었습니다.');
                } else if (result.errors.length > 0) {
                  alert(translateMessage('Validation Failed') + '\n일부 항목에서 오류가 발견되었습니다. 내용을 확인해주세요.');
                } else if (result.warnings.length > 0) {
                  alert('일부 항목에 경고가 있습니다.');
                }
          
          
              } catch (error) {
                console.error('Failed to validate inbound items:', error);
                alert(translateMessage('Unknown error occurred') + '\n입고 품목 검증 중 오류가 발생했습니다.');
              }      };
    
      const handleEdit = (id: string) => {
        const item = receivingItems.find(item => item.id === id);
        if (item) {
          setEditingItem(item);
        }
      };
    
      const handleDelete = (id: string) => {
        setScannedItems(scannedItems.filter(item => item.id !== id));
      };
    
      const handleOpenDisposalScreen = () => {
        setShowDisposalScreen(true);
      };
    
      const handleDisposalConfirm = (disposalItems: any[]) => {
        // 폐기 아이템들을 scannedItems에 추가
        const newDisposalItems = disposalItems.map(item => ({
          ...item,
          isDisposed: true,
          disposalBy: '김약사',
        }));
        
        setScannedItems([...scannedItems, ...newDisposalItems]);
        setShowDisposalScreen(false);
        setActiveTab('disposed');
      };
    
      const handleConfirm = () => {
            if (errorCount > 0) {
              alert('오류가 있는 항목을 먼저 해결해주세요.');
              return;
            }
            // Check if all items are validated (not temporary)
            const unvalidatedItems = receivingItems.filter(item => item.isTemporary);
            if (unvalidatedItems.length > 0) {
              alert('검증되지 않은 항목이 있습니다. 먼저 "전체 유효성 검사"를 진행해주세요.');
              return;
            }
            if (!sessionId) {
              alert(translateMessage('세션 ID가 유효하지 않습니다. 페이지를 새로고침 해주세요.'));
              return;
            }
        
            setShowSummary(true);
          };
        
          const handleFinalConfirm = () => {
            setShowSummary(false);
            // 업무 완료 후 모달을 띄우지 않고 바로 메인 화면으로 이동합니다.
            navigate('/');
          };
        
          const handleEditSave = (updatedItem: ScannedItem) => {
            setScannedItems(scannedItems.map(item => item.id === updatedItem.id ? updatedItem : item));
            setEditingItem(null);
          };
        
          const handleEditCancel = () => {
            setEditingItem(null);
          };
        
            const handleBack = () => {
              if (receivingItems.length > 0) {
                setIsBackConfirmModalOpen(true);
              } else {
                navigate('/');
              }
            };      const handleDispose = (item: ScannedItem) => {
        setDisposingItem(item);
      };
    
      const handleDisposalModalConfirm = (data: any) => {
        if (disposingItem) {
          const updatedItems = scannedItems.map(i =>
            i.id === disposingItem.id
              ? {
                  ...i,
                  isDisposed: true,
                  disposalReason: data.reason,
                  disposalBy: '김약사',
                }
              : i
          );
          setScannedItems(updatedItems);
          setDisposingItem(null);
          setActiveTab('disposed');
        }
      };
    
        const renderItemCard = (item: ScannedItem, isDisposedTab: boolean) => (
    
          <div
    
            key={item.id}
    
            className={`relative bg-white border-2 rounded-lg p-3 flex flex-col justify-between shadow-md hover:shadow-lg transition-all min-h-[12rem] ${
    
              item.hasError 
    
                ? 'border-red-300 bg-red-50' 
    
                : item.isExpired 
    
                ? 'border-red-400 bg-red-50' 
    
                : 'border-gray-200'
    
            }`}
    
          >
    
            {/* Top-right controls */}
    
            {!isDisposedTab && (
    
              <div className="absolute top-2 right-2 z-10 flex flex-col items-end gap-1">
    
                <button
    
                  onClick={() => handleDelete(item.id)}
    
                  className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded"
    
                  title="스캔 취소"
    
                >
    
                  <Trash2 className="w-4 h-4 text-gray-600" />
    
                </button>
    
                {item.isTemporary && !item.hasError && (
    
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-yellow-500 text-white text-xs font-bold rounded">
    
                    미검증
    
                  </span>
    
                )}
    
              </div>
    
            )}
    
      
    
            <div>
    
              <div className="relative mb-2 pr-8">
    
                <h4 className="font-bold text-lg line-clamp-2">{item.medicineName}</h4>
    
                {isDisposedTab && (
    
                  <span className="absolute bottom-0 right-0 inline-flex items-center gap-1 px-1.5 py-0.5 bg-gray-600 text-white text-xs font-bold rounded">
    
                    폐기 완료
    
                  </span>
    
                )}
    
              </div>
    
      
    
              <div className="space-y-1 text-sm">
    
                <div className="flex items-center gap-2">
    
                  <span className="text-gray-600">수량:</span>
    
                  <span className="font-semibold">{item.quantity}</span>
    
                </div>
    
                <div className="flex items-center gap-1">
    
                  <Calendar className="w-3 h-3 text-gray-500" />
    
                  <span className="text-gray-600">유효기한:</span>
    
                  <span className={`font-semibold ${item.isExpired ? 'text-red-600' : ''}`}>
    
                    {item.expiryDate}
    
                  </span>
    
                </div>
    
                {item.barcode && (
    
                  <div className="text-gray-600">
    
                    바코드: <span className="font-semibold">{item.barcode}</span>
    
                  </div>
    
                )}
    
              </div>
    
      
    
              <div className="flex flex-wrap gap-1 mt-2">
    
                {item.isNarcotic && (
    
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-red-600 text-white text-xs font-bold rounded">
    
                    <Shield className="w-2.5 h-2.5" />
    
                    향정
    
                  </span>
    
                )}
    
                {item.isExpired && (
    
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-red-600 text-white text-xs font-bold rounded">
    
                    <XCircle className="w-2.5 h-2.5" />
    
                    경과
    
                  </span>
    
                )}
    
                {item.isExpiryWarning && (
    
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-orange-500 text-white text-xs font-bold rounded">
    
                    <AlertTriangle className="w-2.5 h-2.5" />
    
                    임박
    
                  </span>
    
                )}
    
                {item.isModified && !isDisposedTab && (
    
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-green-500 text-white text-xs font-bold rounded">
    
                    <RefreshCw className="w-2.5 h-2.5" />
    
                    변경됨
    
                  </span>
    
                )}
    
              </div>
    
              {item.hasError && (
    
                <div className="mt-2 p-1.5 bg-red-100 border border-red-300 rounded text-xs text-red-700">
    
                  <strong>오류:</strong> {translateMessage(item.errorMessage)}
    
                </div>
    
              )}
    
            </div>
    
      
    
            {!isDisposedTab && (
    
              <div className="flex items-center justify-end gap-2 mt-auto pt-2">
    
                {item.isExpired && (
    
                  <button
    
                    onClick={() => handleDispose(item)}
    
                    className="flex items-center justify-center gap-1 px-2 py-1.5 bg-red-100 hover:bg-red-200 rounded font-semibold text-red-600 text-sm"
    
                  >
    
                    <Trash2 className="w-4 h-4" />
    
                    폐기
    
                  </button>
    
                )}
    
                {/* The delete button was here, now moved to top right */}
    
              </div>
    
            )}
    
          </div>
    
        );
    
      if (isSessionLoading) {
        return (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
            <p className="ml-4 text-lg font-semibold">세션을 시작하는 중입니다...</p>
          </div>
        );
      }
    
      if (sessionError) {
        return (
          <div className="flex flex-col items-center justify-center h-full text-center text-red-600">
            <AlertTriangle className="w-16 h-16 mb-4" />
            <h2 className="text-2xl font-bold mb-2">세션 오류</h2>
            <p className="text-lg">{sessionError}</p>
            <Button onClick={() => navigate('/')} className="mt-6">홈으로 돌아가기</Button>
          </div>
        );
      }
    
      return (
        <div className="flex flex-col h-[calc(100vh-180px)]">
          {showDisposalScreen ? (
            <DispensingDisposalModal
              onBack={() => setShowDisposalScreen(false)}
              onConfirm={handleDisposalConfirm}
            />
          ) : showSummary && sessionId ? ( // sessionId가 있을 때만 렌더링
            <ReceivingSummaryScreen
              items={scannedItems.filter(item => !item.isDisposed && !item.hasError)} // Only pass valid items
              onBack={() => setShowSummary(false)}
              onConfirm={handleFinalConfirm}
              sessionId={sessionId}
            />
          ) : editingItem ? (
            <ItemEditScreen
              item={editingItem}
              onSave={handleEditSave}
              onCancel={handleEditCancel}
            />
          ) : (
            <>
              {/* 세션 정보 */}
              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-6">
                <div className="flex items-center gap-4">
                  {/* 뒤로가기 버튼 */}
                  <button
                    onClick={handleBack}
                    className="p-3 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-100 hover:border-gray-400 transition-colors"
                  >
                    <ArrowLeft className="w-6 h-6 text-gray-700" />
                  </button>
    
                  <div className="flex items-center justify-between flex-1">
                    <div>
                      <div className="text-sm text-gray-600 mb-1">진행 중 세션</div>
                      <div className="font-bold text-lg">입고 업무 - {format(sessionStartTime, 'yyyy-MM-dd HH:mm')}</div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{successCount}건</div>
                        <div className="text-xs text-gray-600">정상</div>
                      </div>
                      {errorCount > 0 && (
                        <>
                          <div className="h-10 w-px bg-gray-300" />
                          <div className="text-center">
                            <div className="text-2xl font-bold text-red-600">{errorCount}건</div>
                            <div className="text-xs text-gray-600">오류</div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
    
    
    
              {/* 탭 영역 */}
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setActiveTab('receiving')}
                  className={`px-6 py-3 rounded-lg font-bold text-lg transition-colors ${
                    activeTab === 'receiving'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  입고 리스트 ({receivingItems.length})
                </button>
                <button
                  onClick={() => setActiveTab('disposed')}
                  className={`px-6 py-3 rounded-lg font-bold text-lg transition-colors ${
                    activeTab === 'disposed'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  폐기 리스트 ({disposedItems.length})
                </button>
              </div>
              
              {/* 수동 추가 입력 필드 */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                <h3 className="font-bold text-lg mb-3">수동 입고 품목 추가</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                  <Input
                    placeholder="바코드"
                    value={barcodeInput}
                    onChange={(e) => setBarcodeInput(e.target.value)}
                    className="h-12 text-base"
                  />
                  <Input
                    type="number"
                    placeholder="수량"
                    value={quantityInput}
                    onChange={(e) => setQuantityInput(parseInt(e.target.value) || '')}
                    className="h-12 text-base"
                  />
                  <Input
                    type="date"
                    placeholder="유효기한 (YYYY-MM-DD)"
                    value={expiryDateInput}
                    onChange={(e) => setExpiryDateInput(e.target.value)}
                    className="h-12 text-base"
                  />
                </div>
                {newInputError && <p className="text-red-500 text-sm mb-3">{newInputError}</p>}
                <Button
                  onClick={handleAddManualItem}
                  className="w-full h-12 text-lg font-bold bg-green-600 hover:bg-green-700"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  수동 품목 추가
                </Button>
              </div>
    
              {/* 항목 리스트 */}
              <div className="flex-1 overflow-y-auto mb-4">
                {activeTab === 'receiving' ? (
                  receivingItems.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-400 py-12">
                      <QrCode className="w-16 h-16 mb-4" />
                      <p className="text-lg font-semibold">QR 코드 또는 바코드를 스캔하거나 수동으로 추가하세요</p>
                      <p className="text-sm">입고할 약품 목록이 여기에 표시됩니다</p>
                    </div>
                  ) : (
                    <>
                      <h3 className="text-lg font-bold mb-3">
                        입고 리스트 ({receivingItems.length}건)
                      </h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {receivingItems.map((item) => renderItemCard(item, false))}
                      </div>
                    </>
                  )
                ) : (
                  disposedItems.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-400 py-12">
                      <Trash2 className="w-16 h-16 mb-4" />
                      <p className="text-lg font-semibold">폐기 처리된 항목이 없습니다</p>
                    </div>
                  ) : (
                    <>
                      <h3 className="text-lg font-bold mb-3">
                        폐기 리스트 ({disposedItems.length}건)
                      </h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {disposedItems.map((item) => renderItemCard(item, true))}
                      </div>
                    </>
                  )
                )}
              </div>
    
              {/* 하단 고정 버튼 */}
              <div className="bg-white border-t-2 border-gray-200 pt-4 flex gap-4">
                <button
                  onClick={handleValidateScannedItems}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gray-100 hover:bg-gray-200 rounded-lg font-bold text-lg"
                >
                  <RefreshCw className="w-6 h-6" />
                  전체 유효성 검사
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={receivingItems.length === 0 || errorCount > 0}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-lg disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  <Check className="w-6 h-6" />
                  입고 확정 ({successCount}건)
                </button>
              </div>
    
              {/* 개별 폐기 처리 모달 */}
              <DispensingDisposalModal
                isOpen={!!disposingItem}
                item={disposingItem}
                onClose={() => setDisposingItem(null)}
                onConfirm={handleDisposalModalConfirm}
              />
            </>
          )}
    
          <AlertDialog open={isBackConfirmModalOpen} onOpenChange={setIsBackConfirmModalOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 p-3 bg-red-100 rounded-full">
                    <AlertTriangle className="w-6 h-6 text-red-600" />
                  </div>
                  <div className="flex-1">
                    <AlertDialogTitle className="text-xl font-bold">
                      업무를 중단하시겠습니까?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="mt-2 text-base text-gray-600">
                      현재 스캔한 입고 목록이 모두 삭제됩니다. 정말로 뒤로 가시겠습니까?
                    </AlertDialogDescription>
                  </div>
                </div>
              </AlertDialogHeader>
              <AlertDialogFooter className="mt-6 sm:justify-end gap-3">
                <AlertDialogCancel className="w-full sm:w-auto px-8 py-3 text-lg">
                  취소
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => navigate('/')}
                  className="w-full sm:w-auto px-8 py-3 text-lg bg-black text-white hover:bg-gray-800"
                >
                  확인
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      );
    }
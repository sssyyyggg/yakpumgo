import { useState } from 'react';
import { ArrowLeft, Package, AlertTriangle, Shield, Clock, Trash2, CreditCard, CheckCircle } from 'lucide-react';
import { InboundCommitIn, commitInbound } from '@/api/inbound'; // 추가
import { useAuth } from '@/providers/AuthProvider'; // 추가

interface ScannedItem {
  id: string;
  barcode: string; // 추가: ScannedItem 인터페이스에 barcode 필드 추가
  medicineName: string;
  quantity: number;
  remainingPercent: number;
  expiryDate: string;
  isNarcotic: boolean;
  isExpiryWarning: boolean;
  isExpired: boolean;
  isTemporary: boolean;
  lotNumber?: string;
  isDisposed?: boolean;
  disposalReason?: string;
  disposalMemo?: string;
  disposalBy?: string;
}

interface ReceivingSummaryScreenProps {
  items: ScannedItem[];
  onBack: () => void;
  onConfirm: () => void;
  sessionId: string; // 추가: sessionId prop
}

export function ReceivingSummaryScreen({ items, onBack, onConfirm, sessionId }: ReceivingSummaryScreenProps) {
  const { user } = useAuth(); // Moved hook to top level
  console.log("[ReceivingSummaryScreen] Component rendered. User from useAuth():", user); // 디버깅용 로그 추가

  const [isConfirmed, setIsConfirmed] = useState(false);
  const [isTagging, setIsTagging] = useState(false);

  // Add safety check for items
  const safeItems = items || [];
  
  const receivingItems = safeItems.filter(item => !item.isDisposed);
  const disposedItems = safeItems.filter(item => item.isDisposed);
  
  const totalItems = receivingItems.length;
  const totalQuantity = receivingItems.reduce((sum, item) => sum + item.quantity, 0);
  const hasNarcotic = receivingItems.some(item => item.isNarcotic);
  const expiryWarningCount = receivingItems.filter(item => item.isExpiryWarning).length;
  const temporaryItems = receivingItems.filter(item => item.isTemporary);
  const disposedCount = disposedItems.length;

  const handleConfirm = async () => {
    if (!isConfirmed) {
      alert('요약 로그 확인 체크박스를 선택해주세요.');
      return;
    }
    setIsTagging(true); // Show card tagging overlay

    try {
      const inboundItems: InboundCommitIn['items'] = receivingItems.map(item => ({
        barcode: item.barcode,
        expiry_date: item.expiryDate,
        quantity: item.quantity,
        note: item.disposalMemo || item.lotNumber, // Use disposalMemo or lotNumber as note
      }));

      const authUser = user;
      if (!authUser || !authUser.id) {
        throw new Error('사용자 ID를 찾을 수 없습니다.');
      }
      const currentUserId = authUser.id;

      const payload: InboundCommitIn = {
        session_id: sessionId,
        user_id: currentUserId,
        items: inboundItems,
      };

      const result = await commitInbound(payload);
      console.log('Commit Inbound Result:', result);
      alert(`입고가 성공적으로 확정되었습니다. 총 ${result.created_count}건 처리.`);
      onConfirm(); // Navigate to main screen
    } catch (error) {
      console.error('Failed to commit inbound items:', error);
      alert('입고 확정 중 오류가 발생했습니다: ' + (error as Error).message);
    } finally {
      setIsTagging(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      {/* 카드 태깅 중 오버레이 */}
      {isTagging && (
        <div className="fixed inset-0 bg-white bg-opacity-95 flex items-center justify-center z-50">
          <div className="text-center">
            <CreditCard className="w-20 h-20 mx-auto mb-4 text-blue-600 animate-pulse" />
            <p className="text-2xl font-bold mb-2">카드를 태깅해주세요</p>
            <p className="text-gray-600 text-lg">입고 확정을 위해 RFID 카드를 태깅하세요</p>
          </div>
        </div>
      )}

      {/* 상단 헤더 */}
      <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-blue-100 rounded"
          >
            <ArrowLeft className="w-6 h-6 text-blue-600" />
          </button>
          <div>
            <div className="text-sm text-gray-600 mb-1">입고 세션 진행 중</div>
            <h2 className="font-bold text-xl">입고 확정 전 요약</h2>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto mb-4 space-y-6">
        {/* 입고 항목 요약 */}
        <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
          <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
            <Package className="w-6 h-6 text-blue-600" />
            입고 항목 요약
          </h3>
          
          <div className="grid grid-cols-1 gap-6 mb-6">
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">총 입고 인스턴스</div>
              <div className="text-3xl font-bold text-blue-600">{totalItems}개</div>
            </div>
          </div>

          {/* 특별 주의 사항 */}
          <div className="space-y-3">
            {hasNarcotic && (
              <div className="flex items-start gap-3 p-4 bg-red-50 border-2 border-red-300 rounded-lg">
                <Shield className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-red-800 mb-1">향정신성의약품 포함</p>
                  <p className="text-sm text-red-700">
                    향정신성의약품이 포함되어 있습니다. 별도 관리 대장 기록이 필요합니다.
                  </p>
                </div>
              </div>
            )}

            {temporaryItems.length > 0 && (
              <div className="flex items-start gap-3 p-4 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
                <Clock className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-yellow-800 mb-2">임시 등록 약품 ({temporaryItems.length}건)</p>
                  <div className="space-y-1">
                    {temporaryItems.map(item => (
                      <div key={item.id} className="text-sm text-yellow-700">
                        • {item.medicineName} (잔량 {item.remainingPercent}%)
                      </div>
                    ))}
                  </div>
                  <p className="text-sm text-yellow-700 mt-2">
                    관리자 승인이 필요합니다.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 폐기 항목 영역 */}
        {disposedCount > 0 && (
          <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
            <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
              <Trash2 className="w-6 h-6 text-gray-600" />
              폐기 완료 항목
            </h3>

            <div className="bg-gray-50 border-2 border-gray-300 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="text-sm text-gray-600">폐기 완료</div>
                  <div className="text-2xl font-bold text-gray-700">{disposedCount}건</div>
                </div>
                <div className="text-right">
                  <CheckCircle className="w-8 h-8 text-gray-500" />
                </div>
              </div>
              <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                <p className="text-sm text-blue-800">
                  <strong>안내:</strong> 폐기 항목은 입고 커밋 대상이 아닙니다. 별도 폐기 관리 시스템에 기록됩니다.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {disposedItems.map(item => (
                <div key={item.id} className="bg-gray-50 border-2 border-gray-300 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-bold text-lg mb-1">{item.medicineName}</h4>
                      <div className="text-sm text-gray-600 space-y-1">
                        <div>잔량: {item.remainingPercent}%</div>
                        <div>유효기한: {item.expiryDate}</div>
                        {item.lotNumber && <div>LOT: {item.lotNumber}</div>}
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-gray-600 text-white text-xs font-bold rounded">
                      폐기 완료됨
                    </span>
                  </div>
                  <div className="mt-3 p-3 bg-white border border-gray-300 rounded">
                    <div className="text-sm space-y-1">
                      <div>
                        <span className="text-gray-600">폐기 사유:</span>
                        <span className="font-semibold ml-2">{item.disposalReason}</span>
                      </div>
                      {item.disposalMemo && (
                        <div>
                          <span className="text-gray-600">메모:</span>
                          <span className="ml-2">{item.disposalMemo}</span>
                        </div>
                      )}
                      <div>
                        <span className="text-gray-600">처리자:</span>
                        <span className="font-semibold ml-2">{item.disposalBy}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 입고 예정 목록 */}
        <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
          <h3 className="font-bold text-xl mb-4">입고 예정 목록 ({totalItems}건)</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {receivingItems.map(item => (
              <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded">
                <div className="flex-1">
                  <div className="font-semibold">{item.medicineName}</div>
                  <div className="text-sm text-gray-600">
                    잔량: {item.quantity}개 | 유효기한: {item.expiryDate}
                    {item.lotNumber && ` | LOT: ${item.lotNumber}`}
                  </div>
                </div>
                <div className="flex gap-1">
                  {item.isNarcotic && (
                    <span className="px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                      향정
                    </span>
                  )}
                  {item.isTemporary && (
                    <span className="px-2 py-1 bg-blue-500 text-white text-xs font-bold rounded">
                      임시
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 확인 체크박스 */}
        <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
          <label
            className={`flex items-start gap-3 cursor-pointer p-4 border-2 rounded-lg ${
              !isConfirmed ? 'border-blue-300 bg-blue-50' : 'border-green-300 bg-green-50'
            }`}
          >
            <input
              type="checkbox"
              checked={isConfirmed}
              onChange={(e) => setIsConfirmed(e.target.checked)}
              className="w-6 h-6 rounded border-2 border-gray-300 mt-0.5 flex-shrink-0"
            />
            <div>
              <span className="font-bold text-lg block mb-1">
                요약 로그 확인 완료
              </span>
              <span className="text-sm text-gray-600">
                입고 항목, 폐기 항목, 특별 주의 사항을 모두 확인했습니다.
              </span>
            </div>
          </label>
        </div>
      </div>

      {/* 하단 고정 버튼 */}
      <div className="bg-white border-t-2 border-gray-200 pt-4 flex gap-4">
        <button
          onClick={onBack}
          disabled={isTagging}
          className="flex-1 px-6 py-4 bg-white border-2 border-gray-300 rounded-lg font-bold text-lg hover:bg-gray-100 disabled:bg-gray-200"
        >
          이전
        </button>
        <button
          onClick={handleConfirm}
          disabled={!isConfirmed || isTagging}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          <CreditCard className="w-6 h-6" />
          카드 태깅하고 확정
        </button>
      </div>
    </div>
  );
}
import { useState } from 'react';
import { ArrowLeft, Package, AlertTriangle, Shield, Trash2, CreditCard, CheckCircle } from 'lucide-react';

interface MedicineItem {
  id: string;
  medicineName: string;
  remainingPercent: number;
  expiryDate: string;
  isNarcotic: boolean;
  lotNumber?: string;
  isDispensed?: boolean;
  isFullyDispensed?: boolean;
  dispensedPercent?: number;
  isOpened?: boolean;
  isDisposed?: boolean;
  disposalReason?: string;
  disposalMemo?: string;
  disposalBy?: string;
}

interface DispensingSummaryScreenProps {
  items: MedicineItem[];
  onBack: () => void;
  onConfirm: () => void;
}

export function DispensingSummaryScreen({ items, onBack, onConfirm }: DispensingSummaryScreenProps) {
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [isTagging, setIsTagging] = useState(false);

  const safeItems = items || [];

  const dispensedItems = safeItems.filter(item => item.isDispensed && !item.isDisposed);
  const disposedItems = safeItems.filter(item => item.isDisposed);

  const totalDispensed = dispensedItems.length;
  const fullDispensedCount = dispensedItems.filter(item => item.isFullyDispensed).length;
  const partialDispensedCount = dispensedItems.filter(item => !item.isFullyDispensed).length;
  const hasNarcotic = dispensedItems.some(item => item.isNarcotic);
  const openedCount = dispensedItems.filter(item => item.isOpened).length;
  const disposedCount = disposedItems.length;

  const handleConfirm = () => {
    if (!isConfirmed) {
      return;
    }
    setIsTagging(true);
    setTimeout(() => {
      setIsTagging(false);
      onConfirm();
    }, 1500);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      {/* 카드 태깅 중 오버레이 */}
      {isTagging && (
        <div className="fixed inset-0 bg-white bg-opacity-95 flex items-center justify-center z-50">
          <div className="text-center">
            <CreditCard className="w-20 h-20 mx-auto mb-4 text-green-600 animate-pulse" />
            <p className="text-2xl font-bold mb-2">카드를 태깅해주세요</p>
            <p className="text-gray-600 text-lg">출고 확정을 위해 RFID 카드를 태깅하세요</p>
          </div>
        </div>
      )}

      {/* 상단 헤더 */}
      <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-green-100 rounded"
          >
            <ArrowLeft className="w-6 h-6 text-green-600" />
          </button>
          <div>
            <div className="text-sm text-gray-600 mb-1">출고 세션 진행 중</div>
            <h2 className="font-bold text-xl">출고 확정 전 요약</h2>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto mb-4 space-y-6">
        {/* 출고 항목 요약 */}
        <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
          <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
            <Package className="w-6 h-6 text-green-600" />
            출고 항목 요약
          </h3>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">총 출고 인스턴스</div>
              <div className="text-3xl font-bold text-green-600">{totalDispensed}개</div>
            </div>
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">전량 출고</div>
              <div className="text-3xl font-bold text-blue-600">{fullDispensedCount}개</div>
            </div>
            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">부분 사용</div>
              <div className="text-3xl font-bold text-yellow-600">{partialDispensedCount}개</div>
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

            {openedCount > 0 && (
              <div className="flex items-start gap-3 p-4 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-yellow-800 mb-1">개봉 약품 ({openedCount}건)</p>
                  <p className="text-sm text-yellow-700">
                    개봉 약품은 별도 관리 대상입니다. 개봉일자 및 유효기간을 확인해주세요.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 폐기 항�� 영역 */}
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
                  <strong>안내:</strong> 폐기 항목은 출고 커밋 대상이 아닙니다. 별도 폐기 관리 시스템에 기록됩니다.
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

        {/* 출고 예정 목록 */}
        <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
          <h3 className="font-bold text-xl mb-4">출고 예정 목록 ({totalDispensed}건)</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {dispensedItems.map(item => (
              <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded">
                <div className="flex-1">
                  <div className="font-semibold">{item.medicineName}</div>
                  <div className="text-sm text-gray-600">
                    {item.isFullyDispensed ? '전량 출고' : `부분 사용 (출고: ${item.dispensedPercent}%, 잔량: ${item.remainingPercent}%)`}
                    {' | '}유효기한: {item.expiryDate}
                    {item.lotNumber && ` | LOT: ${item.lotNumber}`}
                  </div>
                </div>
                <div className="flex gap-1">
                  {item.isNarcotic && (
                    <span className="px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                      향정
                    </span>
                  )}
                  {item.isOpened && (
                    <span className="px-2 py-1 bg-yellow-600 text-white text-xs font-bold rounded">
                      개봉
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
                출고 항목, 폐기 항목, 특별 주의 사항을 모두 확인했습니다.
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
          className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-green-600 text-white rounded-lg font-bold text-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          <CreditCard className="w-6 h-6" />
          카드 태깅하고 확정
        </button>
      </div>
    </div>
  );
}

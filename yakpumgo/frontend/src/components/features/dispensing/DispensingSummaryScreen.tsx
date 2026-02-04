import { useState } from 'react';
import { ArrowLeft, Package, Trash2, Check } from 'lucide-react';
import { ScannedDispensingItem } from '@/store/dispensingStore'; // Re-using the actual type

interface DispensingSummaryScreenProps {
  items: ScannedDispensingItem[]; // Now correctly receiving ScannedDispensingItem[]
  onBack: () => void;
  onConfirm: () => void;
}

export function DispensingSummaryScreen({ items, onBack, onConfirm }: DispensingSummaryScreenProps) {
  const [isConfirmed, setIsConfirmed] = useState(false);

  const safeItems = items || [];
  const dispensedCount = safeItems.filter(item => item.mode === 'DISPENSE').length;
  const disposedCount = safeItems.filter(item => item.mode === 'DISCARD').length;
  const totalItemsCount = dispensedCount + disposedCount; // Sum of both

  const handleConfirm = () => {
    if (!isConfirmed) return;
    onConfirm();
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-blue-100 rounded">
            <ArrowLeft className="w-6 h-6 text-blue-600" />
          </button>
          <div>
            <div className="text-sm text-gray-600 mb-1">출고/폐기 요약</div>
            <h2 className="font-bold text-xl">최종 확정 전 확인</h2>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto mb-4">
        {/* 총 출고 인스턴스 */}
        <div className="bg-white border-2 border-gray-200 rounded-lg p-6 mb-6">
          <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
            <Package className="w-6 h-6 text-blue-600" />
            총 출고/폐기 인스턴스
          </h3>
          <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">총 처리 항목 수</div>
            <div className="text-3xl font-bold text-blue-600">{totalItemsCount}건</div>
          </div>
        </div>

        {/* 출고 합산 및 폐기 합산 */}
        <div className="bg-white border-2 border-gray-200 rounded-lg p-6 mb-6">
          <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
            <Check className="w-6 h-6 text-blue-600" />
            항목별 합산
          </h3>
          <div className="flex justify-around items-center">
            <div className="text-center p-4 bg-green-50 border-2 border-green-200 rounded-lg flex-1 mr-2">
              <div className="flex items-center justify-center gap-2 text-lg text-gray-600 mb-2">
                <Package className="w-6 h-6 text-green-600" />
                <span>출고 합산</span>
              </div>
              <div className="text-4xl font-bold text-green-600">{dispensedCount}</div>
            </div>
            
            <div className="text-center p-4 bg-red-50 border-2 border-red-200 rounded-lg flex-1 ml-2">
              <div className="flex items-center justify-center gap-2 text-lg text-gray-600 mb-2">
                <Trash2 className="w-6 h-6 text-red-600" />
                <span>폐기 합산</span>
              </div>
              <div className="text-4xl font-bold text-red-600">{disposedCount}</div>
            </div>
          </div>
        </div>
        
        {/* 확인 체크박스 */}
        <div className="bg-white border-2 border-gray-200 rounded-lg p-6 mt-6">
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
                수량을 확인했습니다.
              </span>
              <span className="text-sm text-gray-600">
                위의 출고 및 폐기 수량이 정확함을 확인합니다.
              </span>
            </div>
          </label>
        </div>
      </div>

      <div className="bg-white border-t-2 border-gray-200 pt-4 flex gap-4">
        <button
          onClick={onBack}
          className="flex-1 px-6 py-4 bg-white border-2 border-gray-300 rounded-lg font-bold text-lg hover:bg-gray-100"
        >
          이전
        </button>
        <button
          onClick={handleConfirm}
          disabled={!isConfirmed}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700 disabled:bg-gray-300"
        >
          <Check className="w-6 h-6" />
          최종 확정
        </button>
      </div>
    </div>
  );
}
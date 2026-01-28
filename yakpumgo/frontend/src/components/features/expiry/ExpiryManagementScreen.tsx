import { useState } from 'react';
import { Calendar, AlertTriangle, Trash2, MapPin, Package } from 'lucide-react';
import { DispensingDisposalModal } from '@/components/features/dispensing/DispensingDisposalModal';

interface ExpiryItem {
  id: string;
  medicineName: string;
  lotNumber: string;
  expiryDate: string;
  remainingPercent: number;
  location: string;
  isExpired: boolean;
  isExpiryWarning: boolean;
  isNarcotic?: boolean;
  category?: string;
  daysUntilExpiry?: number;
}

export function ExpiryManagementScreen() {
  const [disposingItem, setDisposingItem] = useState<any>(null);

  // 샘플 데이터
  const expiryItems: ExpiryItem[] = [
    {
      id: '1',
      medicineName: '만료된약 500mg',
      lotNumber: 'LOT-20240101-003',
      expiryDate: '2024-12-31',
      remainingPercent: 90,
      location: 'D-01',
      isExpired: true,
      isExpiryWarning: false,
      category: '해열진통제',
      daysUntilExpiry: -25,
    },
    {
      id: '2',
      medicineName: '경과약품 200mg',
      lotNumber: 'LOT-20241215-088',
      expiryDate: '2025-01-10',
      remainingPercent: 100,
      location: 'D-02',
      isExpired: true,
      isExpiryWarning: false,
      category: '기타',
      daysUntilExpiry: -15,
    },
    {
      id: '3',
      medicineName: '펜타닐 주사 100mcg',
      lotNumber: 'LOT-20240801-045',
      expiryDate: '2025-03-15',
      remainingPercent: 80,
      location: 'A-02',
      isExpired: false,
      isExpiryWarning: true,
      isNarcotic: true,
      category: '주사제',
      daysUntilExpiry: 49,
    },
    {
      id: '4',
      medicineName: '아스피린 100mg',
      lotNumber: 'LOT-20240615-023',
      expiryDate: '2025-02-28',
      remainingPercent: 50,
      location: 'A-03',
      isExpired: false,
      isExpiryWarning: true,
      category: '해열진통제',
      daysUntilExpiry: 34,
    },
    {
      id: '5',
      medicineName: '임박약품 300mg',
      lotNumber: 'LOT-20240920-067',
      expiryDate: '2025-02-20',
      remainingPercent: 75,
      location: 'B-05',
      isExpired: false,
      isExpiryWarning: true,
      category: '기타',
      daysUntilExpiry: 26,
    },
  ];

  const expiredItems = expiryItems.filter(item => item.isExpired);
  const warningItems = expiryItems.filter(item => item.isExpiryWarning && !item.isExpired);

  const handleDispose = (item: ExpiryItem) => {
    setDisposingItem(item);
  };

  const handleDisposalConfirm = (disposalData: any) => {
    // 폐기 처리 로직
    console.log('폐기 처리 완료:', disposingItem.medicineName, disposalData);
    setDisposingItem(null);
  };

  const renderItemCard = (item: ExpiryItem) => (
    <div
      key={item.id}
      className={`bg-white border-2 rounded-lg p-4 ${
        item.isExpired
          ? 'border-red-400 bg-red-50'
          : 'border-orange-400 bg-orange-50'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* 약품명 및 뱃지 */}
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <h4 className="font-bold text-lg">{item.medicineName}</h4>

            {item.isExpired ? (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                <AlertTriangle className="w-3 h-3" />
                유효기한 경과
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-500 text-white text-xs font-bold rounded">
                <AlertTriangle className="w-3 h-3" />
                유효기한 임박
              </span>
            )}

            {item.isNarcotic && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                향정
              </span>
            )}
          </div>

          {/* 정보 그리드 */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm mb-3">
            <div>
              <span className="text-gray-600">LOT:</span>
              <span className="font-semibold ml-2">{item.lotNumber}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <span className="text-gray-600">유효기한:</span>
              <span className={`font-semibold ${item.isExpired ? 'text-red-600' : 'text-orange-600'}`}>
                {item.expiryDate}
              </span>
            </div>
            <div>
              <span className="text-gray-600">잔량:</span>
              <span className="font-semibold ml-2">{item.remainingPercent}%</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gray-500" />
              <span className="text-gray-600">위치:</span>
              <span className="font-semibold ml-2">{item.location}</span>
            </div>
            <div>
              <span className="text-gray-600">분류:</span>
              <span className="font-semibold ml-2">{item.category}</span>
            </div>
          </div>

          {/* 일수 표시 */}
          <div className={`inline-block px-3 py-1 rounded text-sm font-semibold ${
            item.isExpired
              ? 'bg-red-100 text-red-800'
              : 'bg-orange-100 text-orange-800'
          }`}>
            {item.isExpired
              ? `${Math.abs(item.daysUntilExpiry || 0)}일 경과`
              : `${item.daysUntilExpiry}일 남음`
            }
          </div>
        </div>

        {/* 액션 버튼 */}
        {item.isExpired && (
          <div className="ml-4">
            <button
              onClick={() => handleDispose(item)}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded font-semibold"
            >
              <Trash2 className="w-4 h-4" />
              폐기
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      {/* 상단 헤더 */}
      <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-100 rounded-lg">
            <Calendar className="w-8 h-8 text-orange-600" />
          </div>
          <div>
            <h2 className="font-bold text-xl mb-1">유효기한 관리</h2>
            <p className="text-sm text-gray-600">유효기한이 임박하거나 경과된 약품을 관리합니다</p>
          </div>
        </div>
      </div>

      {/* 상태 배너 */}
      <div className="grid grid-cols-2 gap-4 mb-6 flex-shrink-0">
        <div className="bg-orange-50 border-2 border-orange-300 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600 mb-1">유효기한 임박</div>
              <div className="text-4xl font-bold text-orange-600">{warningItems.length}건</div>
              <div className="text-xs text-gray-600 mt-1">30일 이내 만료 예정</div>
            </div>
            <div className="p-3 bg-orange-100 rounded-lg">
              <AlertTriangle className="w-12 h-12 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-red-50 border-2 border-red-300 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600 mb-1">유효기한 경과</div>
              <div className="text-4xl font-bold text-red-600">{expiredItems.length}건</div>
              <div className="text-xs text-gray-600 mt-1">즉시 폐기 필요</div>
            </div>
            <div className="p-3 bg-red-100 rounded-lg">
              <Package className="w-12 h-12 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* 스크롤 가능한 리스트 영역 */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {/* 경과된 약품 섹션 */}
        {expiredItems.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <h3 className="text-lg font-bold text-red-600">유효기한 경과 ({expiredItems.length}건)</h3>
              <span className="text-sm text-red-600">- 즉시 폐기 처리 필요</span>
            </div>
            <div className="space-y-3">
              {expiredItems.map(item => renderItemCard(item))}
            </div>
          </div>
        )}

        {/* 임박한 약품 섹션 */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <h3 className="text-lg font-bold text-orange-600">유효기한 임박 ({warningItems.length}건)</h3>
            <span className="text-sm text-orange-600">- 우선 사용 권장</span>
          </div>
          {warningItems.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500 text-lg">유효기한 임박 약품이 없습니다</p>
            </div>
          ) : (
            <div className="space-y-3">
              {warningItems.map(item => renderItemCard(item))}
            </div>
          )}
        </div>
      </div>

      {/* 하단 안내 */}
      <div className="mt-6 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg flex-shrink-0">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800">
            <strong>안내:</strong> 유효기한이 경과된 약품은 즉시 폐기 처리해야 합니다. 
            임박한 약품은 우선 출고 대상으로 관리되며, FIFO(선입선출) 원칙에 따라 자동으로 우선순위가 부여됩니다.
          </div>
        </div>
      </div>

      {/* 폐기 처리 모달 */}
      <DispensingDisposalModal
        isOpen={!!disposingItem}
        item={disposingItem}
        onClose={() => setDisposingItem(null)}
        onConfirm={handleDisposalConfirm}
      />
    </div>
  );
}
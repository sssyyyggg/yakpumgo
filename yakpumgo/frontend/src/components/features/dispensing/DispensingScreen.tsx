import { useState } from 'react';
import { QrCode, Plus, Edit2, Trash2, AlertTriangle, Shield, Calendar, Package, Check, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import { PartialUseModal } from '@/components/features/dispensing/PartialUseModal';
import { DispensingDisposalModal } from '@/components/features/dispensing/DispensingDisposalModal';
import { DispensingSummaryScreen } from '@/components/features/dispensing/DispensingSummaryScreen';
import { SessionCompleteModal } from '@/components/features/auth/SessionCompleteModal';

interface MedicineItem {
  id: string;
  medicineName: string;
  remainingPercent: number;
  expiryDate: string;
  isNarcotic: boolean;
  isExpiryWarning: boolean;
  isExpired: boolean;
  isPriority: boolean;
  warnings?: string[];
  lotNumber?: string;
  category?: string;
  storageTemp?: string;
  isOpened?: boolean;
  isDispensed?: boolean;
  dispensedAmount?: number;
  dispensedPercent?: number;
  isFullyDispensed?: boolean;
  isDisposed?: boolean;
  disposalReason?: string;
  disposalMemo?: string;
  disposalBy?: string;
}

type TabType = 'dispensing' | 'disposed';

export function DispensingScreen() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [items, setItems] = useState<MedicineItem[]>([
    {
      id: '1',
      medicineName: '타이레놀 500mg',
      remainingPercent: 100,
      expiryDate: '2026-12-31',
      isNarcotic: false,
      isExpiryWarning: false,
      isExpired: false,
      isPriority: false,
      category: '해열진통제',
      storageTemp: '2~8°C',
      lotNumber: 'LOT-20250115-001',
    },
    {
      id: '2',
      medicineName: '펜타닐 주사 100mcg',
      remainingPercent: 80,
      expiryDate: '2025-03-15',
      isNarcotic: true,
      isExpiryWarning: true,
      isExpired: false,
      isPriority: true,
      warnings: ['향정신성의약품 - 별도 관리 대장 기록 필요', '냉장 보관 필수 (2~8°C)'],
      category: '주사제',
      storageTemp: '2~8°C',
      lotNumber: 'LOT-20240801-045',
      isOpened: true,
    },
    {
      id: '3',
      medicineName: '아스피린 100mg',
      remainingPercent: 50,
      expiryDate: '2025-02-28',
      isNarcotic: false,
      isExpiryWarning: true,
      isExpired: false,
      isPriority: true,
      warnings: ['유효기한 임박 - 우선 사용 필요'],
      category: '해열진통제',
      storageTemp: '2~8°C',
      lotNumber: 'LOT-20240615-023',
    },
    {
      id: '4',
      medicineName: '만료된약 500mg',
      remainingPercent: 90,
      expiryDate: '2024-12-31',
      isNarcotic: false,
      isExpiryWarning: false,
      isExpired: true,
      isPriority: false,
      warnings: ['유효기한 경과 - 즉시 폐기 필요'],
      category: '해열진통제',
      storageTemp: '2~8°C',
      lotNumber: 'LOT-20240101-003',
    },
  ]);

  const [activeTab, setActiveTab] = useState<TabType>('dispensing');
  const [isScanning, setIsScanning] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MedicineItem | null>(null);
  const [disposingItem, setDisposingItem] = useState<MedicineItem | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);

  const dispensingItems = items.filter(item => !item.isDisposed);
  const disposedItems = items.filter(item => item.isDisposed);

  const dispensedCount = dispensingItems.filter(item => item.isDispensed).length;
  const expiredCount = dispensingItems.filter(item => item.isExpired).length;

  const handleScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      const newItem: MedicineItem = {
        id: Date.now().toString(),
        medicineName: '신규약품 200mg',
        remainingPercent: 100,
        expiryDate: '2026-08-20',
        isNarcotic: false,
        isExpiryWarning: false,
        isExpired: false,
        isPriority: false,
        category: '기타',
        storageTemp: '2~8°C',
        lotNumber: 'LOT-20250120-099',
      };
      setItems([...items, newItem]);
      setIsScanning(false);
    }, 1000);
  };

  const handleDispose = (item: MedicineItem) => {
    setDisposingItem(item);
  };

  const handleDisposalConfirm = (data: any) => {
    if (disposingItem) {
      const updatedItems = items.map(item =>
        item.id === disposingItem.id
          ? {
              ...item,
              isDisposed: true,
              disposalReason: data.reason,
            }
          : item
      );
      setItems(updatedItems);
      setDisposingItem(null);
      setActiveTab('disposed');
    }
  };

  const handleDelete = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleConfirm = () => {
    if (expiredCount > 0) {
      alert('유효기한이 경과된 항목을 먼저 폐기 처리해주세요.');
      return;
    }
    if (dispensingItems.length === 0) {
      alert('출고할 항목을 선택해주세요.');
      return;
    }
    
    // 폐기해야 하는 약품을 제외한 모든 아이템을 전량 출고로 처리
    const updatedItems = items.map(item => {
      if (!item.isDisposed && !item.isExpired) {
        return {
          ...item,
          isDispensed: true,
          isFullyDispensed: true,
          dispensedPercent: 100,
          remainingPercent: 0,
        };
      }
      return item;
    });
    setItems(updatedItems);
    
    setShowSummary(true);
  };

  const handlePartialUse = (item: MedicineItem) => {
    setSelectedItem(item);
  };

  const handlePartialUseConfirm = (data: { amount: number; isFullUse: boolean }) => {
    if (selectedItem) {
      const dispensedPercent = data.isFullUse ? 100 : data.amount;
      const updatedItems = items.map(item =>
        item.id === selectedItem.id
          ? {
              ...item,
              isDispensed: true,
              dispensedPercent,
              dispensedAmount: data.amount,
              isFullyDispensed: data.isFullUse,
              remainingPercent: data.isFullUse ? 0 : item.remainingPercent - dispensedPercent,
            }
          : item
      );
      setItems(updatedItems);
      setSelectedItem(null);
    }
  };

  const handleFinalConfirm = () => {
    setShowSummary(false);
    setShowCompleteModal(true);
  };

  const handleSessionComplete = (continueWork: boolean) => {
    setShowCompleteModal(false);
    if (continueWork) {
      navigate('/');
    } else {
      logout();
      navigate('/login');
    }
  };

  const handleBack = () => {
    // 출고 리스트에 항목이 있으면 확인 알림 표시
    if (dispensingItems.length > 0) {
      const confirmed = window.confirm('스캔한 목록이 삭제됩니다. 뒤로 가시겠습니까?');
      if (confirmed) {
        navigate('/');
      }
    } else {
      // 항목이 없으면 바로 뒤로가기
      navigate('/');
    }
  };

  const renderItemCard = (item: MedicineItem, isDisposedTab: boolean) => (
    <div
      key={item.id}
      className={`bg-white border-2 rounded-lg p-4 ${
        item.isExpired
          ? 'border-red-400 bg-red-50'
          : item.isDispensed
          ? 'border-green-300 bg-green-50'
          : 'border-gray-200'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <h4 className="font-bold text-lg">{item.medicineName}</h4>

            {/* 상태 뱃지들 */}
            {item.isPriority && !isDisposedTab && !item.isExpired && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-600 text-white text-xs font-bold rounded">
                <Package className="w-3 h-3" />
                우선 출고 대상
              </span>
            )}
            {item.isNarcotic && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                <Shield className="w-3 h-3" />
                향정
              </span>
            )}
            {item.isExpired && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                유효기한 경과
              </span>
            )}
            {item.isExpiryWarning && !item.isExpired && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-500 text-white text-xs font-bold rounded">
                <AlertTriangle className="w-3 h-3" />
                유효기한 임박
              </span>
            )}
            {item.isOpened && !isDisposedTab && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-600 text-white text-xs font-bold rounded">
                개봉됨
              </span>
            )}
            {item.isDispensed && !isDisposedTab && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-600 text-white text-xs font-bold rounded">
                <Check className="w-3 h-3" />
                출고 완료
              </span>
            )}
            {isDisposedTab && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-600 text-white text-xs font-bold rounded">
                폐기 완료
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm mb-2">
            <div>
              <span className="text-gray-600">잔량:</span>
              <span className="font-semibold ml-2">{item.remainingPercent}%</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <span className="text-gray-600">유효기한:</span>
              <span className={`font-semibold ${item.isExpired ? 'text-red-600' : ''}`}>
                {item.expiryDate}
              </span>
            </div>
          </div>

          {item.lotNumber && (
            <div className="text-sm mb-2">
              <span className="text-gray-600">LOT:</span>
              <span className="font-semibold ml-2">{item.lotNumber}</span>
            </div>
          )}

          {/* 출고 정보 */}
          {item.isDispensed && !isDisposedTab && (
            <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded">
              <div className="text-sm space-y-1">
                <div>
                  <span className="text-gray-600">출고 유형:</span>
                  <span className="font-semibold ml-2">
                    {item.isFullyDispensed ? '전량 출고' : '부분 사용'}
                  </span>
                </div>
                {!item.isFullyDispensed && (
                  <>
                    <div>
                      <span className="text-gray-600">출고량:</span>
                      <span className="font-semibold ml-2">{item.dispensedPercent}%</span>
                    </div>
                    <div>
                      <span className="text-gray-600">남은 잔량:</span>
                      <span className="font-semibold ml-2">{item.remainingPercent}%</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* 약품 주의 사항 */}
          {item.warnings && item.warnings.length > 0 && !isDisposedTab && (
            <div className="mt-3 p-3 bg-yellow-50 border border-yellow-300 rounded">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="font-semibold text-yellow-800 text-sm mb-1">약품 주의 사항</div>
                  <div className="space-y-1">
                    {item.warnings.map((warning, idx) => (
                      <div key={idx} className="text-sm text-yellow-700">• {warning}</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 폐기 정보 */}
          {isDisposedTab && (
            <div className="mt-3 p-3 bg-gray-50 border border-gray-300 rounded">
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
          )}
        </div>

        {/* 액션 버튼 */}
        {!isDisposedTab && (
          <div className="flex items-center gap-2 ml-4">
            {!item.isExpired && !item.isDispensed && (
              <button
                onClick={() => handlePartialUse(item)}
                className="flex items-center gap-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded font-semibold text-white"
              >
                <Package className="w-5 h-5" />
                출고
              </button>
            )}
            {item.isExpired && (
              <button
                onClick={() => handleDispose(item)}
                className="flex items-center gap-1 px-3 py-2 bg-red-100 hover:bg-red-200 rounded font-semibold text-red-600"
              >
                <Trash2 className="w-5 h-5" />
                폐기
              </button>
            )}
            <button
              onClick={() => handleDelete(item.id)}
              className="p-2 bg-gray-100 hover:bg-gray-200 rounded"
              title="목록 제거"
            >
              <Trash2 className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      {showSummary ? (
        <DispensingSummaryScreen
          items={items}
          onBack={() => setShowSummary(false)}
          onConfirm={handleFinalConfirm}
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
                  <div className="font-bold text-lg">출고 업무 - 2025-01-25 14:30</div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{dispensedCount}건</div>
                    <div className="text-xs text-gray-600">출고 완료</div>
                  </div>
                  {expiredCount > 0 && (
                    <>
                      <div className="h-10 w-px bg-gray-300" />
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-600">{expiredCount}건</div>
                        <div className="text-xs text-gray-600">유효기한 경과</div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 스캔 영역 */}
          <div className="bg-white border-2 border-gray-300 rounded-lg p-4 mb-4">
            <div className="flex items-center gap-6">
              <div className="flex-shrink-0">
                <motion.div
                  animate={isScanning ? {
                    scale: [1, 1.1, 1],
                    opacity: [0.7, 1, 0.7],
                  } : {}}
                  transition={{
                    duration: 1,
                    repeat: isScanning ? Infinity : 0,
                  }}
                  className="bg-gray-100 rounded-lg p-4"
                >
                  <QrCode className="w-16 h-16 text-gray-600" />
                </motion.div>
              </div>

              <div className="flex-1">
                <h3 className="text-xl font-bold mb-2">
                  {isScanning ? '스캔 중...' : 'QR 코드 또는 바코드를 스캔하세요'}
                </h3>
                <p className="text-gray-600 text-sm mb-3">
                  출고할 약품의 QR 코드나 바코드를 스캐너에 인식시켜주세요.
                </p>
                <button
                  onClick={handleScan}
                  disabled={isScanning}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-300"
                >
                  <Plus className="w-5 h-5" />
                  추가 스캔
                </button>
              </div>
            </div>
          </div>

          {/* 탭 영역 */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setActiveTab('dispensing')}
              className={`px-6 py-3 rounded-lg font-bold text-lg transition-colors ${
                activeTab === 'dispensing'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              출고 리스트 ({dispensingItems.length})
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

          {/* 항목 리스트 */}
          <div className="flex-1 overflow-y-auto mb-4">
            {activeTab === 'dispensing' ? (
              <>
                <h3 className="text-lg font-bold mb-3">
                  출고 리스트 ({dispensingItems.length}건)
                </h3>
                {dispensingItems.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    스캔된 항목이 없습니다
                  </div>
                ) : (
                  <div className="space-y-3">
                    {dispensingItems.map((item) => renderItemCard(item, false))}
                  </div>
                )}
              </>
            ) : (
              <>
                <h3 className="text-lg font-bold mb-3">
                  폐기 리스트 ({disposedItems.length}건)
                </h3>
                {disposedItems.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    폐기 처리된 항목이 없습니다
                  </div>
                ) : (
                  <div className="space-y-3">
                    {disposedItems.map((item) => renderItemCard(item, true))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* 하단 고정 버튼 */}
          <div className="bg-white border-t-2 border-gray-200 pt-4 flex gap-4">
            <button
              onClick={handleScan}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gray-100 hover:bg-gray-200 rounded-lg font-bold text-lg"
            >
              <Plus className="w-6 h-6" />
              추가 스캔
            </button>
            <button
              onClick={handleConfirm}
              disabled={dispensingItems.length === 0 || expiredCount > 0}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold text-lg disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              <Check className="w-6 h-6" />
              출고 확정 ({dispensingItems.filter(item => !item.isExpired).length}건)
            </button>
          </div>

          {/* 세션 완료 모달 */}
          <SessionCompleteModal
            isOpen={showCompleteModal}
            sessionType="출고"
            onContinue={handleSessionComplete}
            onComplete={handleSessionComplete}
          />

          {/* 폐기 처리 모달 */}
          <DispensingDisposalModal
            isOpen={!!disposingItem}
            item={disposingItem}
            onClose={() => setDisposingItem(null)}
            onConfirm={handleDisposalConfirm}
          />

          {/* 부분 사용 모달 */}
          <PartialUseModal
            isOpen={!!selectedItem}
            item={selectedItem}
            onClose={() => setSelectedItem(null)}
            onConfirm={handlePartialUseConfirm}
          />
        </>
      )}
    </div>
  );
}
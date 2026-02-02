import { useState } from 'react';
import { QrCode, Plus, Edit2, Trash2, AlertTriangle, Shield, Calendar, Package, Check, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import { PartialUseModal } from '@/components/features/dispensing/PartialUseModal';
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
  const [isBackConfirmModalOpen, setIsBackConfirmModalOpen] = useState(false);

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
    // 업무 완료 후 모달을 띄우지 않고 바로 메인 화면으로 이동합니다.
    navigate('/');
  };

  const handleBack = () => {
    if (dispensingItems.length > 0) {
      setIsBackConfirmModalOpen(true);
    } else {
      navigate('/');
    }
  };

  const renderItemCard = (item: MedicineItem, isDisposedTab: boolean) => (
    <div
      key={item.id}
      className={`relative bg-white border-2 rounded-lg p-3 flex flex-col justify-between shadow-md hover:shadow-lg transition-all min-h-[12rem] ${
        item.isExpired
          ? 'border-red-400 bg-red-50'
          : item.isDispensed
          ? 'border-green-300 bg-green-50'
          : 'border-gray-200'
      }`}
    >
      {/* Top-right controls */}
      {!isDisposedTab && (
        <div className="absolute top-2 right-2 z-10">
          <button
            onClick={() => handleDelete(item.id)}
            className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded"
            title="목록 제거"
          >
            <Trash2 className="w-4 h-4 text-gray-600" />
          </button>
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
            <span className="text-gray-600">잔량:</span>
            <span className="font-semibold">{item.remainingPercent}%</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3 text-gray-500" />
            <span className="text-gray-600">유효기한:</span>
            <span className={`font-semibold ${item.isExpired ? 'text-red-600' : ''}`}>
              {item.expiryDate}
            </span>
          </div>
          {item.lotNumber && (
            <div className="text-gray-600">
              LOT: <span className="font-semibold">{item.lotNumber}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-1 mt-2">
          {item.isPriority && !isDisposedTab && !item.isExpired && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-blue-600 text-white text-xs font-bold rounded">
              <Package className="w-2.5 h-2.5" />
              우선
            </span>
          )}
          {item.isNarcotic && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-red-600 text-white text-xs font-bold rounded">
              <Shield className="w-2.5 h-2.5" />
              향정
            </span>
          )}
          {item.isExpired && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-red-600 text-white text-xs font-bold rounded">
              경과
            </span>
          )}
          {item.isExpiryWarning && !item.isExpired && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-orange-500 text-white text-xs font-bold rounded">
              임박
            </span>
          )}
          {item.isOpened && !isDisposedTab && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-yellow-600 text-white text-xs font-bold rounded">
              개봉
            </span>
          )}
          {item.isDispensed && !isDisposedTab && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-green-600 text-white text-xs font-bold rounded">
              완료
            </span>
          )}
        </div>
      </div>

      {!isDisposedTab && (
        <div className="flex items-center gap-2 mt-auto pt-2">
          {!item.isExpired && !item.isDispensed && (
            <button
              onClick={() => handlePartialUse(item)}
              className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-blue-600 hover:bg-blue-700 rounded font-semibold text-white text-sm"
            >
              <Package className="w-4 h-4" />
              출고
            </button>
          )}
          {item.isExpired && (
            <button
              onClick={() => handleDispose(item)}
              className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-red-100 hover:bg-red-200 rounded font-semibold text-red-600 text-sm"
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
              dispensingItems.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-400 py-12">
                  <QrCode className="w-16 h-16 mb-4" />
                  <p className="text-lg font-semibold">QR 코드 또는 바코드를 스캔하세요</p>
                  <p className="text-sm">출고할 약품 목록이 여기에 표시됩니다</p>
                </div>
              ) : (
                <>
                  <h3 className="text-lg font-bold mb-3">
                    출고 리스트 ({dispensingItems.length}건)
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {dispensingItems.map((item) => renderItemCard(item, false))}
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
                  현재 스캔한 출고 목록이 모두 삭제됩니다. 정말로 뒤로 가시겠습니까?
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
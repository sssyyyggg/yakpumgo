import { useState } from 'react';
import { QrCode, Keyboard, Plus, Check, Edit2, Trash2, AlertTriangle, Shield, Calendar, RefreshCw, XCircle, ArrowLeft, Edit3 } from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import { ItemEditScreen } from '@/components/features/inventory/ItemEditScreen';
import { DispensingDisposalModal } from '@/components/features/dispensing/DispensingDisposalModal';
import { ReceivingSummaryScreen } from '@/components/features/receiving/ReceivingSummaryScreen';
import { SessionCompleteModal } from '@/components/features/auth/SessionCompleteModal';

interface ScannedItem {
  id: string;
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
}

type TabType = 'receiving' | 'disposed';

export function ReceivingScanScreen() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [scannedItems, setScannedItems] = useState<ScannedItem[]>([
    {
      id: '1',
      medicineName: '타이레놀 500mg',
      quantity: 50,
      remainingPercent: 100,
      expiryDate: '2026-12-31',
      isNarcotic: false,
      isExpiryWarning: false,
      isExpired: false,
      isTemporary: false,
      category: '해열진통제',
      storageTemp: '2~8°C',
      lotNumber: 'LOT-20250115-001',
    },
    {
      id: '2',
      medicineName: '펜타닐 주사 100mcg',
      quantity: 10,
      remainingPercent: 100,
      expiryDate: '2025-03-15',
      isNarcotic: true,
      isExpiryWarning: true,
      isExpired: false,
      isTemporary: false,
      category: '주사제',
      storageTemp: '2~8°C',
      lotNumber: 'LOT-20240801-045',
    },
    {
      id: '3',
      medicineName: '신규약품-ABC123',
      quantity: 20,
      remainingPercent: 100,
      expiryDate: '2027-06-30',
      isNarcotic: false,
      isExpiryWarning: false,
      isExpired: false,
      isTemporary: true,
      category: '기타',
      storageTemp: '2~8°C',
    },
    {
      id: '4',
      medicineName: '만료된약 500mg',
      quantity: 15,
      remainingPercent: 100,
      expiryDate: '2024-12-31',
      isNarcotic: false,
      isExpiryWarning: false,
      isExpired: true,
      isTemporary: false,
      category: '해열진통제',
      storageTemp: '2~8°C',
      lotNumber: 'LOT-20240101-003',
    },
  ]);

  const [activeTab, setActiveTab] = useState<TabType>('receiving');
  const [isScanning, setIsScanning] = useState(false);
  const [editingItem, setEditingItem] = useState<ScannedItem | null>(null);
  const [disposingItem, setDisposingItem] = useState<ScannedItem | null>(null);
  const [showDisposalScreen, setShowDisposalScreen] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  
  const receivingItems = scannedItems.filter(item => !item.isDisposed);
  const disposedItems = scannedItems.filter(item => item.isDisposed);
  
  const successCount = receivingItems.filter(item => !item.hasError && !item.isExpired).length;
  const errorCount = receivingItems.filter(item => item.hasError).length;
  const expiredCount = receivingItems.filter(item => item.isExpired).length;

  const handleScan = () => {
    setIsScanning(true);
    // 스캔 시뮬레이션
    setTimeout(() => {
      const newItem: ScannedItem = {
        id: Date.now().toString(),
        medicineName: '아스피린 100mg',
        quantity: 30,
        remainingPercent: 100,
        expiryDate: '2026-08-20',
        isNarcotic: false,
        isExpiryWarning: false,
        isExpired: false,
        isTemporary: false,
        category: '해열진통제',
        storageTemp: '2~8°C',
      };
      setScannedItems([...scannedItems, newItem]);
      setIsScanning(false);
    }, 1000);
  };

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
    setShowSummary(true);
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

  const handleEditSave = (updatedItem: ScannedItem) => {
    setScannedItems(scannedItems.map(item => item.id === updatedItem.id ? updatedItem : item));
    setEditingItem(null);
  };

  const handleEditCancel = () => {
    setEditingItem(null);
  };

  const handleBack = () => {
    // 입고 리스트에 항목이 있으면 확인 알림 표시
    if (receivingItems.length > 0) {
      const confirmed = window.confirm('스캔한 목록이 삭제됩니다. 뒤로 가시겠습니까?');
      if (confirmed) {
        navigate('/');
      }
    } else {
      // 항목이 없으면 바로 뒤로가기
      navigate('/');
    }
  };

  const handleDispose = (item: ScannedItem) => {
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
      className={`bg-white border-2 rounded-lg p-4 ${
        item.hasError 
          ? 'border-red-300 bg-red-50' 
          : item.isExpired 
          ? 'border-red-400 bg-red-50' 
          : 'border-gray-200'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <h4 className="font-bold text-lg">{item.medicineName}</h4>
            
            {/* 상태 뱃지들 */}
            {item.isNarcotic && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                <Shield className="w-3 h-3" />
                향정
              </span>
            )}
            {item.isExpired && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                <XCircle className="w-3 h-3" />
                유효기한 경과
              </span>
            )}
            {item.isExpiryWarning && !item.isExpired && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-500 text-white text-xs font-bold rounded">
                <AlertTriangle className="w-3 h-3" />
                유효기한 임박
              </span>
            )}
            {item.isModified && !isDisposedTab && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-500 text-white text-xs font-bold rounded">
                <RefreshCw className="w-3 h-3" />
                변경됨
              </span>
            )}
            {item.isTemporary && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-500 text-white text-xs font-bold rounded">
                임시 약품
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

          {item.hasError && (
            <div className="mt-2 p-2 bg-red-100 border border-red-300 rounded text-sm text-red-700">
              <strong>오류:</strong> {item.errorMessage}
            </div>
          )}
        </div>

        {/* 액션 버튼 */}
        {!isDisposedTab && (
          <div className="flex gap-2 ml-4">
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
              title="스캔 취소"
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
      {showDisposalScreen ? (
        <DispensingDisposalModal
          onBack={() => setShowDisposalScreen(false)}
          onConfirm={handleDisposalConfirm}
        />
      ) : showSummary ? (
        <ReceivingSummaryScreen
          items={scannedItems}
          onBack={() => setShowSummary(false)}
          onConfirm={handleFinalConfirm}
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
                  <div className="font-bold text-lg">입고 업무 - 2025-01-25 14:23</div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{successCount}건</div>
                    <div className="text-xs text-gray-600">정상</div>
                  </div>
                  {expiredCount > 0 && (
                    <>
                      <div className="h-10 w-px bg-gray-300" />
                      <div className="text-center">
                        <div className="text-2xl font-bold text-orange-500">{expiredCount}건</div>
                        <div className="text-xs text-gray-600">유효기한 임박</div>
                      </div>
                    </>
                  )}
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

          {/* 스캔 영역 */}
          <div className="bg-white border-2 border-gray-300 rounded-lg p-4 mb-4">
            <div className="flex items-center gap-6">
              {/* 스캔 아이콘 영역 */}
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

              {/* 안내 텍스트 */}
              <div className="flex-1">
                <h3 className="text-xl font-bold mb-2">
                  {isScanning ? '스캔 중...' : 'QR 코드 또는 바코드를 스캔하세요'}
                </h3>
                <p className="text-gray-600 text-sm mb-3">
                  약품 포장의 QR 코드나 바코드를 스캐너에 인식시켜주세요.
                </p>
                <div className="flex gap-3">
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

          {/* 항목 리스트 */}
          <div className="flex-1 overflow-y-auto mb-4">
            {activeTab === 'receiving' ? (
              <>
                <h3 className="text-lg font-bold mb-3">
                  입고 리스트 ({receivingItems.length}건)
                </h3>
                {receivingItems.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    스캔된 항목이 없습니다
                  </div>
                ) : (
                  <div className="space-y-3">
                    {receivingItems.map((item) => renderItemCard(item, false))}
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
              disabled={receivingItems.length === 0 || errorCount > 0}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-lg disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              <Check className="w-6 h-6" />
              입고 확정 ({successCount}건)
            </button>
          </div>

          {/* 세션 완료 모달 */}
          <SessionCompleteModal
            isOpen={showCompleteModal}
            sessionType="입고"
            onContinue={handleSessionComplete}
            onComplete={handleSessionComplete}
          />

          {/* 개별 폐기 처리 모달 */}
          <DispensingDisposalModal
            isOpen={!!disposingItem}
            item={disposingItem}
            onClose={() => setDisposingItem(null)}
            onConfirm={handleDisposalModalConfirm}
          />
        </>
      )}
    </div>
  );
}
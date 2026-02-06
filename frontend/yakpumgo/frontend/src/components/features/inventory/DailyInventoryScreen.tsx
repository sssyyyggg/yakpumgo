import { useState } from 'react';
import { QrCode, ClipboardCheck, AlertTriangle, CheckCircle, XCircle, Plus, CreditCard, X, PackagePlus, PackageMinus, Edit2 } from 'lucide-react';
import { motion } from 'motion/react';
import { formatDateToYyyyMmDd } from '@/components/common/ui/utils';

interface InventoryItem {
  id: string;
  medicineName: string;
  lotNumber: string;
  expiryDate: string;
  remainingPercent: number;
  location: string;
  isInSystem: boolean;
  isScanned?: boolean;
  systemRemaining?: number; // 시스템 등록 잔량
  shouldNotExist?: boolean; // 이미 출고되어 존재하면 안 되는 경우
}

type ScreenState = 'start' | 'scanning' | 'result';

interface AdjustmentModalData {
  item: InventoryItem;
  type: 'receiving' | 'dispensing';
}

interface DailyInventoryScreenProps {
  onNavigateHome?: () => void;
  onNavigateMain?: () => void;
  onNavigateToReceiving?: () => void;
  onNavigateToDispensing?: () => void;
  onNavigateToInventory?: () => void;
}

export function DailyInventoryScreen({ onNavigateHome, onNavigateMain, onNavigateToInventory }: DailyInventoryScreenProps = {}) {
  const [screenState, setScreenState] = useState<ScreenState>('start');
  const [isScanning, setIsScanning] = useState(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [confirmationChecked, setConfirmationChecked] = useState(false);
  const [isTagging, setIsTagging] = useState(false);
  const [adjustmentModal, setAdjustmentModal] = useState<AdjustmentModalData | null>(null);
  const [isAdjustmentScanning, setIsAdjustmentScanning] = useState(false);
  const [adjustmentQuantity, setAdjustmentQuantity] = useState('');
  const [adjustedItems, setAdjustedItems] = useState<string[]>([]); // 조정 완료된 항목 ID
  const [remainingEdits, setRemainingEdits] = useState<Record<string, number>>({}); // 잔량 수정값

  // 시스템 재고 데이터 (예상 재고)
  const [systemInventory] = useState<InventoryItem[]>([
    {
      id: '1',
      medicineName: '타이레놀 500mg',
      lotNumber: 'LOT-20250115-001',
      expiryDate: '2026-12-31',
      remainingPercent: 100,
      location: 'A-01',
      isInSystem: true,
      systemRemaining: 100,
    },
    {
      id: '2',
      medicineName: '펜타닐 주사 100mcg',
      lotNumber: 'LOT-20240801-045',
      expiryDate: '2025-03-15',
      remainingPercent: 80,
      location: 'A-02',
      isInSystem: true,
      systemRemaining: 80,
    },
    {
      id: '3',
      medicineName: '아스피린 100mg',
      lotNumber: 'LOT-20240615-023',
      expiryDate: '2025-02-28',
      remainingPercent: 50,
      location: 'A-03',
      isInSystem: true,
      systemRemaining: 50,
    },
    {
      id: '4',
      medicineName: '이미 출고된 약품 200mg',
      lotNumber: 'LOT-20240101-999',
      expiryDate: '2026-06-30',
      remainingPercent: 0,
      location: 'B-01',
      isInSystem: false, // 출고되어 시스템에서 제거됨
      shouldNotExist: true, // 있으면 안 되는 약품
    },
  ]);

  const [scannedItems, setScannedItems] = useState<InventoryItem[]>([]);

  const handleStartAudit = () => {
    setScreenState('scanning');
  };

  const handleScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      // 스캔 시뮬레이션
      const randomNum = Math.random();
      
      if (randomNum > 0.7) {
        // 30% 확률로 이미 출고된 약품 스캔 (있으면 안 되는 것)
        const shouldNotExistItem = systemInventory.find(item => item.shouldNotExist);
        if (shouldNotExistItem && !scannedItems.some(s => s.id === shouldNotExistItem.id)) {
          const scannedItem = {
            ...shouldNotExistItem,
            isScanned: true,
          };
          setScannedItems([...scannedItems, scannedItem]);
          setIsScanning(false);
          return;
        }
      }
      
      if (randomNum > 0.5) {
        // 미등록 약품 스캔
        const newItem: InventoryItem = {
          id: Date.now().toString(),
          medicineName: '미등록 약품',
          lotNumber: 'LOT-99999999-999',
          expiryDate: '2026-12-31',
          remainingPercent: 100,
          location: 'Unknown',
          isInSystem: false,
          isScanned: true,
          systemRemaining: 0,
        };
        setScannedItems([...scannedItems, newItem]);
      } else {
        // 시스템에 있는 아이템 스캔
        const unscannedSystemItem = systemInventory.find(
          item => !item.shouldNotExist && !scannedItems.some(scanned => scanned.id === item.id)
        );

        if (unscannedSystemItem) {
          const scannedItem = {
            ...unscannedSystemItem,
            isScanned: true,
          };
          setScannedItems([...scannedItems, scannedItem]);
        }
      }
      setIsScanning(false);
    }, 1000);
  };

  const handleCompleteAudit = () => {
    setScreenState('result');
  };

  const handleOpenSummaryModal = () => {
    setShowSummaryModal(true);
    setConfirmationChecked(false);
  };

  const handleConfirm = () => {
    setShowSummaryModal(false);
    setIsTagging(true);
    setTimeout(() => {
      setIsTagging(false);
      onNavigateToInventory?.();
    }, 1500);
  };

  const handleOpenAdjustment = (item: InventoryItem, type: 'receiving' | 'dispensing') => {
    setAdjustmentModal({ item, type });
    setAdjustmentQuantity('');
  };

  const handleAdjustmentScan = () => {
    setIsAdjustmentScanning(true);
    setTimeout(() => {
      setIsAdjustmentScanning(false);
    }, 1000);
  };

  const handleConfirmAdjustment = () => {
    if (!adjustmentModal || !adjustmentQuantity) return;
    
    setAdjustedItems([...adjustedItems, adjustmentModal.item.id]);
    setAdjustmentModal(null);
    setAdjustmentQuantity('');
  };

  const handleRemainingEdit = (itemId: string, value: number) => {
    setRemainingEdits({ ...remainingEdits, [itemId]: value });
  };

  // 불일치 항목 계산
  const unscannedSystemItems = systemInventory.filter(
    item => !item.shouldNotExist && !scannedItems.some(scanned => scanned.id === item.id)
  ); // 있어야 하는데 스캔 안 된 것

  const unauthorizedItems = scannedItems.filter(
    item => !item.isInSystem || item.shouldNotExist
  ); // 없어야 하는데 있는 것 (미등록 또는 출고되었어야 함)

  const mismatchCount = unscannedSystemItems.length + unauthorizedItems.length;

  // 시작 화면
  if (screenState === 'start') {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        <div className="mac-tint-blue border-2 mac-border-blue rounded-lg p-8 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 mac-solid-blue rounded-lg">
              <ClipboardCheck className="w-12 h-12 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-2xl mb-1">전수 조사</h2>
              <p className="text-gray-600">냉장고 내 모든 약품의 실사를 진행합니다</p>
            </div>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <div className="max-w-2xl w-full">
            <div className="bg-white border-2 border-gray-300 rounded-lg p-8 mb-6">
              <h3 className="text-xl font-bold mb-4">실사 진행 안내</h3>
              <div className="space-y-4 mb-6">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full mac-tint-blue mac-text-blue font-bold flex items-center justify-center flex-shrink-0">
                    1
                  </div>
                  <div>
                    <p className="font-semibold mb-1">냉장고 내 모든 약품 스캔</p>
                    <p className="text-sm text-gray-600">
                      냉장고에 보관된 모든 약품의 QR 코드 또는 바코드를 스캔합니다.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full mac-tint-blue mac-text-blue font-bold flex items-center justify-center flex-shrink-0">
                    2
                  </div>
                  <div>
                    <p className="font-semibold mb-1">잔량 확인 및 수정</p>
                    <p className="text-sm text-gray-600">
                      스캔된 약품의 현재 시스템 잔량을 확인하고 필요시 수정합니다.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full mac-tint-blue mac-text-blue font-bold flex items-center justify-center flex-shrink-0">
                    3
                  </div>
                  <div>
                    <p className="font-semibold mb-1">불일치 항목 처리</p>
                    <p className="text-sm text-gray-600">
                      있어야 하는데 없거나, 없어야 하는데 있는 항목을 확인하고 조정합니다.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 mac-tint-yellow border-2 mac-border-yellow rounded-lg mb-6">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 mac-text-yellow flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-yellow-800 mb-1">중요 안내</p>
                    <p className="text-sm mac-text-yellow">
                      실사 세션은 한 번 시작하면 중단할 수 없습니다. 실사 확정을 위해 사후 카드 태깅이 필요합니다.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 mac-tint-blue border-2 mac-border-blue rounded-lg">
                <div className="text-sm text-blue-800">
                  <strong>예상 소요 시간:</strong> 약 10-15분
                  <br />
                  <strong>시스템 등록 약품 수:</strong> {systemInventory.filter(item => !item.shouldNotExist).length}개
                </div>
              </div>
            </div>

            <button
              onClick={handleStartAudit}
              className="w-full flex items-center justify-center gap-3 px-8 py-5 mac-solid-blue text-white rounded-lg font-bold text-xl "
            >
              <ClipboardCheck className="w-8 h-8" />
              실사 시작
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 스캔 진행 화면
  if (screenState === 'scanning') {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        {/* 세션 정보 */}
        <div className="mac-tint-blue border-2 mac-border-blue rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600 mb-1">진행 중 세션</div>
              <div className="font-bold text-lg">전수 조사 - 2025-01-25 15:30</div>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold mac-text-blue">{scannedItems.length}</div>
                <div className="text-xs text-gray-600">스캔 완료</div>
              </div>
              <div className="h-10 w-px bg-gray-300" />
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-600">{systemInventory.filter(item => !item.shouldNotExist).length}</div>
                <div className="text-xs text-gray-600">시스템 등록</div>
              </div>
            </div>
          </div>
        </div>

        {/* 스캔 영역 */}
        <div className="bg-white border-2 border-gray-300 rounded-lg p-8 mb-6">
          <div className="flex items-center gap-8">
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
                className="bg-gray-100 rounded-lg p-8"
              >
                <QrCode className="w-24 h-24 text-gray-600" />
              </motion.div>
            </div>

            <div className="flex-1">
              <h3 className="text-2xl font-bold mb-3">
                {isScanning ? '스캔 중...' : '약품을 스캔하세요'}
              </h3>
              <p className="text-gray-600 mb-4">
                냉장고 내 모든 약품의 QR 코드나 바코드를 스캐너에 인식시켜주세요.
              </p>
              <button
                onClick={handleScan}
                disabled={isScanning}
                className="flex items-center gap-2 px-6 py-3 mac-solid-blue text-white rounded-lg font-semibold  disabled:bg-gray-300"
              >
                <Plus className="w-5 h-5" />
                스캔
              </button>
            </div>
          </div>
        </div>

        {/* 스캔된 항목 리스트 */}
        <div className="flex-1 overflow-y-auto mb-4">
          <h3 className="text-lg font-bold mb-3">스캔된 항목 ({scannedItems.length}건)</h3>
          {scannedItems.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              아직 스캔된 항목이 없습니다
            </div>
          ) : (
            <div className="space-y-2">
              {scannedItems.map((item) => {
                const currentRemaining = remainingEdits[item.id] ?? item.systemRemaining ?? item.remainingPercent;
                const isUnauthorized = !item.isInSystem || item.shouldNotExist;
                
                return (
                  <div
                    key={item.id}
                    className={`bg-white border-2 rounded-lg p-4 ${
                      isUnauthorized
                        ? 'mac-border-yellow mac-tint-yellow'
                        : 'mac-border-green mac-tint-green'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-bold text-lg">{item.medicineName}</h4>
                          {isUnauthorized ? (
                            <>
                              {item.shouldNotExist && (
                                <span className="inline-flex items-center gap-1 px-2 py-1 mac-solid-red text-white text-xs font-bold rounded">
                                  <AlertTriangle className="w-3 h-3" />
                                  출고된 약품
                                </span>
                              )}
                              {!item.isInSystem && !item.shouldNotExist && (
                                <span className="inline-flex items-center gap-1 px-2 py-1 mac-solid-yellow text-xs font-bold rounded">
                                  <AlertTriangle className="w-3 h-3" />
                                  미등록
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-1 mac-solid-green text-white text-xs font-bold rounded">
                              <CheckCircle className="w-3 h-3" />
                              정상
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-3 gap-4 text-sm mb-3">
                          <div>
                            <span className="text-gray-600">LOT:</span>
                            <span className="font-semibold ml-2">{item.lotNumber}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">유효기한:</span>
                            <span className="font-semibold ml-2">{formatDateToYyyyMmDd(item.expiryDate)}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">위치:</span>
                            <span className="font-semibold ml-2">{item.location}</span>
                          </div>
                        </div>
                        {!isUnauthorized && (
                          <div className="flex items-center gap-3 p-3 bg-white border border-gray-300 rounded">
                            <Edit2 className="w-4 h-4 text-gray-600" />
                            <span className="text-sm text-gray-600">잔량:</span>
                            <input
                              type="number"
                              value={currentRemaining}
                              onChange={(e) => handleRemainingEdit(item.id, parseInt(e.target.value) || 0)}
                              className="w-20 px-2 py-1 border-2 border-gray-300 rounded text-center font-semibold"
                              min="0"
                              max="100"
                            />
                            <span className="text-sm text-gray-600">%</span>
                            {item.systemRemaining !== currentRemaining && (
                              <span className="text-xs mac-text-blue">(시스템: {item.systemRemaining}%)</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 하단 고정 버튼 */}
        <div className="bg-white border-t-2 border-gray-200 pt-4">
          <button
            onClick={handleCompleteAudit}
            disabled={scannedItems.length === 0}
            className="w-full flex items-center justify-center gap-2 px-6 py-4 mac-solid-blue text-white rounded-lg font-bold text-lg  disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            <ClipboardCheck className="w-6 h-6" />
            실사 완료 ({scannedItems.length}건 스캔)
          </button>
        </div>
      </div>
    );
  }

  // 결과 화면
  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      {/* 카드 태깅 중 오버레이 */}
      {isTagging && (
        <div className="fixed inset-0 bg-white bg-opacity-95 flex items-center justify-center z-50">
          <div className="text-center">
            <CreditCard className="w-20 h-20 mx-auto mb-4 mac-text-blue animate-pulse" />
            <p className="text-2xl font-bold mb-2">카드를 태깅해주세요</p>
            <p className="text-gray-600 text-lg">실사 확정을 위해 RFID 카드를 태깅하세요</p>
          </div>
        </div>
      )}

      {/* 상단 헤더 */}
      <div className="mac-tint-blue border-2 mac-border-blue rounded-lg p-4 mb-6">
        <div className="flex items-center gap-3">
          <div>
            <div className="text-sm text-gray-600 mb-1">전수 조사 세션</div>
            <h2 className="font-bold text-xl">실사 결과</h2>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto mb-4 space-y-6">
        {/* 결과 요약 */}
        <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
          <h3 className="font-bold text-xl mb-4">실사 결과 요약</h3>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="mac-tint-green border-2 mac-border-green rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">스캔 완료</div>
              <div className="text-3xl font-bold mac-text-green">{scannedItems.filter(item => item.isInSystem && !item.shouldNotExist).length}건</div>
            </div>
            <div className="mac-tint-red border-2 mac-border-red rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">불일치 항목</div>
              <div className="text-3xl font-bold mac-text-red">{mismatchCount}건</div>
            </div>
            <div className="mac-tint-yellow border-2 mac-border-yellow rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">비정상 스캔</div>
              <div className="text-3xl font-bold mac-text-yellow">{unauthorizedItems.length}건</div>
            </div>
          </div>

          {mismatchCount > 0 && (
            <div className="p-4 mac-tint-blue border-2 mac-border-blue rounded-lg">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 mac-text-blue flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-bold text-blue-800 mb-2">불일치 항목 발견</p>
                  <p className="text-sm mac-text-blue">
                    {mismatchCount}건의 불일치가 발견되었습니다. 각 항목을 조정하여 재고를 정확하게 맞추세요.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 미스캔 항목 (있어야 하는데 없음) */}
        {unscannedSystemItems.length > 0 && (
          <div className="bg-white border-2 mac-border-red rounded-lg p-6">
            <h3 className="font-bold text-xl mb-4">미스캔 항목 (있어야 하는데 없음)</h3>
            <div className="space-y-3">
              {unscannedSystemItems.map((item) => {
                const isAdjusted = adjustedItems.includes(item.id);
                return (
                  <div 
                    key={item.id} 
                    className={`border-2 rounded-lg p-4 ${
                      isAdjusted
                        ? 'mac-tint-green mac-border-green'
                        : 'mac-tint-red mac-border-red'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h4 className="font-bold text-lg mb-1">{item.medicineName}</h4>
                        <div className="text-sm text-gray-600">
                          LOT: {item.lotNumber} | 유효기한: {formatDateToYyyyMmDd(item.expiryDate)}
                        </div>
                      </div>
                      {isAdjusted ? (
                        <span className="px-3 py-1 mac-solid-green text-white text-xs font-bold rounded flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          조정 완료
                        </span>
                      ) : (
                        <span className="px-3 py-1 mac-solid-red text-white text-xs font-bold rounded">
                          미스캔
                        </span>
                      )}
                    </div>
                    <div className="space-y-3">
                      <div className="p-3 bg-white border mac-border-red rounded text-sm">
                        <p className="text-red-800">
                          <strong>상황:</strong> 시스템에 등록되어 있으나 실사 중 스캔되지 않았습니다.
                        </p>
                      </div>
                      {!isAdjusted && (
                        <button
                          onClick={() => handleOpenAdjustment(item, 'dispensing')}
                          className="w-full flex items-center justify-center gap-2 px-4 py-3 mac-solid-blue text-white rounded-lg font-semibold "
                        >
                          <PackageMinus className="w-5 h-5" />
                          출고로 처리
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 비정상 스캔 항목 (없어야 하는데 있음) */}
        {unauthorizedItems.length > 0 && (
          <div className="bg-white border-2 mac-border-yellow rounded-lg p-6">
            <h3 className="font-bold text-xl mb-4">비정상 스캔 항목 (없어야 하는데 있음)</h3>
            <div className="space-y-3">
              {unauthorizedItems.map((item) => {
                const isAdjusted = adjustedItems.includes(item.id);
                return (
                  <div 
                    key={item.id} 
                    className={`border-2 rounded-lg p-4 ${
                      isAdjusted
                        ? 'mac-tint-green mac-border-green'
                        : 'mac-tint-yellow mac-border-yellow'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h4 className="font-bold text-lg mb-1">{item.medicineName}</h4>
                        <div className="text-sm text-gray-600">
                          LOT: {item.lotNumber} | 유효기한: {formatDateToYyyyMmDd(item.expiryDate)}
                        </div>
                      </div>
                      {isAdjusted ? (
                        <span className="px-3 py-1 mac-solid-green text-white text-xs font-bold rounded flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          조정 완료
                        </span>
                      ) : (
                        <span className="px-3 py-1 mac-solid-yellow text-xs font-bold rounded">
                          {item.shouldNotExist ? '출고됨' : '미등록'}
                        </span>
                      )}
                    </div>
                    <div className="space-y-3">
                      <div className="p-3 bg-white border mac-border-yellow rounded text-sm">
                        <p className="text-orange-800">
                          <strong>상황:</strong> {item.shouldNotExist 
                            ? '이미 출고된 약품이 냉장고에서 발견되었습니다.' 
                            : '시스템에 미등록된 약품이 발견되었습니다.'}
                        </p>
                      </div>
                      {!isAdjusted && (
                        <button
                          onClick={() => handleOpenAdjustment(item, 'receiving')}
                          className="w-full flex items-center justify-center gap-2 px-4 py-3 mac-solid-blue text-white rounded-lg font-semibold "
                        >
                          <PackagePlus className="w-5 h-5" />
                          입고로 등록
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 하단 고정 버튼 */}
      <div className="bg-white border-t-2 border-gray-200 pt-4">
        <button
          onClick={handleOpenSummaryModal}
          className="w-full flex items-center justify-center gap-2 px-6 py-4 mac-solid-blue text-white rounded-lg font-bold text-lg "
        >
          <ClipboardCheck className="w-6 h-6" />
          확정하기
        </button>
      </div>

      {/* 확정 요약 모달 */}
      {showSummaryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            {/* 모달 헤더 */}
            <div className="mac-solid-blue text-white p-6">
              <h3 className="font-bold text-2xl mb-2">전수 조사 확정</h3>
              <p className="text-blue-100">실사 결과를 최종 확인하고 확정합니다</p>
            </div>

            {/* 모달 내용 */}
            <div className="p-6 space-y-6">
              {/* 실사 결과 요약 */}
              <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-6">
                <h4 className="font-bold text-lg mb-4">실사 결과 요약</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold mac-text-green mb-1">{scannedItems.filter(item => item.isInSystem && !item.shouldNotExist).length}</div>
                    <div className="text-sm text-gray-600">정상 스캔</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold mac-text-red mb-1">{mismatchCount}</div>
                    <div className="text-sm text-gray-600">불일치 항목</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold mac-text-yellow mb-1">{unauthorizedItems.length}</div>
                    <div className="text-sm text-gray-600">비정상 스캔</div>
                  </div>
                </div>
              </div>

              {/* 조정 완료 현황 */}
              {mismatchCount > 0 && (
                <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
                  <h4 className="font-bold text-lg mb-4">재고 조정 현황</h4>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <span className="text-gray-600">조정 완료:</span>
                      <span className="font-bold ml-2 text-lg">{adjustedItems.length}건</span>
                    </div>
                    <div>
                      <span className="text-gray-600">조정 필요:</span>
                      <span className="font-bold ml-2 text-lg mac-text-red">{mismatchCount - adjustedItems.length}건</span>
                    </div>
                  </div>
                  {adjustedItems.length < mismatchCount && (
                    <div className="mt-4 p-4 mac-tint-yellow border-2 mac-border-yellow rounded-lg">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 mac-text-yellow flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-yellow-800 mb-1">경고</p>
                          <p className="text-sm mac-text-yellow">
                            아직 조정하지 않은 불일치 항목이 있습니다. 계속 진행하시겠습니까?
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 확정 정보 */}
              <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
                <h4 className="font-bold text-lg mb-4">확정 정보</h4>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">실사 일시:</span>
                    <span className="font-semibold">2025-01-25 15:30</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">스캔 완료 항목:</span>
                    <span className="font-semibold">{scannedItems.length}건</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">시스템 등록 항목:</span>
                    <span className="font-semibold">{systemInventory.filter(item => !item.shouldNotExist).length}건</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">잔량 수정:</span>
                    <span className="font-semibold">{Object.keys(remainingEdits).length}건</span>
                  </div>
                </div>
              </div>

              {/* 확인 체크박스 */}
              <div className="mac-tint-blue border-2 mac-border-blue rounded-lg p-6">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmationChecked}
                    onChange={(e) => setConfirmationChecked(e.target.checked)}
                    className="mt-1 w-5 h-5 cursor-pointer"
                  />
                  <div>
                    <p className="font-bold text-blue-900 mb-1">최종 확인</p>
                    <p className="text-sm text-blue-800">
                      위 실사 결과를 확인했으며, 카드 태깅 후 시스템에 확정하는 것에 동의합니다.
                      확정 후에는 수정할 수 없습니다.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* 모달 하단 버튼 */}
            <div className="p-6 border-t-2 border-gray-200 flex gap-3">
              <button
                onClick={() => setShowSummaryModal(false)}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg font-semibold "
              >
                취소
              </button>
              <button
                onClick={handleConfirm}
                disabled={!confirmationChecked}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 mac-solid-blue text-white rounded-lg font-semibold  disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <CreditCard className="w-5 h-5" />
                카드 태깅하고 확정
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 재고 조정 모달 */}
      {adjustmentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* 모달 헤더 */}
            <div className="mac-solid-blue text-white p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {adjustmentModal.type === 'receiving' ? (
                  <PackagePlus className="w-8 h-8" />
                ) : (
                  <PackageMinus className="w-8 h-8" />
                )}
                <div>
                  <h3 className="font-bold text-xl">
                    {adjustmentModal.type === 'receiving' ? '입고 조정' : '출고 조정'}
                  </h3>
                  <p className="text-sm text-blue-100">재고 불일치 항목 조정</p>
                </div>
              </div>
              <button
                onClick={() => setAdjustmentModal(null)}
                className="p-2  rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* 모달 내용 */}
            <div className="p-6 space-y-6">
              {/* 약품 정보 */}
              <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4">
                <h4 className="font-bold text-lg mb-3">{adjustmentModal.item.medicineName}</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-600">LOT:</span>
                    <span className="font-semibold ml-2">{adjustmentModal.item.lotNumber}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">유효기한:</span>
                    <span className="font-semibold ml-2">{formatDateToYyyyMmDd(adjustmentModal.item.expiryDate)}</span>
                  </div>
                </div>
              </div>

              {/* 스캔 영역 */}
              <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
                <h4 className="font-bold mb-4">1. 약품 스캔</h4>
                <div className="flex items-center gap-6">
                  <motion.div
                    animate={isAdjustmentScanning ? {
                      scale: [1, 1.1, 1],
                      opacity: [0.7, 1, 0.7],
                    } : {}}
                    transition={{
                      duration: 1,
                      repeat: isAdjustmentScanning ? Infinity : 0,
                    }}
                    className="bg-gray-100 rounded-lg p-6"
                  >
                    <QrCode className="w-16 h-16 text-gray-600" />
                  </motion.div>
                  <div className="flex-1">
                    <p className="text-gray-600 mb-3">
                      {isAdjustmentScanning ? '스캔 중입니다...' : '약품의 QR 코드를 스캔하세요'}
                    </p>
                    <button
                      onClick={handleAdjustmentScan}
                      disabled={isAdjustmentScanning}
                      className="px-6 py-2 mac-solid-blue text-white rounded-lg font-semibold  disabled:bg-gray-300"
                    >
                      스캔
                    </button>
                  </div>
                </div>
              </div>

              {/* 수량 입력 */}
              <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
                <h4 className="font-bold mb-4">2. 조정 수량 입력</h4>
                <div className="flex items-center gap-4">
                  <input
                    type="number"
                    value={adjustmentQuantity}
                    onChange={(e) => setAdjustmentQuantity(e.target.value)}
                    placeholder="조정할 수량 입력"
                    className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg text-lg"
                    min="0"
                  />
                  <span className="text-gray-600 font-semibold">개</span>
                </div>
              </div>

              {/* 안내 */}
              <div className="p-4 mac-tint-blue border-2 mac-border-blue rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>안내:</strong> {adjustmentModal.type === 'receiving' ? '입고' : '출고'} 조정 후 실사 세션이 종료되면 자동으로 재고에 반영됩니다.
                </p>
              </div>
            </div>

            {/* 모달 하단 버튼 */}
            <div className="p-6 border-t-2 border-gray-200 flex gap-3">
              <button
                onClick={() => setAdjustmentModal(null)}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg font-semibold "
              >
                취소
              </button>
              <button
                onClick={handleConfirmAdjustment}
                disabled={!adjustmentQuantity}
                className="flex-1 px-6 py-3 mac-solid-blue text-white rounded-lg font-semibold  disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                조정 확인
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
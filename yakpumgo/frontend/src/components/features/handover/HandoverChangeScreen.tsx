import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, User } from '@/providers/AuthProvider'; // User 타입도 임포트
import { Users, CreditCard, Mic, MicOff, ClipboardCheck, CheckCircle, AlertTriangle, Package, Shield, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';

type ScreenState = 'input' | 'memo' | 'audit' | 'handover-tag' | 'handover-complete' | 'takeover-tag' | 'complete';

interface InventoryItem {
  id: string;
  medicineName: string;
  lotNumber: string;
  quantity: number;
  location: string;
  isNarcotic?: boolean;
  isScanned?: boolean;
}

export function HandoverChangeScreen() {
  const navigate = useNavigate();
  const { currentUser, login, logout } = useAuth();

  const [screenState, setScreenState] = useState<ScreenState>('input');
  const [newWorker, setNewWorker] = useState<User | null>(null); // User 타입으로 변경
  const [changeReason, setChangeReason] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [memoText, setMemoText] = useState('');
  const [recordingTime, setRecordingTime] = useState(0);
  const [isTagging, setIsTagging] = useState(false);
  const [scannedItems, setScannedItems] = useState<InventoryItem[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // 시스템 재고 데이터
  const systemInventory: InventoryItem[] = [
    {
      id: '1',
      medicineName: '타이레놀 500mg',
      lotNumber: 'LOT-20250115-001',
      quantity: 150,
      location: 'A-01',
    },
    {
      id: '2',
      medicineName: '펜타닐 주사 100mcg',
      lotNumber: 'LOT-20240801-045',
      quantity: 45,
      location: 'A-02',
      isNarcotic: true,
    },
    {
      id: '3',
      medicineName: '아스피린 100mg',
      lotNumber: 'LOT-20240615-023',
      quantity: 80,
      location: 'A-03',
    },
  ];

  // 녹음 시간 타이머
  useEffect(() => {
    if (isRecording) {
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else {
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    }
    return () => {
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    };
  }, [isRecording]);

  const workers: User[] = [
    { id: 2, name: '이간호사', role: '간호사' },
    { id: 3, name: '최약사', role: '약사' },
    { id: 4, name: '정간호사', role: '간호사' },
    { id: 5, name: '강약사', role: '약사' },
  ];
  const reasons = ['교대 근무', '휴가/외출', '긴급 상황', '업무 조정'];

  const handleStartRecording = () => {
    setIsRecording(true);
    setRecordingTime(0);
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    // STT 시뮬레이션
    setTimeout(() => {
      const sttText = '유효기한 임박 약품 2건 있습니다. 우선 출고 필요하고, 입고 대기 중인 약품 3건 있습니다. 온도는 정상 범위 유지 중입니다.';
      setMemoText(prev => prev + (prev ? ' ' : '') + sttText);
    }, 500);
  };

  const handleStartAudit = () => {
    if (!changeReason) {
      alert('변경 사유를 선택해주세요.');
      return;
    }
    setScreenState('memo');
  };

  const handleMemoComplete = () => {
    setScreenState('audit');
  };

  const handleScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      const unscannedItem = systemInventory.find(
        item => !scannedItems.some(scanned => scanned.id === item.id)
      );
      if (unscannedItem) {
        setScannedItems([...scannedItems, { ...unscannedItem, isScanned: true }]);
      }
      setIsScanning(false);
    }, 1000);
  };

  const handleAuditComplete = () => {
    if (scannedItems.length < systemInventory.length) {
      alert('모든 약품을 스캔해야 합니다.');
      return;
    }
    setScreenState('handover-tag');
  };

  const handleHandoverTag = () => {
    setIsTagging(true);
    setTimeout(() => {
      setIsTagging(false);
      // 현재 유저 로그아웃 처리
      logout();
      setScreenState('handover-complete');
    }, 1500);
  };

  const handleTakeoverTag = () => {
    setIsTagging(true);
    setTimeout(() => {
      setIsTagging(false);
      // 카드 태깅으로 신규 담당자 자동 매핑 (시뮬레이션)
      const taggedWorker = workers.find(w => w.id !== currentUser?.id) || workers[0];
      setNewWorker(taggedWorker);
      setScreenState('complete');
      setTimeout(() => {
        login(taggedWorker);
        navigate('/');
      }, 2000);
    }, 1500);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // 입력 화면
  if (screenState === 'input') {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-3">
            {/* 뒤로가기 버튼 */}
            <button
              onClick={() => navigate(-1)}
              className="p-2 bg-white border-2 border-purple-300 rounded-lg hover:bg-purple-100 hover:border-purple-400 transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-purple-700" />
            </button>

            <div className="p-2 bg-purple-600 rounded-lg">
              <Users className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-xl mb-1">담당자 변경</h2>
              <p className="text-gray-600">교대 근무 또는 담당자 변경 시 인수인계를 진행합니다</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex gap-4">
              {/* 현재 담당자 */}
              <div className="bg-white border-2 border-gray-300 rounded-lg p-6 flex-1">
                <h3 className="font-bold text-lg mb-3">현재 담당자 (인계자)</h3>
                <div className="inline-block px-4 py-2 bg-blue-100 border-2 border-blue-300 rounded-lg">
                  <span className="text-lg font-bold text-blue-800">{currentUser?.name || '미태깅'}</span>
                </div>
              </div>

              {/* 신규 담당자 안내 */}
              <div className="bg-white border-2 border-gray-300 rounded-lg p-6 flex-1">
                <h3 className="font-bold text-lg mb-3">신규 담당자 (인수자)</h3>
                <div className="inline-block px-4 py-2 bg-gray-100 border-2 border-gray-300 rounded-lg">
                  <span className="text-lg font-bold text-gray-700">카드 태깅 시 매핑</span>
                </div>
              </div>
            </div>

            {/* 변경 사유 선택 */}
            <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
              <h3 className="font-bold text-lg mb-3">변경 사유 *</h3>
              <div className="grid grid-cols-2 gap-3">
                {reasons.map(reason => (
                  <button
                    key={reason}
                    onClick={() => setChangeReason(reason)}
                    className={`px-6 py-4 rounded-lg font-semibold text-lg border-2 shadow-md hover:shadow-lg transition-all ${
                      changeReason === reason
                        ? 'bg-purple-600 text-white border-purple-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-purple-400'
                    }`}
                  >
                    {reason}
                  </button>
                ))}
              </div>
            </div>

            {/* 안내 */}
            <div className="p-4 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-yellow-800 mb-1">담당자 변경 절차</p>
                  <ul className="text-sm text-yellow-700 list-disc list-inside space-y-1">
                    <li>음성 메모 입력 (STT 지원)</li>
                    <li>전수조사 (모든 약품 스캔 필수)</li>
                    <li>인계자 카드 태깅</li>
                    <li>인수자 카드 태깅 → 신규 담당자 자동 매핑</li>
                    <li>인수인계서 자동 생성 및 근무 로그 기록</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="mt-6">
          <button
            onClick={handleStartAudit}
            disabled={!changeReason || !currentUser}
            className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-purple-600 text-white rounded-lg font-bold text-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            <Users className="w-6 h-6" />
            담당자 변경 진행
          </button>
        </div>
      </div>
    );
  }

  // 메모 입력 화면 (STT)
  if (screenState === 'memo') {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600 mb-1">담당자 변경 진행 중</div>
              <h2 className="font-bold text-xl">{currentUser?.name} → 신규 담당자</h2>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-600">1/4 단계</div>
              <div className="text-sm font-semibold">음성 메모 입력</div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto space-y-6">
            {/* STT 녹음 영역 */}
            <div className="bg-white border-2 border-gray-300 rounded-lg p-8">
              <h3 className="font-bold text-lg mb-4">인수인계 메모</h3>
              
              <div className="text-center mb-6">
                {isRecording ? (
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="inline-block p-6 bg-red-100 rounded-full mb-4"
                  >
                    <Mic className="w-16 h-16 text-red-600" />
                  </motion.div>
                ) : (
                  <div className="inline-block p-6 bg-gray-100 rounded-full mb-4">
                    <MicOff className="w-16 h-16 text-gray-600" />
                  </div>
                )}

                {isRecording ? (
                  <div>
                    <p className="text-xl font-bold text-red-600 mb-2">녹음 중...</p>
                    <p className="text-3xl font-bold text-gray-800">{formatTime(recordingTime)}</p>
                  </div>
                ) : (
                  <p className="text-lg text-gray-600">버튼을 눌러 음성 메모를 입력하세요</p>
                )}
              </div>

              {/* 녹음 버튼 */}
              {!isRecording ? (
                <button
                  onClick={handleStartRecording}
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-red-600 text-white rounded-lg font-bold text-lg hover:bg-red-700 mb-4"
                >
                  <Mic className="w-6 h-6" />
                  녹음 시작
                </button>
              ) : (
                <button
                  onClick={handleStopRecording}
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gray-600 text-white rounded-lg font-bold text-lg hover:bg-gray-700 mb-4"
                >
                  <MicOff className="w-6 h-6" />
                  녹음 중지
                </button>
              )}

              {/* 텍스트 입력 영역 */}
              <textarea
                value={memoText}
                onChange={(e) => setMemoText(e.target.value)}
                placeholder="음성 인식된 텍스트가 여기에 표시됩니다. 직접 입력도 가능합니다."
                className="w-full min-h-[200px] p-4 border-2 border-gray-300 rounded-lg text-base"
              />
            </div>

            {/* 안내 */}
            <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
              <div className="text-sm text-blue-800">
                <strong>안내:</strong> 특이사항, 미완료 업무, 주의사항 등을 음성으로 입력하세요. 
                음성은 자동으로 텍스트로 변환되며, 수동 수정도 가능합니다.
              </div>
            </div>
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="mt-6 flex gap-3">
          <button
            onClick={() => setScreenState('input')}
            className="flex-1 px-6 py-4 bg-gray-600 text-white rounded-lg font-bold text-lg hover:bg-gray-700"
          >
            이전
          </button>
          <button
            onClick={handleMemoComplete}
            className="flex-1 px-6 py-4 bg-purple-600 text-white rounded-lg font-bold text-lg hover:bg-purple-700"
          >
            다음: 전수조사
          </button>
        </div>
      </div>
    );
  }

  // 전수조사 화면
  if (screenState === 'audit') {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        {/* 카드 태깅 중 오버레이 */}
        {isTagging && (
          <div className="fixed inset-0 bg-white bg-opacity-95 flex items-center justify-center z-50">
            <div className="text-center">
              <CreditCard className="w-20 h-20 mx-auto mb-4 text-purple-600 animate-pulse" />
              <p className="text-2xl font-bold mb-2">카드 인식 중...</p>
              <p className="text-gray-600 text-lg">인계자({currentUser?.name}) 카드를 태깅하세요</p>
            </div>
          </div>
        )}

        <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600 mb-1">담당자 변경 진행 중</div>
              <h2 className="font-bold text-xl">{currentUser?.name} → {newWorker?.name}</h2>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{scannedItems.length}</div>
                <div className="text-xs text-gray-600">스캔 완료</div>
              </div>
              <div className="h-10 w-px bg-gray-300" />
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-600">{systemInventory.length}</div>
                <div className="text-xs text-gray-600">전체 약품</div>
              </div>
            </div>
          </div>
        </div>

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
                <Package className="w-24 h-24 text-gray-600" />
              </motion.div>
            </div>

            <div className="flex-1">
              <h3 className="text-2xl font-bold mb-3">
                {isScanning ? '스캔 중...' : '약품을 스캔하세요'}
              </h3>
              <p className="text-gray-600 mb-4">
                인수인계를 위해 모든 약품을 스캔해야 합니다. (2/4 단계)
              </p>
              <button
                onClick={handleScan}
                disabled={isScanning || scannedItems.length >= systemInventory.length}
                className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 disabled:bg-gray-300"
              >
                스캔
              </button>
            </div>
          </div>
        </div>

        {/* 스캔된 항목 리스트 */}
        <div className="flex-1 overflow-y-auto mb-4">
          <h3 className="text-lg font-bold mb-3">스캔된 약품 ({scannedItems.length}/{systemInventory.length})</h3>
          {scannedItems.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              아직 스캔된 약품이 없습니다
            </div>
          ) : (
            <div className="space-y-2">
              {scannedItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-green-50 border-2 border-green-300 rounded-lg p-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-bold text-lg">{item.medicineName}</h4>
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        {item.isNarcotic && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                            <Shield className="w-3 h-3" />
                            향정
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">LOT:</span>
                          <span className="font-semibold ml-2">{item.lotNumber}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">수량:</span>
                          <span className="font-semibold ml-2">{item.quantity}개</span>
                        </div>
                        <div>
                          <span className="text-gray-600">위치:</span>
                          <span className="font-semibold ml-2">{item.location}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 하단 버튼 */}
        <div className="bg-white border-t-2 border-gray-200 pt-4">
          <button
            onClick={handleAuditComplete}
            disabled={scannedItems.length < systemInventory.length}
            className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-purple-600 text-white rounded-lg font-bold text-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            <ClipboardCheck className="w-6 h-6" />
            전수조사 완료 - 인계자 태깅
          </button>
        </div>
      </div>
    );
  }

  // 인계자 태깅 화면
  if (screenState === 'handover-tag') {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        {/* 카드 태깅 중 오버레이 */}
        {isTagging && (
          <div className="fixed inset-0 bg-white bg-opacity-95 flex items-center justify-center z-50">
            <div className="text-center">
              <CreditCard className="w-20 h-20 mx-auto mb-4 text-purple-600 animate-pulse" />
              <p className="text-2xl font-bold mb-2">카드 인식 중...</p>
              <p className="text-gray-600 text-lg">인계자 카드를 태깅하고 있습니다</p>
            </div>
          </div>
        )}

        <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600 mb-1">담당자 변경 진행 중</div>
              <h2 className="font-bold text-xl">{currentUser?.name} → 신규 담당자</h2>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-600">3/4 단계</div>
              <div className="text-sm font-semibold">인계자 카드 태깅</div>
            </div>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <div className="max-w-2xl w-full">
            <div className="bg-white border-2 border-gray-300 rounded-lg p-8 mb-6">
              <div className="text-center mb-6">
                <div className="inline-block p-4 bg-purple-100 rounded-lg mb-4">
                  <CreditCard className="w-16 h-16 text-purple-600" />
                </div>
                <h3 className="text-2xl font-bold mb-2">인계자 카드를 태깅하세요</h3>
                <p className="text-gray-600">
                  인수인계 확정을 위해 인계자({currentUser?.name})의 RFID 카드를 태깅합니다
                </p>
              </div>

              <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg mb-6">
                <h4 className="font-bold text-blue-800 mb-2">완료된 절차</h4>
                <div className="space-y-2 text-sm text-blue-700">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>음성 메모 입력 완료</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>전수조사 완료 ({systemInventory.length}개 약품 스캔)</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleHandoverTag}
                disabled={isTagging}
                className="w-full flex items-center justify-center gap-3 px-8 py-5 bg-purple-600 text-white rounded-lg font-bold text-xl hover:bg-purple-700 disabled:bg-gray-300"
              >
                <CreditCard className="w-8 h-8" />
                인계자 카드 태깅
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 인계자 태깅 완료, 인수자 태깅 대기
  if (screenState === 'handover-complete') {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        {/* 카드 태깅 중 오버레이 */}
        {isTagging && (
          <div className="fixed inset-0 bg-white bg-opacity-95 flex items-center justify-center z-50">
            <div className="text-center">
              <CreditCard className="w-20 h-20 mx-auto mb-4 text-blue-600 animate-pulse" />
              <p className="text-2xl font-bold mb-2">카드 인식 중...</p>
              <p className="text-gray-600 text-lg">인수자 카드를 태깅하고 있습니다</p>
            </div>
          </div>
        )}

        <div className="bg-green-50 border-2 border-green-300 rounded-lg p-6 mb-6">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <div>
              <div className="text-sm text-gray-600 mb-1">인계자 태깅 완료</div>
              <h2 className="font-bold text-xl">{currentUser?.name}의 근무가 종료됩니다</h2>
            </div>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <div className="max-w-2xl w-full">
            <div className="bg-white border-2 border-gray-300 rounded-lg p-8 mb-6">
              <div className="text-center mb-6">
                <div className="inline-block p-4 bg-blue-100 rounded-lg mb-4">
                  <Users className="w-16 h-16 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold mb-2">인수자 카드를 태깅하세요</h3>
                <p className="text-gray-600 mb-4">
                  인수인계 확정 및 신규 담당자 매핑을 위해 인수자의 RFID 카드를 태깅합니다
                </p>
                <div className="inline-block px-4 py-2 bg-blue-50 border-2 border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>자동 매핑:</strong> 태깅된 카드 정보로 신규 담당자가 자동 식별됩니다
                  </p>
                </div>
              </div>

              <div className="p-4 bg-purple-50 border-2 border-purple-200 rounded-lg mb-6">
                <h4 className="font-bold text-purple-800 mb-2">인수인계 내용 요약</h4>
                <div className="space-y-2 text-sm text-purple-700">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-gray-600">인계자:</span>
                      <span className="font-semibold ml-2">{currentUser?.name}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">인수자:</span>
                      <span className="font-semibold ml-2 text-blue-600">카드 태깅 시 매핑</span>
                    </div>
                    <div>
                      <span className="text-gray-600">변경 사유:</span>
                      <span className="font-semibold ml-2">{changeReason}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">총 약품:</span>
                      <span className="font-semibold ml-2">{systemInventory.length}개</span>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={handleTakeoverTag}
                disabled={isTagging}
                className="w-full flex items-center justify-center gap-3 px-8 py-5 bg-blue-600 text-white rounded-lg font-bold text-xl hover:bg-blue-700 disabled:bg-gray-300"
              >
                <CreditCard className="w-8 h-8" />
                인수자 카드 태깅
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 완료 화면
  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      <div className="bg-green-50 border-2 border-green-300 rounded-lg p-8 mb-6">
        <div className="flex items-center gap-4">
          <CheckCircle className="w-12 h-12 text-green-600" />
          <div>
            <h2 className="font-bold text-2xl mb-1">담당자 변경 완료</h2>
            <p className="text-gray-600">인수인계가 완료되었습니다</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center">
        <div className="max-w-3xl w-full">
          <div className="bg-white border-2 border-gray-300 rounded-lg p-8 mb-6">
            <div className="text-center mb-6">
              <CheckCircle className="w-20 h-20 mx-auto mb-4 text-green-600" />
              <h3 className="text-2xl font-bold mb-2">인수인계가 완료되었습니다</h3>
              <p className="text-gray-600">
                {newWorker?.name}님의 근무가 시작됩니다
              </p>
            </div>

            {/* 인수인계 요약 */}
            <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-6 mb-6">
              <h4 className="font-bold text-lg mb-4">인수인계 요약</h4>
              <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                <div>
                  <span className="text-gray-600">인계자:</span>
                  <span className="font-semibold ml-2">{currentUser?.name}</span>
                </div>
                <div>
                  <span className="text-gray-600">인수자:</span>
                  <span className="font-semibold ml-2">{newWorker?.name}</span>
                </div>
                <div>
                  <span className="text-gray-600">변경 사유:</span>
                  <span className="font-semibold ml-2">{changeReason}</span>
                </div>
                <div>
                  <span className="text-gray-600">인계 시간:</span>
                  <span className="font-semibold ml-2">{new Date().toLocaleString('ko-KR')}</span>
                </div>
                <div>
                  <span className="text-gray-600">총 약품:</span>
                  <span className="font-semibold ml-2">{systemInventory.length}개</span>
                </div>
                <div>
                  <span className="text-gray-600">향정 약품:</span>
                  <span className="font-semibold ml-2 text-red-600">
                    {systemInventory.filter(item => item.isNarcotic).length}개
                  </span>
                </div>
              </div>

              {memoText && (
                <div className="pt-4 border-t border-gray-300">
                  <div className="text-gray-600 text-sm mb-2">특이사항:</div>
                  <div className="text-sm italic text-gray-700">"{memoText}"</div>
                </div>
              )}
            </div>

            {/* 자동 생성 안내 */}
            <div className="space-y-3">
              <div className="p-4 bg-green-50 border-2 border-green-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-green-700">
                    <strong>자동 생성 완료:</strong> 인수인계서가 자동으로 생성되어 시스템에 저장되었습니다.
                  </div>
                </div>
              </div>

              <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-700">
                    <strong>근무 로그 기록:</strong> {currentUser?.name}의 근무 종료 및 {newWorker?.name}의 근무 시작이 기록되었습니다.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center text-gray-500 text-sm">
            자동으로 홈 화면으로 이동합니다...
          </div>
        </div>
      </div>
    </div>
  );
}
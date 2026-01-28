import { useState, useEffect } from 'react';
import { Shield, Lock, Unlock, CreditCard, CheckCircle, AlertTriangle, Clock } from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import { SessionCompleteModal } from '@/components/features/auth/SessionCompleteModal';

type ScreenState = 'permission-check' | 'tagging' | 'opened' | 'closed';

export function NarcoticLockerScreen() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [screenState, setScreenState] = useState<ScreenState>('permission-check');
  const [isTagging, setIsTagging] = useState(false);
  const [openedAt, setOpenedAt] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);

  // 권한 체크 시뮬레이션
  useEffect(() => {
    if (screenState === 'permission-check') {
      setTimeout(() => {
        // 시뮬레이션: 80% 확률로 권한 있음
        const permission = Math.random() > 0.2;
        setHasPermission(permission);
        if (permission) {
          setScreenState('tagging');
        }
      }, 1000);
    }
  }, [screenState]);

  // 타이머 업데이트
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (screenState === 'opened' && openedAt) {
      interval = setInterval(() => {
        const now = new Date();
        const diff = Math.floor((now.getTime() - openedAt.getTime()) / 1000);
        setElapsedTime(diff);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [screenState, openedAt]);

  const handleCardTag = () => {
    setIsTagging(true);
    setTimeout(() => {
      setIsTagging(false);
      setScreenState('opened');
      setOpenedAt(new Date());
    }, 1500);
  };

  const handleClose = () => {
    setScreenState('closed');
  };

  const handleComplete = () => {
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

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // 권한 체크 화면
  if (screenState === 'permission-check') {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        <div className="bg-red-50 border-2 border-red-200 rounded-lg p-8 mb-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-600 rounded-lg">
              <Shield className="w-12 h-12 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-2xl mb-1">향정 락커 제어</h2>
              <p className="text-gray-600">향정신성의약품 보관함 접근 관리</p>
            </div>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            {hasPermission === null ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="inline-block mb-4"
                >
                  <Shield className="w-20 h-20 text-blue-600" />
                </motion.div>
                <p className="text-2xl font-bold mb-2">권한 확인 중...</p>
                <p className="text-gray-600 text-lg">사용자 권한을 확인하고 있습니다</p>
              </>
            ) : hasPermission ? (
              <>
                <CheckCircle className="w-20 h-20 mx-auto mb-4 text-green-600" />
                <p className="text-2xl font-bold mb-2 text-green-600">권한 확인 완료</p>
                <p className="text-gray-600 text-lg">향정 락커 접근이 허용되었습니다</p>
              </>
            ) : (
              <>
                <AlertTriangle className="w-20 h-20 mx-auto mb-4 text-red-600" />
                <p className="text-2xl font-bold mb-2 text-red-600">접근 권한 없음</p>
                <p className="text-gray-600 text-lg mb-6">향정 락커 접근 권한이 없습니다</p>
                <button
                  onClick={() => navigate('/')}
                  className="px-6 py-3 bg-gray-600 text-white rounded-lg font-bold hover:bg-gray-700"
                >
                  돌아가기
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 카드 태깅 화면
  if (screenState === 'tagging') {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        {/* 카드 태깅 중 오버레이 */}
        {isTagging && (
          <div className="fixed inset-0 bg-white bg-opacity-95 flex items-center justify-center z-50">
            <div className="text-center">
              <CreditCard className="w-20 h-20 mx-auto mb-4 text-blue-600 animate-pulse" />
              <p className="text-2xl font-bold mb-2">카드 인식 중...</p>
              <p className="text-gray-600 text-lg">RFID 카드를 태깅하고 있습니다</p>
            </div>
          </div>
        )}

        <div className="bg-red-50 border-2 border-red-200 rounded-lg p-8 mb-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-600 rounded-lg">
              <Shield className="w-12 h-12 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-2xl mb-1">향정 락커 제어</h2>
              <p className="text-gray-600">향정신성의약품 보관함 접근 관리</p>
            </div>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <div className="max-w-2xl w-full">
            <div className="bg-white border-2 border-gray-300 rounded-lg p-8 mb-6">
              <div className="text-center mb-6">
                <div className="inline-block p-4 bg-red-100 rounded-lg mb-4">
                  <Lock className="w-16 h-16 text-red-600" />
                </div>
                <h3 className="text-2xl font-bold mb-2">락커 잠김</h3>
                <p className="text-gray-600">
                  향정 락커를 열려면 카드를 태깅하세요
                </p>
              </div>

              <div className="p-4 bg-yellow-50 border-2 border-yellow-300 rounded-lg mb-6">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-yellow-800 mb-1">중요 안내</p>
                    <ul className="text-sm text-yellow-700 list-disc list-inside space-y-1">
                      <li>향정신성의약품은 별도 보관이 법적으로 의무화되어 있습니다</li>
                      <li>락커 접근 기록은 모두 저장되며 추적 가능합니다</li>
                      <li>작업 완료 후 락커를 반드시 닫아주세요</li>
                    </ul>
                  </div>
                </div>
              </div>

              <button
                onClick={handleCardTag}
                disabled={isTagging}
                className="w-full flex items-center justify-center gap-3 px-8 py-5 bg-red-600 text-white rounded-lg font-bold text-xl hover:bg-red-700 disabled:bg-gray-300"
              >
                <CreditCard className="w-8 h-8" />
                카드 태깅하고 락커 열기
              </button>
            </div>

            <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
              <div className="text-sm text-blue-800">
                <strong>접근 정보:</strong>
                <br />
                담당자: 박간호사 | 시간: {new Date().toLocaleString('ko-KR')}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 락커 열림 화면
  if (screenState === 'opened') {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        <div className="bg-green-50 border-2 border-green-300 rounded-lg p-8 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-600 rounded-lg">
                <Unlock className="w-12 h-12 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-2xl mb-1">락커 열림</h2>
                <p className="text-gray-600">향정 약품 작업을 진행하세요</p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2 text-gray-600 mb-1">
                <Clock className="w-5 h-5" />
                <span className="text-sm">경과 시간</span>
              </div>
              <div className="text-4xl font-bold text-green-600">
                {formatTime(elapsedTime)}
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <div className="max-w-2xl w-full">
            <div className="bg-white border-2 border-green-300 rounded-lg p-8 mb-6">
              <div className="text-center mb-6">
                <motion.div
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="inline-block p-4 bg-green-100 rounded-lg mb-4"
                >
                  <Unlock className="w-16 h-16 text-green-600" />
                </motion.div>
                <h3 className="text-2xl font-bold mb-2 text-green-600">락커가 열렸습니다</h3>
                <p className="text-gray-600 text-lg mb-4">
                  필요한 작업을 진행하세요
                </p>
                <div className="inline-block px-4 py-2 bg-green-100 border border-green-300 rounded-lg">
                  <p className="text-sm text-green-800">
                    <strong>열림 시간:</strong> {openedAt?.toLocaleTimeString('ko-KR')}
                  </p>
                </div>
              </div>

              <div className="space-y-4 mb-6">
                <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
                  <h4 className="font-bold text-blue-800 mb-2">작업 안내</h4>
                  <ul className="text-sm text-blue-700 list-disc list-inside space-y-1">
                    <li>향정 약품 입고, 출고, 재고 확인 등 필요한 작업을 수행하세요</li>
                    <li>모든 약품 이동은 자동으로 기록됩니다</li>
                    <li>작업 완료 후 락커 문을 닫아주세요</li>
                  </ul>
                </div>

                <div className="p-4 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-yellow-700">
                      <strong>주의:</strong> 락커가 5분 이상 열려있으면 자동으로 알림이 발생합니다
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={handleClose}
                className="w-full px-6 py-4 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700"
              >
                작업 완료 - 락커 닫힘 확인
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 락커 닫힘 화면
  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-8 mb-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gray-600 rounded-lg">
            <Lock className="w-12 h-12 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-2xl mb-1">락커 닫힘 확인</h2>
            <p className="text-gray-600">작업이 완료되었습니다</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center">
        <div className="max-w-2xl w-full">
          <div className="bg-white border-2 border-gray-300 rounded-lg p-8 mb-6">
            <div className="text-center mb-6">
              <CheckCircle className="w-20 h-20 mx-auto mb-4 text-green-600" />
              <h3 className="text-2xl font-bold mb-2">락커가 안전하게 닫혔습니다</h3>
              <p className="text-gray-600">
                작업 세션이 완료되었습니다
              </p>
            </div>

            <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-6 mb-6">
              <h4 className="font-bold mb-4">작업 요약</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">담당자:</span>
                  <span className="font-semibold ml-2">박간호사</span>
                </div>
                <div>
                  <span className="text-gray-600">열림 시간:</span>
                  <span className="font-semibold ml-2">{openedAt?.toLocaleTimeString('ko-KR')}</span>
                </div>
                <div>
                  <span className="text-gray-600">닫힘 시간:</span>
                  <span className="font-semibold ml-2">{new Date().toLocaleTimeString('ko-KR')}</span>
                </div>
                <div>
                  <span className="text-gray-600">사용 시간:</span>
                  <span className="font-semibold ml-2">{formatTime(elapsedTime)}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-green-50 border-2 border-green-200 rounded-lg mb-6">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-green-700">
                  <strong>완료:</strong> 모든 접근 기록이 저장되었습니다. 향정 약품 관리 규정에 따라 추적 가능합니다.
                </div>
              </div>
            </div>

            <button
              onClick={handleComplete}
              className="w-full px-6 py-4 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700"
            >
              완료
            </button>
          </div>
        </div>
      </div>

      {/* 세션 완료 모달 */}
      <SessionCompleteModal
        isOpen={showCompleteModal}
        sessionType="향정 락커"
        onContinue={handleSessionComplete}
        onComplete={handleSessionComplete}
      />
    </div>
  );
}
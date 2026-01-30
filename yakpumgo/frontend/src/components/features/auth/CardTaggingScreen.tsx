import { CreditCard, Thermometer, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import { useEffect, useRef } from 'react';

// TODO: This mock data should be replaced with data from a service or global state.
const mockTempData = {
  currentTemp: 4.2,
  tempStatus: 'normal' as const,
  todayTempIssues: 1,
  unhandledTempIssues: 0,
};

export function CardTaggingScreen() {
  const navigate = useNavigate();
  const { isTagged, login } = useAuth();
  const esRef = useRef<EventSource | null>(null);

  const { currentTemp, tempStatus, todayTempIssues, unhandledTempIssues } = mockTempData;

  const tempColors = {
    normal: 'border-blue-300 bg-blue-50',
    warning: 'border-yellow-300 bg-yellow-50',
    danger: 'border-red-300 bg-red-50',
  };

  const tempTextColors = {
    normal: 'text-blue-600',
    warning: 'text-yellow-600',
    danger: 'text-red-600',
  };

  // /login 화면에서만 SSE 연결
  useEffect(() => {
    const es = new EventSource(import.meta.env.VITE_SSE_URL as string);
    esRef.current = es;

    es.addEventListener('error', () => {
      // TODO: Implement SSE error handling
    });

    es.addEventListener('USER_TAGGED', (e: MessageEvent) => {
      try {
        const payload = JSON.parse(e.data);
        const user = payload?.user;

        if (!user || !user.name) {
          return;
        }
        login(user);
      } catch {
        // Ignore parsing errors
      }
    });

    return () => {
      if (esRef.current) {
        esRef.current.close();
        esRef.current = null;
      }
    };
  }, [login]);

  // 로그인되면 홈으로 이동
  useEffect(() => {
    if (isTagged) navigate('/', { replace: true });
  }, [isTagged, navigate]);

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        gap: 48,
        background: '#f9fafb'
      }}
    >
      <div style={{ maxWidth: 400, textAlign: 'center' }}>
        <motion.div
          animate={{
            scale: [1, 1.05, 1],
            opacity: [0.8, 1, 0.8],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="inline-block mb-8"
        >
          <div className="bg-blue-50 rounded-full p-10 border-4 border-blue-100">
            <CreditCard className="w-32 h-32 text-blue-600" />
          </div>
        </motion.div>

        <h1 className="text-3xl font-bold mb-4">
          업무를 시작하려면
          <br />
          카드를 태깅하세요
        </h1>
        <p className="text-gray-600 text-lg">
          RFID 카드를 리더기에 태깅하면
          <br />
          근무자로 등록되며 모든 기능을 사용할 수 있습니다.
        </p>
      </div>

      {/* 오른쪽: 현재 상태 요약 */}
      <div style={{ minWidth: 400 }}>
        <div className="flex flex-col gap-6">
          {/* 현재 온도 */}
          <div className={`border-2 ${tempColors[tempStatus]} rounded-lg p-8`}>
            <div className="flex items-center gap-6">
              <Thermometer className={`w-16 h-16 ${tempTextColors[tempStatus]}`} />
              <div className="flex-1">
                <div className="text-sm text-gray-600 mb-2">현재 온도</div>
                <div className={`text-5xl font-bold ${tempTextColors[tempStatus]}`}>
                  {currentTemp}°C
                </div>
                <div className="mt-2 text-sm text-gray-500">
                  {tempStatus === 'normal'
                    ? '정상 범위'
                    : tempStatus === 'warning'
                    ? '주의 필요'
                    : '위험 수준'}
                </div>
              </div>
            </div>
          </div>

          {/* 금일 온도 이상 */}
          <div
            className={`border-2 rounded-lg p-8 ${
              todayTempIssues > 0 ? 'border-yellow-300 bg-yellow-50' : 'border-gray-200 bg-white'
            }`}
          >
            <div className="flex items-center gap-6">
              <AlertTriangle
                className={`w-16 h-16 ${
                  todayTempIssues > 0 ? 'text-yellow-600' : 'text-gray-400'
                }`}
              />
              <div className="flex-1">
                <div className="text-sm text-gray-600 mb-2">금일 온도 이상</div>
                <div
                  className={`text-5xl font-bold ${
                    todayTempIssues > 0 ? 'text-yellow-700' : 'text-gray-400'
                  }`}
                >
                  {todayTempIssues}
                </div>
                <div className="mt-2 text-sm text-gray-500">발생 건수</div>
              </div>
            </div>
          </div>

          {/* 미조치 온도 이상 */}
          <div
            className={`border-2 rounded-lg p-8 ${
              unhandledTempIssues > 0 ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white'
            }`}
          >
            <div className="flex items-center gap-6">
              <AlertTriangle
                className={`w-16 h-16 ${
                  unhandledTempIssues > 0 ? 'text-red-600' : 'text-gray-400'
                }`}
              />
              <div className="flex-1">
                <div className="text-sm text-gray-600 mb-2">미조치 온도 이상</div>
                <div
                  className={`text-5xl font-bold ${
                    unhandledTempIssues > 0 ? 'text-red-700' : 'text-gray-400'
                  }`}
                >
                  {unhandledTempIssues}
                </div>
                <div className="mt-2 text-sm text-gray-500">조치 필요</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { CreditCard, Thermometer, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import { useEffect, useRef, useState } from 'react';
import {
  fetchLatestTemperature,
  fetchTemperatureEvents,
  TemperatureLatest,
  TemperatureEvents,
} from '@/api/temperature';
import { Skeleton } from '@/components/common/ui/skeleton';

export function CardTaggingScreen() {
  const navigate = useNavigate();
  const { isTagged, login, justLoggedOut, setJustLoggedOut } = useAuth();
  const esRef = useRef<EventSource | null>(null);

  // State for live data
  const [latestTemp, setLatestTemp] = useState<TemperatureLatest | null>(null);
  const [events, setEvents] = useState<TemperatureEvents | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch data on mount
  useEffect(() => {
    const fetchStatusData = async () => {
      setIsLoading(true);
      try {
        const [tempData, eventsData] = await Promise.all([
          fetchLatestTemperature(),
          fetchTemperatureEvents('24h'), // Fetch last 24h events
        ]);
        setLatestTemp(tempData);
        setEvents(eventsData);
      } catch (error) {
        console.error("Failed to fetch status data", error);
        // Keep states as null to indicate error
      } finally {
        setIsLoading(false);
      }
    };
    fetchStatusData();
  }, []);

  // Derived values from state
  const tempStatus = latestTemp?.is_abnormal ? 'danger' : 'normal';
  const todayTempIssues = events?.total ?? 0;
  const unhandledTempIssues = events?.unresolved_count ?? 0;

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

  // SSE connection for user tagging
  useEffect(() => {
    const es = new EventSource(`${import.meta.env.VITE_BACKEND_BASE}/sse/events`);
    esRef.current = es;

    es.addEventListener('error', () => {
      // TODO: Implement SSE error handling
    });

    es.addEventListener('USER_TAGGED', (e: MessageEvent) => {
      // If we just logged out, ignore the first event that might be stale.
      if (justLoggedOut) {
        setJustLoggedOut(false);
        return;
      }
      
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
  }, [login, justLoggedOut, setJustLoggedOut]);

  // Navigate to home on successful login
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

      {/* Right side: Current status summary */}
      <div style={{ minWidth: 400 }}>
        <div className="flex flex-col gap-6">
          {isLoading ? (
            <>
              <Skeleton className="h-[180px] w-full" />
              <Skeleton className="h-[180px] w-full" />
              <Skeleton className="h-[180px] w-full" />
            </>
          ) : (
            <>
              {/* Current Temperature */}
              <div className={`border-2 ${tempColors[tempStatus]} rounded-lg p-8`}>
                <div className="flex items-center gap-6">
                  <Thermometer className={`w-16 h-16 ${tempTextColors[tempStatus]}`} />
                  <div className="flex-1">
                    <div className="text-sm text-gray-600 mb-2">현재 온도</div>
                    <div className={`text-5xl font-bold ${tempTextColors[tempStatus]}`}>
                      {latestTemp?.temperature.toFixed(1) ?? '--'}°C
                    </div>
                    <div className="mt-2 text-sm text-gray-500">
                      {tempStatus === 'normal' ? '정상 범위' : '위험 수준'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Today's Temp Issues */}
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

              {/* Unhandled Temp Issues */}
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
            </>
          )}
        </div>
      </div>
    </div>
  );
}

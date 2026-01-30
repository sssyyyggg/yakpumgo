import { useState, useEffect, useCallback, useRef } from 'react';
import { StatusSummary } from '@/components/features/management/StatusSummary';
import { ActionButtons } from '@/components/common/layout/ActionButtons';
import { AreaChart, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { fetchTemperatureEvents, TemperatureEvents } from '@/api/temperature';
import { useTemperatureAlert } from '@/providers/TemperatureAlertProvider';

export function HomeScreen() {
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [events, setEvents] = useState<TemperatureEvents | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const isMountedRef = useRef(true);

  // SSE가 TEMP_ALERT_STARTED 수신 시 refreshUnresolvedCount가 호출되므로,
  // unresolvedCount 변화는 "온도 이벤트 뭔가 생겼다"의 트리거로 활용 가능
  const { unresolvedCount } = useTemperatureAlert();

  const refetchStatus = useCallback(async () => {
    setIsLoading(true);
    try {
      const eventsData = await fetchTemperatureEvents('24h');
      if (isMountedRef.current) {
        setEvents(eventsData);
      }
    } catch (error) {
      console.error("Failed to fetch temperature events", error);
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const fetchStatusData = async () => {
      // Only fetch if the panel is open and we don't have data yet
      if (isSummaryOpen && !events) {
        await refetchStatus();
      }
    };

    fetchStatusData();
  }, [isSummaryOpen, events, refetchStatus]);

  useEffect(() => {
    if (!isSummaryOpen) return;
    // 패널 열려있을 때만 리프레시
    refetchStatus();
  }, [unresolvedCount, isSummaryOpen, refetchStatus]);

  const statusDataProps = {
    todayTempIssues: isLoading ? null : events?.total ?? 0,
    unhandledTempIssues: isLoading ? null : events?.unresolved_count ?? 0,
    // TODO: Fetch real data for expired medicines
    expiredMedicines: 3,
  };

  return (
    <>
      <div className="relative h-full flex items-center justify-center">
        {/* Main content */}
        <ActionButtons />
      </div>

      {/* Floating button to toggle summary */}
      {!isSummaryOpen && (
        <button
          onClick={() => setIsSummaryOpen(true)}
          className="fixed top-24 right-6 flex items-center gap-2 px-4 py-3 bg-white border-2 border-gray-300 rounded-lg shadow-lg hover:bg-gray-100 transition-colors font-semibold"
          title="현재 상태 보기"
        >
          <AreaChart className="w-5 h-5" />
          <span>현재 상태 보기</span>
        </button>
      )}
      
      {/* Side Panel for Status Summary */}
      <AnimatePresence>
        {isSummaryOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed top-0 right-0 h-full bg-white p-6 border-l-2 border-gray-200 shadow-2xl w-96 z-50"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">현재 상태 요약</h3>
              <button 
                onClick={() => setIsSummaryOpen(false)}
                className="p-2 hover:bg-gray-200 rounded-full"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="h-full overflow-y-auto pb-16">
              <StatusSummary {...statusDataProps} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

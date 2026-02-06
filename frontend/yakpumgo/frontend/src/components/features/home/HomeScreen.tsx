import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AreaChart, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import { ActionButtons } from "@/components/common/layout/ActionButtons";
import { StatusSummary } from "@/components/features/management/StatusSummary";
import { fetchTemperatureEvents, type TemperatureEvents } from "@/api/temperature";
import { fetchExpiredMedicinesCount } from "@/api/inventory";
import { useTemperatureAlert } from "@/providers/TemperatureAlertProvider";

export function HomeScreen() {
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [events, setEvents] = useState<TemperatureEvents | null>(null);

  const { unresolvedCount } = useTemperatureAlert();

  const eventsQuery = useQuery({
    queryKey: ["temperature", "events", "24h"],
    queryFn: () => fetchTemperatureEvents("24h"),
    enabled: isSummaryOpen,
  });

  const expiredMedicinesQuery = useQuery({
    queryKey: ["inventory", "expired-medicines-count"],
    queryFn: fetchExpiredMedicinesCount,
    enabled: isSummaryOpen,
  });

  useEffect(() => {
    if (eventsQuery.data) setEvents(eventsQuery.data);
  }, [eventsQuery.data]);

  // 요약 열려있는 동안만 최신화
  useEffect(() => {
    if (!isSummaryOpen) return;
    void eventsQuery.refetch();
    void expiredMedicinesQuery.refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSummaryOpen]);

  const isLoading = eventsQuery.isLoading || expiredMedicinesQuery.isLoading;

  const statusDataProps = {
    todayTempIssues: isLoading ? null : events?.total ?? 0, 
    unhandledTempIssues: unresolvedCount,
    expiredMedicines: isLoading ? null : expiredMedicinesQuery.data ?? 0,
  };

  return (
    <>
      <div className="relative h-full flex items-center justify-center">
        <ActionButtons />
      </div>

      {!isSummaryOpen && (
        <button
          onClick={() => setIsSummaryOpen(true)}
          className="fixed top-24 right-6 flex items-center gap-2 px-4 py-3 bg-white border-2 border-gray-300 rounded-lg shadow-lg  transition-colors font-semibold"
          title="현재 상태 보기"
        >
          <AreaChart className="w-5 h-5" />
          <span>현재 상태 보기</span>
        </button>
      )}

      <AnimatePresence>
        {isSummaryOpen && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed top-0 right-0 h-full bg-white p-6 border-l-2 border-gray-200 shadow-2xl w-96 z-50"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">현재 상태 요약</h3>
              <button onClick={() => setIsSummaryOpen(false)} className="p-2  rounded-full">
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

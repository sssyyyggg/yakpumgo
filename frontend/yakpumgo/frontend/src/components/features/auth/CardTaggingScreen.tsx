import { CreditCard, Thermometer, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/providers/AuthProvider";
import { useEffect } from "react";
import { fetchLatestTemperature, fetchTemperatureEvents } from "@/api/temperature";
import { fetchUnresolvedCount } from "@/api/alert";
import { Skeleton } from "@/components/common/ui/skeleton";

// ✅ 렌더링 시마다 재생성되지 않도록 컴포넌트 외부로 이동
const TEMP_COLORS = {
  normal: "mac-border-blue mac-tint-blue",
  warning: "mac-border-yellow mac-tint-yellow",
  danger: "mac-border-red mac-tint-red",
} as const;

const TEMP_TEXT_COLORS = {
  normal: "mac-text-blue",
  warning: "mac-text-yellow",
  danger: "mac-text-red",
} as const;

export function CardTaggingScreen() {
  const navigate = useNavigate();
  const { isTagged } = useAuth();

  const latestQuery = useQuery({
    queryKey: ["temperature", "latest"],
    queryFn: fetchLatestTemperature,
  });

  const events24hQuery = useQuery({
    queryKey: ["temperature", "events", "24h"],
    queryFn: () => fetchTemperatureEvents("24h"),
  });

  const unresolvedCountQuery = useQuery({
    queryKey: ["alerts", "unresolved-count"],
    queryFn: fetchUnresolvedCount,
  });

  // 에러 핸들링 (useEffect를 하나로 합치거나 선언적으로 처리 가능)
  useEffect(() => {
    if (latestQuery.error) console.error("Latest temp error:", latestQuery.error);
    if (events24hQuery.error) console.error("Events error:", events24hQuery.error);
    if (unresolvedCountQuery.error) console.error("Unresolved count error:", unresolvedCountQuery.error);
  }, [latestQuery.error, events24hQuery.error, unresolvedCountQuery.error]);

  const latestTemp = latestQuery.data ?? null;
  const events24h = events24hQuery.data ?? null;
  const unresolved = unresolvedCountQuery.data ?? null;

  const isLoading = latestQuery.isLoading || events24hQuery.isLoading || unresolvedCountQuery.isLoading;

  const tempStatus = latestTemp?.is_abnormal ? "danger" : "normal";
  const todayTempIssues = events24h?.total ?? 0;
  const unhandledTempIssues = unresolved?.unresolved_count ?? 0;

  useEffect(() => {
    if (isTagged) navigate("/", { replace: true });
  }, [isTagged, navigate]);

  return (
    <div className="flex flex-row items-center justify-center h-screen p-6 gap-24 bg-gray-50 overflow-hidden">
      {/* 왼쪽: 태깅 안내 영역 */}
      <div className="max-w-[360px] text-center mb-30">
        <motion.div
          animate={{ scale: [1, 1.05, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
          className="inline-block mb-8"
        >
          <div className="mac-tint-blue rounded-full p-10 border-4 border-blue-100">
            <CreditCard className="w-32 h-32 mac-text-blue" />
          </div>
        </motion.div>

        <h1 className="text-3xl font-bold mb-4">
          업무를 시작하려면
          <br />
          카드를 태깅하세요
        </h1>
      </div>

      {/* 오른쪽: 대시보드 요약 영역 */}
      <div className="min-w-[400px] mb-30">
        <div className="flex flex-col gap-6">
          {isLoading ? (
            <>
              <Skeleton className="h-[180px] w-full" />
              <Skeleton className="h-[180px] w-full" />
              <Skeleton className="h-[180px] w-full" />
            </>
          ) : (
            <>
              {/* 현재 온도 */}
              <div className={`border-2 ${TEMP_COLORS[tempStatus]} rounded-lg p-8`}>
                <div className="flex items-center gap-6">
                  <Thermometer className={`w-16 h-16 ${TEMP_TEXT_COLORS[tempStatus]}`} />
                  <div className="flex-1">
                    <div className="text-sm text-gray-600 mb-2">현재 온도</div>
                    <div className={`text-5xl font-bold ${TEMP_TEXT_COLORS[tempStatus]}`}>
                      {typeof latestTemp?.temperature === 'number'
                        ? `${latestTemp.temperature.toFixed(1)}°C`
                        : "--°C"}
                    </div>
                    <div className="mt-2 text-sm text-gray-500">
                      {tempStatus === "normal" ? "정상 범위" : "위험 수준"}
                    </div>
                  </div>
                </div>
              </div>

              {/* 금일 온도 이상 */}
              <div
                className={`border-2 rounded-lg p-8 ${
                  todayTempIssues > 0 ? "mac-border-yellow mac-tint-yellow" : "border-gray-200 bg-white"
                }`}
              >
                <div className="flex items-center gap-6">
                  <AlertTriangle className={`w-16 h-16 ${todayTempIssues > 0 ? "mac-text-yellow" : "text-gray-400"}`} />
                  <div className="flex-1">
                    <div className="text-sm text-gray-600 mb-2">금일 온도 이상</div>
                    <div className={`text-5xl font-bold ${todayTempIssues > 0 ? "mac-text-yellow" : "text-gray-400"}`}>
                      {todayTempIssues}
                    </div>
                    <div className="mt-2 text-sm text-gray-500">발생 건수</div>
                  </div>
                </div>
              </div>

              {/* 미해결 온도 이상 */}
              <div
                className={`border-2 rounded-lg p-8 ${
                  unhandledTempIssues > 0 ? "mac-border-red mac-tint-red" : "border-gray-200 bg-white"
                }`}
              >
                <div className="flex items-center gap-6">
                  <AlertTriangle className={`w-16 h-16 ${unhandledTempIssues > 0 ? "mac-text-red" : "text-gray-400"}`} />
                  <div className="flex-1">
                    <div className="text-sm text-gray-600 mb-2">미해결 온도 이상</div>
                    <div className={`text-5xl font-bold ${unhandledTempIssues > 0 ? "mac-text-red" : "text-gray-400"}`}>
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
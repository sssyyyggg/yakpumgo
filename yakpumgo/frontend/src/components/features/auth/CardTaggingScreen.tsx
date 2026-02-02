import { CreditCard, Thermometer, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/providers/AuthProvider";
import { useEffect } from "react";
import { fetchLatestTemperature, fetchTemperatureEvents } from "@/api/temperature";
import { fetchUnresolvedCount } from "@/api/alert";
import { Skeleton } from "@/components/common/ui/skeleton";

export function CardTaggingScreen() {
  const navigate = useNavigate();
  const { isTagged } = useAuth();

  // 현재 온도
  const latestQuery = useQuery({
    queryKey: ["temperature", "latest"],
    queryFn: fetchLatestTemperature,
  });

  // 금일(24h) 온도 이상 발생 건수는 그대로 유지
  const events24hQuery = useQuery({
    queryKey: ["temperature", "events", "24h"],
    queryFn: () => fetchTemperatureEvents("24h"),
  });

  // ✅ 미해결(전체) 건수는 alert 도메인에서 가져오기
  const unresolvedCountQuery = useQuery({
    queryKey: ["alerts", "unresolved-count"],
    queryFn: fetchUnresolvedCount,
  });

  // 에러 로그(선택)
  useEffect(() => {
    if (latestQuery.isError) console.error("Failed to fetch latest temperature", latestQuery.error);
  }, [latestQuery.isError, latestQuery.error]);

  useEffect(() => {
    if (events24hQuery.isError) console.error("Failed to fetch temperature events(24h)", events24hQuery.error);
  }, [events24hQuery.isError, events24hQuery.error]);

  useEffect(() => {
    if (unresolvedCountQuery.isError) console.error("Failed to fetch unresolved-count", unresolvedCountQuery.error);
  }, [unresolvedCountQuery.isError, unresolvedCountQuery.error]);

  const latestTemp = latestQuery.data ?? null;
  const events24h = events24hQuery.data ?? null;
  const unresolved = unresolvedCountQuery.data ?? null;

  const isLoading =
    latestQuery.isLoading || events24hQuery.isLoading || unresolvedCountQuery.isLoading;

  const tempStatus = latestTemp?.is_abnormal ? "danger" : "normal";
  const todayTempIssues = events24h?.total ?? 0;
  const unhandledTempIssues = unresolved?.unresolved_count ?? 0;
  const tempColors = {
    normal: "border-blue-300 bg-blue-50",
    warning: "border-yellow-300 bg-yellow-50",
    danger: "border-red-300 bg-red-50",
  } as const;

  const tempTextColors = {
    normal: "text-blue-600",
    warning: "text-yellow-600",
    danger: "text-red-600",
  } as const;

  // 로그인되면 홈으로 이동
  useEffect(() => {
    if (isTagged) navigate("/", { replace: true });
  }, [isTagged, navigate]);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        gap: 48,
        background: "#f9fafb",
      }}
    >
      <div style={{ maxWidth: 400, textAlign: "center" }}>
        <motion.div
          animate={{ scale: [1, 1.05, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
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
              <div className={`border-2 ${tempColors[tempStatus]} rounded-lg p-8`}>
                <div className="flex items-center gap-6">
                  <Thermometer className={`w-16 h-16 ${tempTextColors[tempStatus]}`} />
                  <div className="flex-1">
                    <div className="text-sm text-gray-600 mb-2">현재 온도</div>
                    <div className={`text-5xl font-bold ${tempTextColors[tempStatus]}`}>
                      {latestTemp?.temperature != null
                        ? `${latestTemp.temperature.toFixed(1)}°C`
                        : "--°C"}
                    </div>
                    <div className="mt-2 text-sm text-gray-500">
                      {tempStatus === "normal" ? "정상 범위" : "위험 수준"}
                    </div>
                  </div>
                </div>
              </div>

              <div
                className={`border-2 rounded-lg p-8 ${
                  todayTempIssues > 0
                    ? "border-yellow-300 bg-yellow-50"
                    : "border-gray-200 bg-white"
                }`}
              >
                <div className="flex items-center gap-6">
                  <AlertTriangle
                    className={`w-16 h-16 ${
                      todayTempIssues > 0 ? "text-yellow-600" : "text-gray-400"
                    }`}
                  />
                  <div className="flex-1">
                    <div className="text-sm text-gray-600 mb-2">금일 온도 이상</div>
                    <div
                      className={`text-5xl font-bold ${
                        todayTempIssues > 0 ? "text-yellow-700" : "text-gray-400"
                      }`}
                    >
                      {todayTempIssues}
                    </div>
                    <div className="mt-2 text-sm text-gray-500">발생 건수</div>
                  </div>
                </div>
              </div>

              <div
                className={`border-2 rounded-lg p-8 ${
                  unhandledTempIssues > 0
                    ? "border-red-300 bg-red-50"
                    : "border-gray-200 bg-white"
                }`}
              >
                <div className="flex items-center gap-6">
                  <AlertTriangle
                    className={`w-16 h-16 ${
                      unhandledTempIssues > 0 ? "text-red-600" : "text-gray-400"
                    }`}
                  />
                  <div className="flex-1">
                    <div className="text-sm text-gray-600 mb-2">미해결 온도 이상</div>
                    <div
                      className={`text-5xl font-bold ${
                        unhandledTempIssues > 0 ? "text-red-700" : "text-gray-400"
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

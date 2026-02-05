import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Thermometer, AlertTriangle, TrendingUp, TrendingDown, AlertCircle, ArrowLeft, CheckCircle,} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,} from "recharts";
import { fetchLatestTemperature, fetchTemperatureTrend, fetchTemperatureEvents, RangeType,} from "@/api/temperature";
import { fetchLatestPolicy } from "@/api/admin";
import { Skeleton } from "@/components/common/ui/skeleton";

// Helper function to format date/time
const formatTime = (dateString: string, range: RangeType) => {
  const date = new Date(dateString);
  if (range === "24h") {
    return date.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
  }
  return date.toLocaleDateString("ko-KR", { month: "short", day: "numeric" });
};

const getAlertLevel = (event: {
  event_type: string;
  max_temperature?: number | null;
  min_temperature?: number | null;
}) => {
  if (event.event_type === "TEMP_HIGH") {
    const t = event.max_temperature ?? null;
    return t !== null && t >= 9.0 ? "danger" : "warning";
  }
  if (event.event_type === "TEMP_LOW") {
    const t = event.min_temperature ?? null;
    return t !== null && t <= 1.0 ? "danger" : "warning";
  }
  // fallback
  const t = event.max_temperature ?? event.min_temperature ?? null;
  return t !== null && t >= 9.0 ? "danger" : "warning";
};

export function TemperatureDashboardScreen() {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState<RangeType>("24h");

  const latestQuery = useQuery({
    queryKey: ["temperature", "latest"],
    queryFn: fetchLatestTemperature,
  });

  const trendQuery = useQuery({
    queryKey: ["temperature", "trend", timeRange],
    queryFn: () => fetchTemperatureTrend(timeRange),
  });

  const eventsQuery = useQuery({
    queryKey: ["temperature", "events", timeRange],
    queryFn: () => fetchTemperatureEvents(timeRange),
  });

  const policyQuery = useQuery({
    queryKey: ["admin", "policies", "latest"],
    queryFn: fetchLatestPolicy,
    staleTime: 60_000,
  });

  const latestTemp = latestQuery.data ?? null;
  const trendData = trendQuery.data ?? null;
  const eventsData = eventsQuery.data ?? null;

  const loading = {
    latest: latestQuery.isLoading,
    trend: trendQuery.isLoading,
    events: eventsQuery.isLoading,
  };

  const error =
    latestQuery.isError || trendQuery.isError || eventsQuery.isError
      ? "데이터를 불러오는 데 실패했습니다."
      : null;

  // Derived data for rendering
  const tempStatus = latestTemp?.is_abnormal ? "danger" : "normal";

  const chartData =
    trendData?.points.map((p) => ({
      time: formatTime(p.bucket_start, timeRange),
      temperature: parseFloat(p.avg_temperature.toFixed(1)),
      min_temperature: p.min_temperature,
      max_temperature: p.max_temperature,
    })) || [];

  const policy = policyQuery.data ?? null;
  const policyActive = policy?.isActive === true;
  const policyMin = Number.isFinite(Number(policy?.tempMin)) ? Number(policy!.tempMin) : 2;
  const policyMax = Number.isFinite(Number(policy?.tempMax)) ? Number(policy!.tempMax) : 8;

  const { yDomain, yTicks } = useMemo(() => {
    const temps = chartData.map((d) => Number(d.temperature)).filter((v) => Number.isFinite(v));
    const refs = [policyMin, policyMax].filter((v) => Number.isFinite(v));

    const all = [...temps, ...refs];
    if (all.length === 0) {
      return { yDomain: [0, 10] as [number, number], yTicks: undefined as number[] | undefined };
    }

    const minV = Math.min(...all);
    const maxV = Math.max(...all);

    const pad = 1;
    let yMin = Math.floor(minV - pad);
    let yMax = Math.ceil(maxV + pad);

    if (yMax <= yMin) yMax = yMin + 1;

    const ticks: number[] = [];
    for (let v = yMin; v <= yMax; v += 1) ticks.push(v);

    return { yDomain: [yMin, yMax] as [number, number], yTicks: ticks };
  }, [chartData, policyMin, policyMax]);

  const temperatures = chartData.map((d) => d.temperature);
  const maxTemp = temperatures.length > 0 ? Math.max(...temperatures) : null;
  const minTemp = temperatures.length > 0 ? Math.min(...temperatures) : null;

  const totalEvents = eventsData?.total ?? 0;
  const pendingAlerts = eventsData?.unresolved_count ?? 0;

  const getStatusColor = (status: "normal" | "danger") => {
    return status === "normal" ? "text-green-600" : "text-red-600";
  };

  const getStatusBg = (status: "normal" | "danger") => {
    return status === "normal"
      ? "bg-green-50 border-green-300"
      : "bg-red-50 border-red-300";
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-red-500">
        <AlertTriangle className="w-12 h-12 mb-4" />
        <p className="text-xl font-bold">{error}</p>
        <p>잠시 후 다시 시도해 주세요.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] bg-white">
      
      {/* Header */}
      <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-100 hover:border-gray-400 transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-700" />
          </button>
          <div className="p-2 bg-blue-100 rounded-lg">
            <Thermometer className="w-8 h-8 text-blue-600" />
          </div>
          <div>
            <h2 className="font-bold text-xl mb-1">온도 대시보드</h2>
            <p className="text-sm text-gray-600">냉장고 온도 모니터링 및 이력 관리</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-6 bg-white rounded-lg p-6">
        {/* Current Temp and Stats */}
        <div className="flex items-center gap-6">
          <div className={`border-2 rounded-lg p-4 flex-1 ${getStatusBg(tempStatus)}`}>
            {loading.latest ? (
              <Skeleton className="h-28" />
            ) : (
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-600 mb-1">현재 온도</div>
                  <div className={`text-4xl font-bold ${getStatusColor(tempStatus)}`}>
                    {latestTemp?.temperature.toFixed(1)}°C
                  </div>
                  <div className="mt-2 inline-flex items-center gap-2 px-2 py-1 bg-white border border-gray-300 rounded-full">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        tempStatus === "normal" ? "bg-green-500" : "bg-red-500"
                      }`}
                    />
                    <span className="text-xs font-semibold">
                      {tempStatus === "normal" ? "정상" : "위험"}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600 mb-1">
                    {policyActive ? "현재 임계치" : "권장 범위"}
                  </div>

                  <div className="text-xl font-bold text-gray-700">
                    {policyMin}~{policyMax}°C
                  </div>

                  <div className="text-xs text-gray-500 mt-2">
                    마지막 업데이트:{" "}
                    {latestTemp
                      ? new Date(latestTemp.recorded_at).toLocaleTimeString("ko-KR")
                      : "-"}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 flex-1">
            {loading.trend ? (
              <Skeleton className="h-full" />
            ) : (
              <div className="bg-white border-2 border-gray-200 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="w-4 h-4 text-red-500" />
                  <span className="text-xs text-gray-600">최고 온도</span>
                </div>
                <div className="text-xl font-bold text-gray-800">
                  {maxTemp?.toFixed(1) ?? "-"}°C
                </div>
              </div>
            )}

            {loading.trend ? (
              <Skeleton className="h-full" />
            ) : (
              <div className="bg-white border-2 border-gray-200 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingDown className="w-4 h-4 text-blue-500" />
                  <span className="text-xs text-gray-600">최저 온도</span>
                </div>
                <div className="text-xl font-bold text-gray-800">
                  {minTemp?.toFixed(1) ?? "-"}°C
                </div>
              </div>
            )}

            {loading.events ? (
              <Skeleton className="h-full" />
            ) : (
              <div className="bg-white border-2 border-gray-200 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle className="w-4 h-4 text-orange-500" />
                  <span className="text-xs text-gray-600">총 이벤트 횟수</span>
                </div>
                <div className="text-xl font-bold text-gray-800">{totalEvents}회</div>
              </div>
            )}

            {loading.events ? (
              <Skeleton className="h-full" />
            ) : (
              <div className="bg-white border-2 border-gray-200 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <span className="text-xs text-gray-600">미해결 이벤트</span>
                </div>
                <div className="text-xl font-bold text-red-600">{pendingAlerts}건</div>
              </div>
            )}
          </div>
        </div>

        {/* Temperature Trend Chart */}
        <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">온도 추이</h3>
            <div className="flex bg-gray-100 rounded-lg overflow-hidden">
              <button
                onClick={() => setTimeRange("24h")}
                className={`px-4 py-2 font-semibold text-sm ${
                  timeRange === "24h"
                    ? "bg-blue-600 text-white"
                    : "text-gray-600 hover:bg-gray-200"
                }`}
              >
                24시간
              </button>
              <button
                onClick={() => setTimeRange("7d")}
                className={`px-4 py-2 font-semibold text-sm ${
                  timeRange === "7d"
                    ? "bg-blue-600 text-white"
                    : "text-gray-600 hover:bg-gray-200"
                }`}
              >
                7일
              </button>
            </div>
          </div>

          <div className="h-80 min-h-[320px]">
            {loading.trend ? (
              <Skeleton className="h-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="time" tick={{ fontSize: 12 }} stroke="#6b7280" />

                  <YAxis
                    domain={yDomain}
                    ticks={yTicks}
                    tick={{ fontSize: 12 }}
                    stroke="#6b7280"
                    label={{ value: "온도 (°C)", angle: -90, position: "insideLeft" }}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "2px solid #e5e7eb",
                      borderRadius: "8px",
                    }}
                  />

                  <ReferenceLine y={policyMin} stroke="#10b981" strokeDasharray="3 3" />
                  <ReferenceLine y={policyMax} stroke="#ef4444" strokeDasharray="3 3" />

                  <Line
                    type="monotone"
                    dataKey="temperature"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={{ r: 0 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Temperature Alert Events List */}
        <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">온도 이상 이벤트 리스트</h3>
            {!loading.events && pendingAlerts > 0 && (
              <div className="flex items-center gap-2 px-3 py-1 bg-red-50 border border-red-300 rounded-lg">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <span className="text-sm font-semibold text-red-600">
                  미해결 {pendingAlerts}건
                </span>
              </div>
            )}
          </div>

          {loading.events ? (
            <Skeleton className="h-48" />
          ) : eventsData && eventsData.events.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              최근 온도 이상 이벤트가 없습니다
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {eventsData?.events.map((event) => {
                const isHandled = event.last_action?.status === "CONFIRMED";

                const level = getAlertLevel(event);
                const isDanger = level === "danger";

                const isEventEnded = event.status === "RESOLVED";

                return (
                  <div
                    key={event.event_id}
                    className={`border-2 rounded-lg p-4 flex flex-col justify-between ${
                      isDanger ? "border-red-300 bg-red-50" : "border-yellow-300 bg-yellow-50"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-3 flex-wrap">
                        <AlertTriangle className={isDanger ? "text-red-600" : "text-yellow-600"} />
                        <span className="font-bold">온도 이상 감지</span>

                        <span
                          className={`px-2 py-1 text-xs font-bold rounded ${
                            isDanger ? "bg-red-600 text-white" : "bg-yellow-600 text-white"
                          }`}
                        >
                          {isDanger ? "위험" : "주의"}
                        </span>

                        <span
                          className={`px-2 py-1 text-xs font-bold rounded ${
                            isEventEnded ? "bg-green-700 text-white" : "bg-slate-700 text-white"
                          }`}
                        >
                          {isEventEnded ? "이상 종료(복귀)" : "이상 진행중"}
                        </span>

                        <span
                          className={`px-2 py-1 text-xs font-bold rounded ${
                            isHandled ? "bg-green-600 text-white" : "bg-gray-600 text-white"
                          }`}
                        >
                          {isHandled ? "조치 완료" : "미조치"}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                        <div>
                          <div className="text-gray-600">발생 시각</div>
                          <div className="font-semibold mt-1">
                            {new Date(event.started_at).toLocaleString("ko-KR")}
                          </div>
                        </div>
                        <div>
                          <div className="text-gray-600">최고 온도</div>
                          <div className="font-semibold text-red-600 mt-1">
                            {event.max_temperature?.toFixed(1) ?? "-"}°C
                          </div>
                        </div>
                        <div>
                          <div className="text-gray-600">최저 온도</div>
                          <div className="font-semibold text-blue-600 mt-1">
                            {event.min_temperature?.toFixed(1) ?? "-"}°C
                          </div>
                        </div>
                        <div>
                          <div className="text-gray-600">지속 시간</div>
                          <div className="font-semibold mt-1">
                            {Math.round(event.duration_seconds / 60)}분
                          </div>
                        </div>
                      </div>

                      {isHandled && event.last_action?.user_name && (
                        <div className="mt-3 p-3 bg-white border border-gray-300 rounded">
                          <div className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                            <div className="text-sm">
                              <p className="font-semibold text-green-800">
                                조치 완료 - {event.last_action.user_name}
                              </p>
                              {event.last_action.action_note && (
                                <p className="text-gray-700 mt-1 whitespace-pre-wrap">
                                  {event.last_action.action_note}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {!isHandled && (
                      <button
                        onClick={() => navigate(`/temperature/events/${event.event_id}`)}
                        className={`w-full mt-4 px-4 py-2 rounded-lg font-semibold text-white hover:opacity-90 whitespace-nowrap ${
                          isDanger ? "bg-red-600 hover:bg-red-700" : "bg-yellow-600 hover:bg-yellow-700"
                        }`}
                      >
                        조치하기
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

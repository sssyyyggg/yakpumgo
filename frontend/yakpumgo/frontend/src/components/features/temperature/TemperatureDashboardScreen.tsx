import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Thermometer, AlertTriangle, TrendingUp, TrendingDown, AlertCircle, ArrowLeft, CheckCircle,} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,} from "recharts";
import { fetchLatestTemperature, fetchTemperatureTrend, fetchTemperatureEvents, RangeType,} from "@/api/temperature";
import { fetchLatestPolicy } from "@/api/admin";
import { formatDateToYyyyMmDd } from "@/components/common/ui/utils";
import { Skeleton } from "@/components/common/ui/skeleton";

// Helper function to format date/time
const formatTime = (dateString: string, range: RangeType) => {
  const date = new Date(dateString);
  if (range === "24h") {
    return date.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
  }
  return formatDateToYyyyMmDd(date);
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
  const [actionModal, setActionModal] = useState<{
    eventId: number;
    userName: string | null;
    note: string | null;
    startedAt: string;
    maxTemp: number | null;
    minTemp: number | null;
    durationSeconds: number | null;
  } | null>(null);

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
    return status === "normal" ? "mac-text-green" : "mac-text-red";
  };

  const getStatusBg = (status: "normal" | "danger") => {
    return status === "normal"
      ? "mac-tint-green mac-border-green"
      : "mac-tint-red mac-border-red";
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full mac-text-red">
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
            className="p-2 bg-white border-2 border-gray-300 rounded-lg   transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-700" />
          </button>
          <div className="p-2 mac-tint-blue rounded-lg">
            <Thermometer className="w-8 h-8 mac-text-blue" />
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
                        tempStatus === "normal" ? "mac-solid-green" : "mac-solid-red"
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
                  <TrendingUp className="w-4 h-4 mac-text-red" />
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
                  <TrendingDown className="w-4 h-4 mac-text-blue" />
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
                  <AlertTriangle className="w-4 h-4 mac-text-yellow" />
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
                  <AlertCircle className="w-4 h-4 mac-text-red" />
                  <span className="text-xs text-gray-600">미해결 이벤트</span>
                </div>
                <div className="text-xl font-bold mac-text-red">{pendingAlerts}건</div>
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
                    ? "mac-solid-blue text-white"
                    : "text-gray-600 "
                }`}
              >
                24시간
              </button>
              <button
                onClick={() => setTimeRange("7d")}
                className={`px-4 py-2 font-semibold text-sm ${
                  timeRange === "7d"
                    ? "mac-solid-blue text-white"
                    : "text-gray-600 "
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
              <div className="flex items-center gap-2 px-3 py-1 mac-tint-red border mac-border-red rounded-lg">
                <AlertCircle className="w-4 h-4 mac-text-red" />
                <span className="text-sm font-semibold mac-text-red">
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
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
              {eventsData?.events.map((event) => {
                const isHandled = event.last_action?.status === "CONFIRMED";

                const level = getAlertLevel(event);
                const isDanger = level === "danger";

                const isEventEnded = event.status === "RESOLVED";
                const headerTint = isHandled
                  ? "mac-tint-green"
                  : isDanger
                    ? "mac-tint-red"
                    : "mac-tint-yellow";
                const headerIcon = isHandled
                  ? "mac-text-green"
                  : isDanger
                    ? "mac-text-red"
                    : "mac-text-yellow";

                return (
                  <div
                    key={event.event_id}
                    className={`mac-card border-2 ${
                      isDanger ? "mac-border-red" : "mac-border-yellow"
                    } overflow-hidden flex flex-col h-full`}
                  >
                    <div className={`px-4 py-3 ${headerTint}`}>
                      <div className="flex items-center gap-2 flex-wrap">
                        <AlertTriangle className={headerIcon} />
                        <span className="font-bold">온도 이상 감지</span>

                        <span
                          className={`px-2 py-1 text-xs font-bold rounded ${
                            isEventEnded ? "bg-black text-white" : "bg-slate-700 text-white"
                          }`}
                        >
                          {isEventEnded ? "이상 종료(복귀)" : "이상 진행중"}
                        </span>

                        <span
                          className={`px-2 py-1 text-xs font-bold rounded ${
                            isHandled ? "mac-solid-green text-white" : "mac-solid-red text-white"
                          }`}
                        >
                          {isHandled ? "조치 완료" : "미조치"}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col flex-1 bg-white">
                      <div className="p-4">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                          <div>
                            <div className="text-gray-600">발생 시각</div>
                            <div className="font-semibold mt-1">
                              {formatDateToYyyyMmDd(event.started_at)}
                            </div>
                          </div>
                        <div className="text-right">
                          <div className="text-gray-600">최고 온도</div>
                          <div className="font-semibold mac-text-red mt-1">
                            {event.max_temperature?.toFixed(1) ?? "-"}°C
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-gray-600">최저 온도</div>
                          <div className="font-semibold mac-text-blue mt-1">
                            {event.min_temperature?.toFixed(1) ?? "-"}°C
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-gray-600">지속 시간</div>
                          <div className="font-semibold mt-1">
                            {Math.round(event.duration_seconds / 60)}분
                          </div>
                        </div>
                      </div>

                      {isHandled && event.last_action?.user_name && (
                        <div className="mt-3 text-sm text-gray-700">
                          <span className="inline-flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 mac-text-green" />
                            <span className="font-semibold mac-text-green">
                              조치 완료 - {event.last_action.user_name}
                            </span>
                          </span>
                        </div>
                      )}
                      </div>

                      <div className="px-4 pb-4 mt-auto">
                        {isHandled ? (
                          <button
                            onClick={() =>
                              setActionModal({
                                eventId: event.event_id,
                                userName: event.last_action?.user_name ?? null,
                                note: event.last_action?.action_note ?? null,
                                startedAt: event.started_at,
                                maxTemp: event.max_temperature ?? null,
                                minTemp: event.min_temperature ?? null,
                                durationSeconds: event.duration_seconds ?? null,
                              })
                            }
                            className="w-full px-4 py-2 rounded-lg font-semibold whitespace-nowrap bg-white border-2 mac-border-green mac-text-green"
                          >
                            조치완료
                          </button>
                        ) : (
                          <button
                            onClick={() => navigate(`/temperature/events/${event.event_id}`)}
                            className={`w-full px-4 py-2 rounded-lg font-semibold text-white whitespace-nowrap ${
                              isDanger ? "mac-solid-red" : "mac-solid-yellow"
                            }`}
                          >
                            조치하기
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {actionModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
          onClick={() => setActionModal(null)}
        >
          <div
            className="mac-card bg-white border-2 border-gray-200 rounded-2xl max-w-[560px] w-[92vw] p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h4 className="text-lg font-bold">조치 내역</h4>
                <p className="text-sm text-gray-600 mt-1">
                  온도 이상 이벤트 #{actionModal.eventId}
                </p>
              </div>
              <button
                onClick={() => setActionModal(null)}
                className="px-3 py-1.5 rounded-lg border border-gray-300 text-sm font-semibold"
              >
                닫기
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">조치 담당</span>
                <span className="font-semibold">{actionModal.userName ?? "-"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">발생 시각</span>
                <span className="font-semibold">
                  {formatDateToYyyyMmDd(actionModal.startedAt)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">최고 온도</span>
                <span className="font-semibold mac-text-red">
                  {actionModal.maxTemp?.toFixed(1) ?? "-"}°C
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">최저 온도</span>
                <span className="font-semibold mac-text-blue">
                  {actionModal.minTemp?.toFixed(1) ?? "-"}°C
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">지속 시간</span>
                <span className="font-semibold">
                  {actionModal.durationSeconds !== null
                    ? `${Math.round(actionModal.durationSeconds / 60)}분`
                    : "-"}
                </span>
              </div>
            </div>

            <div className="mt-5">
              <div className="text-sm text-gray-600 mb-2">조치 내용</div>
              <div className="border border-gray-200 rounded-lg p-3 text-sm text-gray-800 whitespace-pre-wrap bg-gray-50">
                {actionModal.note || "등록된 조치 내용이 없습니다."}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

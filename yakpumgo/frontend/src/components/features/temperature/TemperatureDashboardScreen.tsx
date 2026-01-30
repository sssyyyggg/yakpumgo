import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Thermometer,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Clock,
  DoorOpen,
  X,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import {
  fetchLatestTemperature,
  fetchTemperatureTrend,
  fetchTemperatureEvents,
  RangeType,
  TemperatureLatest,
  TemperatureTrend,
  TemperatureEvents,
} from '@/api/temperature';
import { Skeleton } from '@/components/common/ui/skeleton';

const formatTime = (dateString: string, range: RangeType) => {
  const date = new Date(dateString);
  if (range === '24h') {
    return date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
};

export function TemperatureDashboardScreen() {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState<RangeType>('24h');
  const requestIdRef = useRef(0);
  const isMountedRef = useRef(true);

  const [latestTemp, setLatestTemp] = useState<TemperatureLatest | null>(null);
  const [trendData, setTrendData] = useState<TemperatureTrend | null>(null);
  const [eventsData, setEventsData] = useState<TemperatureEvents | null>(null);

  const [loading, setLoading] = useState({ latest: true, trend: true, events: true });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async (range: RangeType) => {
      const requestId = ++requestIdRef.current;
      setLoading({ latest: true, trend: true, events: true });
      setError(null);
      try {
        const [latest, trend, events] = await Promise.all([
          fetchLatestTemperature(),
          fetchTemperatureTrend(range),
          fetchTemperatureEvents(range),
        ]);
        if (!isMountedRef.current || requestId !== requestIdRef.current) return;
        setLatestTemp(latest);
        setTrendData(trend);
        setEventsData(events);
      } catch (err) {
        if (!isMountedRef.current || requestId !== requestIdRef.current) return;
        setError('?곗씠?곕? 遺덈윭?ㅻ뒗 ???ㅽ뙣?덉뒿?덈떎.');
        console.error(err);
      } finally {
        if (!isMountedRef.current || requestId !== requestIdRef.current) return;
        setLoading({ latest: false, trend: false, events: false });
      }
    };

    fetchDashboardData(timeRange);
  }, [timeRange]);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const tempStatus = latestTemp?.is_abnormal ? 'danger' : 'normal';

  const chartData =
    trendData?.points.map((p) => ({
      time: formatTime(p.bucket_start, timeRange),
      temperature: parseFloat(p.avg_temperature.toFixed(1)),
      min_temperature: p.min_temperature,
      max_temperature: p.max_temperature,
    })) || [];

  const temperatures = chartData.map((d) => d.temperature);
  const maxTemp = temperatures.length > 0 ? Math.max(...temperatures) : null;
  const minTemp = temperatures.length > 0 ? Math.min(...temperatures) : null;

  const totalEvents = eventsData?.total ?? 0;
  const pendingAlerts = eventsData?.unresolved_count ?? 0;

  const getStatusColor = (status: 'normal' | 'danger') => {
    return status === 'normal' ? 'text-green-600' : 'text-red-600';
  };

  const getStatusBg = (status: 'normal' | 'danger') => {
    return status === 'normal' ? 'bg-green-50 border-green-300' : 'bg-red-50 border-red-300';
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-red-500">
        <AlertTriangle className="w-12 h-12 mb-4" />
        <p className="text-xl font-bold">{error}</p>
        <p>?좎떆 ???ㅼ떆 ?쒕룄??二쇱꽭??</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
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
            <h2 className="font-bold text-xl mb-1">?⑤룄 ??쒕낫??</h2>
            <p className="text-sm text-gray-600">?됱옣怨??⑤룄 紐⑤땲?곕쭅 諛??대젰 愿由?</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-6">
        <div className="flex items-center gap-6">
          <div className={`border-2 rounded-lg p-4 flex-1 ${getStatusBg(tempStatus)}`}>
            {loading.latest ? (
              <Skeleton className="h-28" />
            ) : (
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-600 mb-1">?꾩옱 ?⑤룄</div>
                  <div className={`text-4xl font-bold ${getStatusColor(tempStatus)}`}>
                    {latestTemp?.temperature.toFixed(1)}째C
                  </div>
                  <div className="mt-2 inline-flex items-center gap-2 px-2 py-1 bg-white border border-gray-300 rounded-full">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        tempStatus === 'normal' ? 'bg-green-500' : 'bg-red-500'
                      }`}
                    />
                    <span className="text-xs font-semibold">
                      {tempStatus === 'normal' ? '?뺤긽' : '?꾪뿕'}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600 mb-1">沅뚯옣 踰붿쐞</div>
                  <div className="text-xl font-bold text-gray-700">2~8째C</div>
                  <div className="text-xs text-gray-500 mt-2">
                    留덉?留??낅뜲?댄듃:{' '}
                    {latestTemp
                      ? new Date(latestTemp.recorded_at).toLocaleTimeString('ko-KR')
                      : '-'}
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
                  <span className="text-xs text-gray-600">理쒓퀬 ?⑤룄</span>
                </div>
                <div className="text-xl font-bold text-gray-800">{maxTemp?.toFixed(1) ?? '-'}째C</div>
              </div>
            )}
            {loading.trend ? (
              <Skeleton className="h-full" />
            ) : (
              <div className="bg-white border-2 border-gray-200 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingDown className="w-4 h-4 text-blue-500" />
                  <span className="text-xs text-gray-600">理쒖? ?⑤룄</span>
                </div>
                <div className="text-xl font-bold text-gray-800">{minTemp?.toFixed(1) ?? '-'}째C</div>
              </div>
            )}
            {loading.events ? (
              <Skeleton className="h-full" />
            ) : (
              <div className="bg-white border-2 border-gray-200 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle className="w-4 h-4 text-orange-500" />
                  <span className="text-xs text-gray-600">珥??대깽???잛닔</span>
                </div>
                <div className="text-xl font-bold text-gray-800">{totalEvents}건</div>
              </div>
            )}
            {loading.events ? (
              <Skeleton className="h-full" />
            ) : (
              <div className="bg-white border-2 border-gray-200 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <span className="text-xs text-gray-600">誘몄“移??대깽??</span>
                </div>
                <div className="text-xl font-bold text-red-600">{pendingAlerts}건</div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">?⑤룄 異붿씠</h3>
            <div className="flex bg-gray-100 rounded-lg overflow-hidden">
              <button
                onClick={() => setTimeRange('24h')}
                className={`px-4 py-2 font-semibold text-sm ${
                  timeRange === '24h' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-200'
                }`}
              >
                24?쒓컙
              </button>
              <button
                onClick={() => setTimeRange('7d')}
                className={`px-4 py-2 font-semibold text-sm ${
                  timeRange === '7d' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-200'
                }`}
              >
                7??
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
                    domain={[0, 10]}
                    tick={{ fontSize: 12 }}
                    stroke="#6b7280"
                    label={{ value: '?⑤룄 (째C)', angle: -90, position: 'insideLeft' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                    }}
                  />
                  <ReferenceLine y={2} stroke="#10b981" strokeDasharray="3 3" />
                  <ReferenceLine y={8} stroke="#ef4444" strokeDasharray="3 3" />
                  <Line type="monotone" dataKey="temperature" stroke="#3b82f6" strokeWidth={2} dot={{ r: 0 }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">?⑤룄 ?댁긽 ?대깽??由ъ뒪??</h3>
            {!loading.events && pendingAlerts > 0 && (
              <div className="flex items-center gap-2 px-3 py-1 bg-red-50 border border-red-300 rounded-lg">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <span className="text-sm font-semibold text-red-600">誘몄“移?{pendingAlerts}건</span>
              </div>
            )}
          </div>
          {loading.events ? (
            <Skeleton className="h-48" />
          ) : eventsData && eventsData.events.length === 0 ? (
            <div className="text-center py-8 text-gray-500">理쒓렐 ?⑤룄 ?댁긽 ?대깽?멸? ?놁뒿?덈떎</div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {eventsData?.events.map((event) => {
                const isDanger = event.max_temperature && event.max_temperature > 9.0;
                return (
                  <div
                    key={event.event_id}
                    className={`border-2 rounded-lg p-4 flex flex-col justify-between ${
                      isDanger ? 'border-red-300 bg-red-50' : 'border-yellow-300 bg-yellow-50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-3 flex-wrap">
                        <AlertTriangle className={isDanger ? 'text-red-600' : 'text-yellow-600'} />
                        <span className="font-bold">?⑤룄 ?댁긽 媛먯?</span>
                        <span
                          className={`px-2 py-1 text-xs font-bold rounded ${
                            isDanger ? 'bg-red-600 text-white' : 'bg-yellow-600 text-white'
                          }`}
                        >
                          {isDanger ? '?꾪뿕' : '二쇱쓽'}
                        </span>
                        <span
                          className={`px-2 py-1 text-xs font-bold rounded ${
                            event.status === 'RESOLVED' ? 'bg-green-600 text-white' : 'bg-gray-600 text-white'
                          }`}
                        >
                          {event.status === 'RESOLVED' ? '議곗튂 ?꾨즺' : '誘몄“移?'}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                        <div>
                          <div className="text-gray-600">諛쒖깮 ?쒓컖</div>
                          <div className="font-semibold mt-1">
                            {new Date(event.started_at).toLocaleString('ko-KR')}
                          </div>
                        </div>
                        <div>
                          <div className="text-gray-600">理쒓퀬 ?⑤룄</div>
                          <div className="font-semibold text-red-600 mt-1">
                            {event.max_temperature?.toFixed(1) ?? '-'}째C
                          </div>
                        </div>
                        <div>
                          <div className="text-gray-600">理쒖? ?⑤룄</div>
                          <div className="font-semibold text-blue-600 mt-1">
                            {event.min_temperature?.toFixed(1) ?? '-'}째C
                          </div>
                        </div>
                        <div>
                          <div className="text-gray-600">吏???쒓컙</div>
                          <div className="font-semibold mt-1">
                            {Math.round(event.duration_seconds / 60)}遺?
                          </div>
                        </div>
                      </div>
                      {event.status === 'RESOLVED' && event.last_action?.user_name && (
                        <div className="mt-3 p-3 bg-white border border-gray-300 rounded">
                          <div className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                            <div className="text-sm">
                              <p className="font-semibold text-green-800">
                                議곗튂 ?꾨즺 - {event.last_action.user_name}
                              </p>
                              <p className="text-gray-700 mt-1">{event.last_action.action_note}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    {event.status === 'UNRESOLVED' && (
                      <button
                        onClick={() => navigate(`/temperature-alert-detail/${event.event_id}`)}
                        className={`w-full mt-4 px-4 py-2 rounded-lg font-semibold text-white hover:opacity-90 whitespace-nowrap ${
                          isDanger ? 'bg-red-600 hover:bg-red-700' : 'bg-yellow-600 hover:bg-yellow-700'
                        }`}
                      >
                        議곗튂?섍린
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

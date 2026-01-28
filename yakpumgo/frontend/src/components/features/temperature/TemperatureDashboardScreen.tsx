import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Thermometer, AlertTriangle, TrendingUp, TrendingDown, Clock, DoorOpen, X, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

type TimeRange = '24h' | '7d';

interface TemperatureEvent {
  id: string;
  type: 'deviation' | 'door';
  timestamp: string;
  temperature?: number;
  duration?: number;
  status?: 'warning' | 'danger';
  details?: string;
}

interface TemperatureAlertEvent {
  id: string;
  startTime: string;
  endTime?: string;
  maxTemp: number;
  minTemp: number;
  level: 'warning' | 'danger';
  duration: string;
  actionStatus: 'pending' | 'completed';
  actionBy?: string;
  actionDetails?: string;
}

export function TemperatureDashboardScreen() {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState<TimeRange>('24h');
  const [selectedEvent, setSelectedEvent] = useState<TemperatureEvent | null>(null);
  const [showDoorLog, setShowDoorLog] = useState(false);

  // 현재 온도 상태
  const currentTemp = 4.2;
  const tempStatus: 'normal' | 'warning' | 'danger' = 'normal';

  // 24시간 데이터
  const data24h = Array.from({ length: 24 }, (_, i) => {
    const hour = new Date();
    hour.setHours(hour.getHours() - (23 - i));
    const temp = 4 + Math.random() * 2;
    return {
      time: hour.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
      temperature: parseFloat(temp.toFixed(1)),
      hour: hour.getHours(),
    };
  });

  // 7일 데이터
  const data7d = Array.from({ length: 7 }, (_, i) => {
    const day = new Date();
    day.setDate(day.getDate() - (6 - i));
    const temp = 4 + Math.random() * 2;
    return {
      time: day.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' }),
      temperature: parseFloat(temp.toFixed(1)),
    };
  });

  const chartData = timeRange === '24h' ? data24h : data7d;

  // 통계 계산
  const temperatures = chartData.map(d => d.temperature);
  const maxTemp = Math.max(...temperatures);
  const minTemp = Math.min(...temperatures);
  const avgTemp = temperatures.reduce((sum, t) => sum + t, 0) / temperatures.length;

  // 이탈 이벤트 데이터
  const deviationEvents: TemperatureEvent[] = [
    {
      id: '1',
      type: 'deviation',
      timestamp: '2025-01-25 14:30',
      temperature: 8.5,
      duration: 15,
      status: 'warning',
      details: '문 열림으로 인한 온도 상승',
    },
    {
      id: '2',
      type: 'deviation',
      timestamp: '2025-01-25 09:15',
      temperature: 9.2,
      duration: 8,
      status: 'danger',
      details: '냉각 시스템 일시 오류',
    },
    {
      id: '3',
      type: 'deviation',
      timestamp: '2025-01-24 18:45',
      temperature: 8.1,
      duration: 12,
      status: 'warning',
      details: '입고 작업 중 문 열림',
    },
  ];

  // 온도 이상 알림 이벤트 (조치 상태 포함)
  const alertEvents: TemperatureAlertEvent[] = [
    {
      id: 'alert-001',
      startTime: '2025-01-25 14:30:00',
      endTime: '2025-01-25 14:45:00',
      maxTemp: 8.5,
      minTemp: 6.2,
      level: 'warning',
      duration: '15분',
      actionStatus: 'completed',
      actionBy: '박간호사',
      actionDetails: '문 닫음, 온도 복구 확인',
    },
    {
      id: 'alert-002',
      startTime: '2025-01-25 09:15:00',
      endTime: '2025-01-25 09:23:00',
      maxTemp: 9.2,
      minTemp: 7.8,
      level: 'danger',
      duration: '8분',
      actionStatus: 'pending',
    },
    {
      id: 'alert-003',
      startTime: '2025-01-24 18:45:00',
      endTime: '2025-01-24 18:57:00',
      maxTemp: 8.1,
      minTemp: 6.5,
      level: 'warning',
      duration: '12분',
      actionStatus: 'completed',
      actionBy: '김약사',
      actionDetails: '입고 작업 완료, 정상 복구',
    },
    {
      id: 'alert-004',
      startTime: '2025-01-24 12:20:00',
      endTime: '2025-01-24 12:32:00',
      maxTemp: 9.5,
      minTemp: 8.0,
      level: 'danger',
      duration: '12분',
      actionStatus: 'pending',
    },
  ];

  const totalDeviationTime = deviationEvents.reduce((sum, e) => sum + (e.duration || 0), 0);
  const deviationCount = deviationEvents.length;
  const pendingAlerts = alertEvents.filter(e => e.actionStatus === 'pending').length;

  // 문 열림 로그 데이터
  const doorLogs = [
    {
      id: 'door-001',
      timestamp: '2025-01-25 14:30',
      duration: 3,
      details: '입고 작업으로 인한 문 열림',
    },
    {
      id: 'door-002',
      timestamp: '2025-01-25 09:15',
      duration: 5,
      details: '출고 작업으로 인한 문 열림',
    },
    {
      id: 'door-003',
      timestamp: '2025-01-24 18:45',
      duration: 2,
      details: '재고 확인',
    },
  ];

  const getStatusColor = (status: 'normal' | 'warning' | 'danger') => {
    switch (status) {
      case 'normal':
        return 'text-green-600';
      case 'warning':
        return 'text-yellow-600';
      case 'danger':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getStatusBg = (status: 'normal' | 'warning' | 'danger') => {
    switch (status) {
      case 'normal':
        return 'bg-green-50 border-green-300';
      case 'warning':
        return 'bg-yellow-50 border-yellow-300';
      case 'danger':
        return 'bg-red-50 border-red-300';
      default:
        return 'bg-gray-50 border-gray-300';
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      {/* 상단 헤더 */}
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

      <div className="flex-1 overflow-y-auto space-y-6">
        {/* 현재 온도 표시 */}
        <div className={`border-2 rounded-lg p-6 ${getStatusBg(tempStatus)}`}>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600 mb-2">현재 온도</div>
              <div className={`text-6xl font-bold ${getStatusColor(tempStatus)}`}>
                {currentTemp}°C
              </div>
              <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-white border border-gray-300 rounded-full">
                <div className={`w-2 h-2 rounded-full ${
                  tempStatus === 'normal' ? 'bg-green-500' :
                  tempStatus === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
                }`} />
                <span className="text-sm font-semibold">
                  {tempStatus === 'normal' ? '정상' :
                   tempStatus === 'warning' ? '주의' : '위험'}
                </span>
              </div>
            </div>

            <div className="text-right">
              <div className="text-sm text-gray-600 mb-1">권장 범위</div>
              <div className="text-2xl font-bold text-gray-700">2~8°C</div>
              <button
                onClick={() => setShowDoorLog(true)}
                className="mt-4 flex items-center gap-2 px-4 py-2 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-50 font-semibold"
              >
                <DoorOpen className="w-4 h-4" />
                문 열림 로그
              </button>
            </div>
          </div>
        </div>

        {/* 통계 카드 */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white border-2 border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-red-500" />
              <span className="text-sm text-gray-600">최고 온도</span>
            </div>
            <div className="text-2xl font-bold text-gray-800">{maxTemp.toFixed(1)}°C</div>
          </div>

          <div className="bg-white border-2 border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-5 h-5 text-blue-500" />
              <span className="text-sm text-gray-600">최저 온도</span>
            </div>
            <div className="text-2xl font-bold text-gray-800">{minTemp.toFixed(1)}°C</div>
          </div>

          <div className="bg-white border-2 border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-orange-500" />
              <span className="text-sm text-gray-600">이탈 횟수</span>
            </div>
            <div className="text-2xl font-bold text-gray-800">{deviationCount}회</div>
          </div>

          <div className="bg-white border-2 border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-5 h-5 text-purple-500" />
              <span className="text-sm text-gray-600">누적 이탈 시간</span>
            </div>
            <div className="text-2xl font-bold text-gray-800">{totalDeviationTime}분</div>
          </div>
        </div>

        {/* 온도 추이 그래프 */}
        <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">온도 추이</h3>
            <div className="flex bg-gray-100 rounded-lg overflow-hidden">
              <button
                onClick={() => setTimeRange('24h')}
                className={`px-4 py-2 font-semibold text-sm ${
                  timeRange === '24h'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:bg-gray-200'
                }`}
              >
                24시간
              </button>
              <button
                onClick={() => setTimeRange('7d')}
                className={`px-4 py-2 font-semibold text-sm ${
                  timeRange === '7d'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:bg-gray-200'
                }`}
              >
                7일
              </button>
            </div>
          </div>

          <div className="h-80 min-h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="time"
                  tick={{ fontSize: 12 }}
                  stroke="#6b7280"
                />
                <YAxis
                  domain={[0, 10]}
                  tick={{ fontSize: 12 }}
                  stroke="#6b7280"
                  label={{ value: '온도 (°C)', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '2px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                />
                {/* 권장 범위 표시 */}
                <ReferenceLine y={2} stroke="#10b981" strokeDasharray="3 3" label="최저" />
                <ReferenceLine y={8} stroke="#ef4444" strokeDasharray="3 3" label="최고" />
                <Line
                  type="monotone"
                  dataKey="temperature"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ fill: '#3b82f6', r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex items-center justify-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full" />
              <span className="text-gray-600">정상 범위 (2-8°C)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full" />
              <span className="text-gray-600">실제 온도</span>
            </div>
          </div>
        </div>

        {/* 온도 이상 이벤트 리스트 */}
        <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">온도 이상 이벤트 리스트</h3>
            {pendingAlerts > 0 && (
              <div className="flex items-center gap-2 px-3 py-1 bg-red-50 border border-red-300 rounded-lg">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <span className="text-sm font-semibold text-red-600">
                  미조치 {pendingAlerts}건
                </span>
              </div>
            )}
          </div>
          
          {alertEvents.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              최근 온도 이상 이벤트가 없습니다
            </div>
          ) : (
            <div className="space-y-3">
              {alertEvents.map(event => (
                <div
                  key={event.id}
                  className={`border-2 rounded-lg p-4 ${
                    event.level === 'danger'
                      ? 'border-red-300 bg-red-50'
                      : 'border-yellow-300 bg-yellow-50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-3">
                        <AlertTriangle className={`w-5 h-5 ${
                          event.level === 'danger' ? 'text-red-600' : 'text-yellow-600'
                        }`} />
                        <span className="font-bold">온도 이상 감지</span>
                        <span className={`px-2 py-1 text-xs font-bold rounded ${
                          event.level === 'danger'
                            ? 'bg-red-600 text-white'
                            : 'bg-yellow-600 text-white'
                        }`}>
                          {event.level === 'danger' ? '위험' : '주의'}
                        </span>
                        <span className={`px-2 py-1 text-xs font-bold rounded ${
                          event.actionStatus === 'completed'
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-600 text-white'
                        }`}>
                          {event.actionStatus === 'completed' ? '조치 완료' : '미조치'}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-4 gap-4 text-sm mb-2">
                        <div>
                          <Clock className="w-3 h-3 inline mr-1 text-gray-500" />
                          <span className="text-gray-600">발생 시각:</span>
                          <div className="font-semibold mt-1">{event.startTime}</div>
                        </div>
                        <div>
                          <TrendingUp className="w-3 h-3 inline mr-1 text-red-500" />
                          <span className="text-gray-600">최고 온도:</span>
                          <div className="font-semibold text-red-600 mt-1">{event.maxTemp.toFixed(1)}°C</div>
                        </div>
                        <div>
                          <TrendingDown className="w-3 h-3 inline mr-1 text-blue-500" />
                          <span className="text-gray-600">최저 온도:</span>
                          <div className="font-semibold text-blue-600 mt-1">{event.minTemp.toFixed(1)}°C</div>
                        </div>
                        <div>
                          <Clock className="w-3 h-3 inline mr-1 text-gray-500" />
                          <span className="text-gray-600">지속 시간:</span>
                          <div className="font-semibold mt-1">{event.duration}</div>
                        </div>
                      </div>

                      {event.actionStatus === 'completed' && event.actionBy && (
                        <div className="mt-3 p-3 bg-white border border-gray-300 rounded">
                          <div className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                            <div className="text-sm">
                              <p className="font-semibold text-green-800">
                                조치 완료 - {event.actionBy}
                              </p>
                              <p className="text-gray-700 mt-1">{event.actionDetails}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {event.actionStatus === 'pending' && (
                      <button
                        onClick={() => {
                          const alertData = {
                            id: event.id,
                            level: event.level,
                            currentTemp: event.maxTemp,
                            threshold: event.level === 'danger' ? 9.0 : 7.0,
                            startTime: event.startTime,
                            duration: event.duration,
                            location: '3병동 약품냉장고',
                          };
                          navigate('/temperature-alert', { state: { alert: alertData } });
                        }}
                        className={`ml-4 px-4 py-2 rounded-lg font-semibold text-white hover:opacity-90 whitespace-nowrap ${
                          event.level === 'danger'
                            ? 'bg-red-600 hover:bg-red-700'
                            : 'bg-yellow-600 hover:bg-yellow-700'
                        }`}
                      >
                        조치하기
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 온도 이탈 이벤트 (타임라인) */}
        <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-bold mb-4">온도 이탈 이벤트 (타임라인)</h3>
          {deviationEvents.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              최근 온도 이탈 이벤트가 없습니다
            </div>
          ) : (
            <div className="space-y-3">
              {deviationEvents.map(event => (
                <button
                  key={event.id}
                  onClick={() => setSelectedEvent(event)}
                  className={`w-full text-left border-2 rounded-lg p-4 hover:shadow-md transition-shadow ${
                    event.status === 'danger'
                      ? 'border-red-300 bg-red-50'
                      : 'border-yellow-300 bg-yellow-50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className={`w-5 h-5 ${
                          event.status === 'danger' ? 'text-red-600' : 'text-yellow-600'
                        }`} />
                        <span className="font-bold">온도 이탈 감지</span>
                        <span className={`px-2 py-1 text-xs font-bold rounded ${
                          event.status === 'danger'
                            ? 'bg-red-600 text-white'
                            : 'bg-yellow-600 text-white'
                        }`}>
                          {event.status === 'danger' ? '위험' : '주의'}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">발생 시간:</span>
                          <span className="font-semibold ml-2">{event.timestamp}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">최고 온도:</span>
                          <span className="font-semibold ml-2 text-red-600">{event.temperature}°C</span>
                        </div>
                        <div>
                          <span className="text-gray-600">지속 시간:</span>
                          <span className="font-semibold ml-2">{event.duration}분</span>
                        </div>
                      </div>
                      {event.details && (
                        <div className="mt-2 text-sm text-gray-600">
                          {event.details}
                        </div>
                      )}
                    </div>
                    <div className="ml-4 text-sm text-gray-500">
                      상세 &gt;
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 이벤트 상세 타임라인 모달 */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b-2 border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    selectedEvent.status === 'danger' ? 'bg-red-100' : 'bg-yellow-100'
                  }`}>
                    <AlertTriangle className={`w-8 h-8 ${
                      selectedEvent.status === 'danger' ? 'text-red-600' : 'text-yellow-600'
                    }`} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">온도 이탈 상세 정보</h2>
                    <p className="text-sm text-gray-600 mt-1">{selectedEvent.timestamp}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="p-2 hover:bg-gray-100 rounded"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* 요약 정보 */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4">
                  <div className="text-sm text-gray-600 mb-1">최고 온도</div>
                  <div className="text-2xl font-bold text-red-600">{selectedEvent.temperature}°C</div>
                </div>
                <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-4">
                  <div className="text-sm text-gray-600 mb-1">지속 시간</div>
                  <div className="text-2xl font-bold text-yellow-600">{selectedEvent.duration}분</div>
                </div>
                <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4">
                  <div className="text-sm text-gray-600 mb-1">이탈 정도</div>
                  <div className="text-2xl font-bold text-gray-700">
                    +{((selectedEvent.temperature || 0) - 8).toFixed(1)}°C
                  </div>
                </div>
              </div>

              {/* 타임라인 */}
              <div>
                <h3 className="font-bold text-lg mb-3">이벤트 타임라인</h3>
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 bg-green-500 rounded-full" />
                      <div className="w-0.5 h-full bg-gray-300" />
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="text-sm font-semibold">정상 온도 유지</div>
                      <div className="text-xs text-gray-500">14:25 - 온도 4.2°C</div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                      <div className="w-0.5 h-full bg-gray-300" />
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="text-sm font-semibold">온도 상승 시작</div>
                      <div className="text-xs text-gray-500">14:30 - 온도 6.5°C (문 열림 감지)</div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 bg-red-500 rounded-full" />
                      <div className="w-0.5 h-full bg-gray-300" />
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="text-sm font-semibold">권장 범위 이탈</div>
                      <div className="text-xs text-gray-500">14:35 - 온도 8.5°C (최고점 도달)</div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                      <div className="w-0.5 h-full bg-gray-300" />
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="text-sm font-semibold">온도 하강 시작</div>
                      <div className="text-xs text-gray-500">14:38 - 온도 7.2°C (문 닫힘)</div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 bg-green-500 rounded-full" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold">정상 범위 복귀</div>
                      <div className="text-xs text-gray-500">14:45 - 온도 5.8°C</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 원인 분석 */}
              <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
                <h4 className="font-bold text-blue-800 mb-2">원인 분석</h4>
                <p className="text-sm text-blue-700">{selectedEvent.details}</p>
              </div>
            </div>

            <div className="p-6 border-t-2 border-gray-200 bg-gray-50">
              <button
                onClick={() => setSelectedEvent(null)}
                className="w-full px-6 py-3 bg-gray-600 text-white rounded-lg font-bold hover:bg-gray-700"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 문 열림 로그 오버레이 */}
      {showDoorLog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b-2 border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <DoorOpen className="w-8 h-8 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">문 열림 로그</h2>
                    <p className="text-sm text-gray-600 mt-1">최근 24시간 기록</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowDoorLog(false)}
                  className="p-2 hover:bg-gray-100 rounded"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="space-y-3">
                {doorLogs.map(log => (
                  <div key={log.id} className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <DoorOpen className="w-5 h-5 text-blue-600" />
                          <span className="font-bold">{log.timestamp}</span>
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded">
                            {log.duration}분
                          </span>
                        </div>
                        <div className="text-sm text-gray-600">{log.details}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 border-t-2 border-gray-200 bg-gray-50">
              <button
                onClick={() => setShowDoorLog(false)}
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
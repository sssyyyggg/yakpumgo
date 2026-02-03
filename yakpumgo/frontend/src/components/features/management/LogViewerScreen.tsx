import { useState } from 'react';
import { useQuery, useQueries } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { FileText, Filter, User, Package, AlertTriangle, X, ChevronRight, CheckCircle, Clock, ArrowLeft } from 'lucide-react';
import { fetchAdminLogs, type AdminLogEntry } from '@/api/admin';
import { getUserById } from '@/api/user';

type SeverityLevel = 'all' | 'info' | 'warning' | 'error';
type SessionType = '입고' | '출고' | '일일실사' | '향정락커' | '담당자변경' | '기타';
type SessionFilter = 'all' | SessionType;

interface LogEntry {
  id: string;
  timestamp: string;
  sessionType: SessionType;
  user: string;
  medicine?: string;
  severity: 'info' | 'warning' | 'error';
  action: string;
  details: string;
  sessionId?: string;
}

const normalizeSeverity = (value?: string): 'info' | 'warning' | 'error' => {
  if (!value) return 'info';
  const normalized = value.toLowerCase();
  if (normalized.includes('warn') || normalized.includes('경고')) return 'warning';
  if (normalized.includes('error') || normalized.includes('err') || normalized.includes('오류')) return 'error';
  return 'info';
};

const normalizeSessionType = (value?: string): SessionType => {
  if (!value) return '기타';
  if (value.includes('입고') || value.toLowerCase().includes('inbound')) return '입고';
  if (value.includes('출고') || value.toLowerCase().includes('outbound')) return '출고';
  if (value.includes('실사') || value.toLowerCase().includes('audit')) return '일일실사';
  if (value.includes('락커') || value.toLowerCase().includes('locker')) return '향정락커';
  if (value.includes('담당자') || value.includes('인수') || value.includes('교대')) return '담당자변경';
  return '기타';
};

const formatTimestamp = (value?: string) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('ko-KR');
};

const buildLogEntry = (entry: AdminLogEntry, index: number, userNameOverride?: string): LogEntry => {
  const sessionSource =
    entry.sessionType || entry.workType || entry.logType || entry.category || entry.eventType || entry.action;
  const actionSource = entry.action || entry.event || entry.title || entry.eventType || '로그';
  const detailSource =
    entry.detail || entry.description || entry.message || entry.note || entry.content || '상세 내용 없음';
  return {
    id: String(entry.id ?? entry.sessionId ?? index),
    timestamp: entry.createdAt ?? entry.occurredAt ?? entry.timestamp ?? '',
    sessionType: normalizeSessionType(sessionSource),
    user:
      entry.userName ??
      entry.user ??
      userNameOverride ??
      (entry.userId ? `사용자 ${entry.userId}` : '알 수 없음'),
    medicine: entry.medicineName ?? entry.medicine ?? entry.itemName,
    severity: normalizeSeverity(entry.severity),
    action: actionSource,
    details: detailSource,
    sessionId: entry.sessionId,
  };
};

export function LogViewerScreen() {
  const navigate = useNavigate();
  const [selectedDateRange, setSelectedDateRange] = useState('today');
  const [selectedUser, setSelectedUser] = useState('all');
  const [selectedSession, setSelectedSession] = useState<SessionFilter>('all');
  const [selectedMedicine, setSelectedMedicine] = useState('all');
  const [selectedSeverity, setSelectedSeverity] = useState<SeverityLevel>('all');
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const logsQuery = useQuery({
    queryKey: ['admin', 'log'],
    queryFn: fetchAdminLogs,
    onError: (error) => console.error('Admin log fetch failed:', error),
  });

  const logSource = logsQuery.data ?? [];
  const logUserIds = Array.from(
    new Set(logSource.map((log) => log.userId).filter((value): value is number => typeof value === 'number'))
  );
  const logUserQueries = useQueries({
    queries: logUserIds.map((userId) => ({
      queryKey: ['user', userId],
      queryFn: () => getUserById(userId),
      enabled: Number.isFinite(userId),
    })),
  });
  const logUserNameById = new Map<number, string>();
  logUserQueries.forEach((query, index) => {
    const userId = logUserIds[index];
    const name = query.data?.user_name || query.data?.name;
    if (userId !== undefined && name) {
      logUserNameById.set(userId, name);
    }
  });

  const logEntries: LogEntry[] = logSource.map((entry, index) =>
    buildLogEntry(entry, index, entry.userId ? logUserNameById.get(entry.userId) : undefined)
  );

  const users = ['all', ...Array.from(new Set(logEntries.map((log) => log.user).filter(Boolean)))];
  const medicines = [
    'all',
    ...Array.from(
      new Set(logEntries.map((log) => log.medicine).filter((value): value is string => Boolean(value)))
    ),
  ];
  const sessionOptions = ['all', ...Array.from(new Set(logEntries.map((log) => log.sessionType)))] as SessionFilter[];
  const dateRanges = [
    { value: 'today', label: '오늘' },
    { value: 'week', label: '최근 7일' },
    { value: 'month', label: '최근 30일' },
  ];

  const filterLogs = () => {
    return logEntries.filter((log) => {
      if (selectedUser !== 'all' && log.user !== selectedUser) return false;
      if (selectedSession !== 'all' && log.sessionType !== selectedSession) return false;
      if (selectedMedicine !== 'all' && log.medicine !== selectedMedicine) return false;
      if (selectedSeverity !== 'all' && log.severity !== selectedSeverity) return false;

      if (selectedDateRange !== 'today') {
        const dateValue = Date.parse(log.timestamp);
        if (Number.isNaN(dateValue)) return true;
        const now = new Date();
        if (selectedDateRange === 'week') {
          const weekAgo = new Date(now);
          weekAgo.setDate(now.getDate() - 7);
          if (dateValue < weekAgo.getTime()) return false;
        }
        if (selectedDateRange === 'month') {
          const monthAgo = new Date(now);
          monthAgo.setDate(now.getDate() - 30);
          if (dateValue < monthAgo.getTime()) return false;
        }
      } else {
        const date = new Date(log.timestamp);
        if (!Number.isNaN(date.getTime())) {
          const now = new Date();
          if (date.toDateString() !== now.toDateString()) return false;
        }
      }

      return true;
    });
  };

  const filteredLogs = filterLogs();

    const getSeverityColor = (severity: 'info' | 'warning' | 'error') => {

      switch (severity) {

        case 'info':

          return 'text-blue-600 bg-blue-50 border-blue-300';

        case 'warning':

          return 'text-yellow-600 bg-yellow-50 border-yellow-400';

        case 'error':

          return 'text-red-600 bg-red-50 border-red-400';

      }

    };

  

    const getSeverityIcon = (severity: 'info' | 'warning' | 'error') => {

      switch (severity) {

        case 'info':

          return <CheckCircle className="w-5 h-5" />;

        case 'warning':

          return <AlertTriangle className="w-5 h-5" />;

        case 'error':

          return <AlertTriangle className="w-5 h-5" />;

      }

    };

  

    const handleLogClick = (log: LogEntry) => {
      setSelectedLog(log);
    };

    

    const renderLogCard = (log: LogEntry) => (

      <button

        key={log.id}

        onClick={() => handleLogClick(log)}

        className={`w-full text-left rounded-lg p-3 flex flex-col justify-between shadow-md hover:shadow-lg transition-all border-2 ${

          getSeverityColor(log.severity)

        }`}

      >

        <div>

          <div className="flex items-center gap-2 mb-2">

            {getSeverityIcon(log.severity)}

            <h4 className="font-bold text-lg truncate">{log.action}</h4>

          </div>

          <div className="mb-2">

              <span className={`inline-block px-2 py-1 bg-white border border-gray-300 rounded text-xs font-semibold`}>

                  {log.sessionType}

              </span>

          </div>

          <div className="space-y-1 text-sm">

              <div className="flex items-center gap-1">

                  <Clock className="w-3 h-3 text-gray-500" />

                  <span className="text-gray-600">시간:</span>

                  <span className="font-semibold">{formatTimestamp(log.timestamp)}</span>

              </div>

              <div className="flex items-center gap-1">

                  <User className="w-3 h-3 text-gray-500" />

                  <span className="text-gray-600">사용자:</span>

                  <span className="font-semibold">{log.user}</span>

              </div>

              {log.medicine && (

                  <div className="flex items-center gap-1">

                      <Package className="w-3 h-3 text-gray-500" />

                      <span className="text-gray-600">약품:</span>

                      <span className="font-semibold truncate">{log.medicine}</span>

                  </div>

              )}

          </div>

          <p className="text-xs text-gray-700 mt-2 line-clamp-2">
            {log.details || '상세 내용 없음'}
          </p>

        </div>

         <div className="flex items-center justify-end gap-2 mt-auto pt-2">

              <ChevronRight className="w-5 h-5 text-gray-400" />

         </div>

      </button>

    );

  

    return (

      <div className="flex flex-col h-[calc(100vh-180px)]">

        {/* 상단 헤더 */}

        <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4 mb-6">

          <div className="flex items-center gap-3">

            {/* 뒤로가기 버튼 */}

            <button

              onClick={() => navigate(-1)}

              className="p-2 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-100 hover:border-gray-400 transition-colors"

            >

              <ArrowLeft className="w-6 h-6 text-gray-700" />

            </button>

  

            <div className="flex items-center justify-between flex-1">

              <div className="flex items-center gap-3">

                <div className="p-2 bg-gray-600 rounded-lg">

                  <FileText className="w-8 h-8 text-white" />

                </div>

                <div>

                  <h2 className="font-bold text-xl mb-1">통합 로그 조회</h2>

                  <p className="text-sm text-gray-600">모든 시스템 활동 및 세션 로그를 조회합니다</p>

                </div>

              </div>

              <button

                onClick={() => setShowFilters(!showFilters)}

                className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-50 font-semibold"

              >

                <Filter className="w-4 h-4" />

                {showFilters ? '필터 숨기기' : '필터 표시'}

              </button>

            </div>

          </div>

        </div>

  

        {/* 필터 영역 */}

        {showFilters && (

          <div className="bg-white border-2 border-gray-300 rounded-lg p-4 mb-6">

            <h3 className="font-bold mb-3">필터</h3>

            <div className="grid grid-cols-5 gap-4">

              {/* 기간 */}

              <div>

                <label className="text-sm text-gray-600 mb-2 block">기간</label>

                <select

                  value={selectedDateRange}

                  onChange={(e) => setSelectedDateRange(e.target.value)}

                  className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg font-semibold"

                >

                  {dateRanges.map(range => (

                    <option key={range.value} value={range.value}>{range.label}</option>

                  ))}

                </select>

              </div>

  

              {/* 사용자 */}

              <div>

                <label className="text-sm text-gray-600 mb-2 block">사용자</label>

                <select

                  value={selectedUser}

                  onChange={(e) => setSelectedUser(e.target.value)}

                  className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg font-semibold"

                >

                  {users.map(user => (

                    <option key={user} value={user}>{user === 'all' ? '전체' : user}</option>

                  ))}

                </select>

              </div>

  

              {/* 세션 */}

              <div>

                <label className="text-sm text-gray-600 mb-2 block">세션 유형</label>

                <select

                  value={selectedSession}

                  onChange={(e) => setSelectedSession(e.target.value as SessionFilter)}

                  className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg font-semibold"

                >

                  {sessionOptions.map((option) => (
                    <option key={option} value={option}>
                      {option === 'all' ? '전체' : option}
                    </option>
                  ))}

                </select>

              </div>

  

              {/* 약품 */}

              <div>

                <label className="text-sm text-gray-600 mb-2 block">약품</label>

                <select

                  value={selectedMedicine}

                  onChange={(e) => setSelectedMedicine(e.target.value)}

                  className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg font-semibold"

                >

                  {medicines.map(med => (

                    <option key={med} value={med}>{med === 'all' ? '전체' : med}</option>

                  ))}

                </select>

              </div>

  

              {/* 심각도 */}

              <div>

                <label className="text-sm text-gray-600 mb-2 block">심각도</label>

                <select

                  value={selectedSeverity}

                  onChange={(e) => setSelectedSeverity(e.target.value as SeverityLevel)}

                  className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg font-semibold"

                >

                  <option value="all">전체</option>

                  <option value="info">정보</option>

                  <option value="warning">경고</option>

                  <option value="error">오류</option>

                </select>

              </div>

            </div>

          </div>

        )}

  

        {/* 로그 리스트 */}

        <div className="flex-1 overflow-y-auto">

          <h3 className="text-lg font-bold mb-3">로그 목록 ({filteredLogs.length}건)</h3>

          {logsQuery.isLoading ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg">로그를 불러오는 중...</p>
            </div>
          ) : logsQuery.isError ? (
            <div className="text-center py-12 text-red-500">
              <p className="text-lg">로그를 불러오지 못했습니다.</p>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg">조회된 로그가 없습니다</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredLogs.map((log) => renderLogCard(log))}
            </div>
          )}

        </div>

  

        {/* 로그 상세 모달 */}
        {selectedLog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b-2 border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">로그 상세</h2>
                    <p className="text-sm text-gray-600 mt-1">
                      {selectedLog.action} · {formatTimestamp(selectedLog.timestamp)}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedLog(null)}
                    className="p-2 hover:bg-gray-100 rounded"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              <div className="p-6">
                <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4 mb-6">
                  <h3 className="font-bold mb-3">로그 정보</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">유형:</span>
                      <span className="font-semibold ml-2">{selectedLog.sessionType}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">심각도:</span>
                      <span className="font-semibold ml-2">
                        {selectedLog.severity === 'warning'
                          ? '경고'
                          : selectedLog.severity === 'error'
                          ? '오류'
                          : '정보'}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">사용자:</span>
                      <span className="font-semibold ml-2">{selectedLog.user}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">시간:</span>
                      <span className="font-semibold ml-2">{formatTimestamp(selectedLog.timestamp)}</span>
                    </div>
                    {selectedLog.medicine && (
                      <div>
                        <span className="text-gray-600">약품:</span>
                        <span className="font-semibold ml-2">{selectedLog.medicine}</span>
                      </div>
                    )}
                    {selectedLog.sessionId && (
                      <div>
                        <span className="text-gray-600">세션 ID:</span>
                        <span className="font-semibold ml-2">{selectedLog.sessionId}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-lg mb-2">상세 내용</h3>
                  <p className="text-sm text-gray-800 whitespace-pre-line">
                    {selectedLog.details || '상세 내용 없음'}
                  </p>
                </div>
              </div>

              <div className="p-6 border-t-2 border-gray-200 bg-gray-50">
                <button
                  onClick={() => setSelectedLog(null)}
                  className="w-full px-6 py-3 bg-gray-600 text-white rounded-lg font-bold hover:bg-gray-700"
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

  

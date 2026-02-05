import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { FileText, Filter, User, AlertTriangle, X, ChevronRight, CheckCircle, Clock, ArrowLeft } from 'lucide-react';
import fetchLogs, { type UnifiedLogEntry } from '@/api/logs';

type SeverityLevel = 'all' | 'info' | 'warning' | 'error';
type LogType = '입고' | '출고' | '재고실사' | '온도대응' |'온도이탈' | '담당자변경' | '기타';
type TypeFilter = 'all' | LogType;

interface LogEntry {
  id: string;
  timestamp: string;
  type: LogType;
  user: string;
  severity: 'info' | 'warning' | 'error';
  title: string;
  detail: string;
  summary: string;
}

const normalizeLogType = (value?: string): LogType => {
  if (!value) return '기타';
  if (value.includes('INBOUND')) return '입고';
  if (value.includes('OUTBOUND')) return '출고';
  if (value.includes('INVENTORY_CHECK')) return '재고실사';
  if (value.includes('TEMP_ACTION')) return '온도대응';
  if (value.includes('TEMP_ALERT')) return '온도이탈';
  if (value.includes('HANDOVER') || value.includes('인수') || value.includes('교대')) return '담당자변경';
  return '기타';
};

const formatTimestamp = (value?: string) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('ko-KR');
};

const buildLogEntry = (entry: UnifiedLogEntry, index: number): LogEntry => {
  return {
    id: entry.id || `log-${index}`,
    timestamp: entry.occurredAt ?? '',
    type: normalizeLogType(entry.type),
    user: entry.userName ?? '알 수 없음',
    severity: entry.logLevel === 'ERROR' ? 'error' : entry.logLevel === 'WARNING' ? 'warning' : 'info',
    title: entry.title || '로그',
    detail: entry.detail || '상세 내용 없음',
    summary: entry.summary || '상세 내용 없음',
  };
};


const getRangeDays = (range: string) => {
  switch (range) {
    case 'week': return 7;
    case 'month': return 30;
    case 'today':
    default: return 1;
  }
};

export function LogViewerScreen() {
  const navigate = useNavigate();
  const [selectedDateRange, setSelectedDateRange] = useState('today');
  const [selectedUser, setSelectedUser] = useState('all');
  const [selectedType, setSelectedType] = useState<TypeFilter>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<SeverityLevel>('all');
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const rangeDays = getRangeDays(selectedDateRange);

  const logsQuery = useQuery<UnifiedLogEntry[], Error>({
    queryKey: ['log', rangeDays],
    queryFn: () => fetchLogs({ range_days: rangeDays, size: 100}),
  });
  const logSource = logsQuery.data ?? [];

  const logEntries: LogEntry[] = logSource.map((entry, index) =>
    buildLogEntry(entry, index)
  );

  const users = ['all', ...Array.from(new Set(logEntries.map((log) => log.user).filter(Boolean)))];
  const sessionOptions = ['all', ...Array.from(new Set(logEntries.map((log) => log.type)))] as TypeFilter[];
  const dateRanges = [
    { value: 'today', label: '오늘' },
    { value: 'week', label: '최근 7일' },
    { value: 'month', label: '최근 30일' },
  ];

  const filterLogs = () => {
    return logEntries.filter((log) => {
      if (selectedUser !== 'all' && log.user !== selectedUser) return false;
      if (selectedType !== 'all' && log.type !== selectedType) return false;
      if (selectedSeverity !== 'all' && log.severity !== selectedSeverity) return false;

      return true;
    });
  };

  const filteredLogs = filterLogs();

  const getSeverityTone = (severity: 'info' | 'warning' | 'error') => {
    switch (severity) {
      case 'info':
        return {
          tint: 'mac-tint-blue',
          border: 'mac-border-blue',
          text: 'mac-text-blue',
          title: 'mac-title-blue',
        };
      case 'warning':
        return {
          tint: 'mac-tint-yellow',
          border: 'mac-border-yellow',
          text: 'mac-text-yellow',
          title: 'mac-title-yellow',
        };
      case 'error':
        return {
          tint: 'mac-tint-red',
          border: 'mac-border-red',
          text: 'mac-text-red',
          title: 'mac-title-red',
        };
      default:
        return {
          tint: 'mac-tint-blue',
          border: 'mac-border-blue',
          text: 'mac-text-blue',
          title: 'mac-title-blue',
        };
    }
  };

  const handleLogClick = (log: LogEntry) => {
    setSelectedLog(log);
  };

  const renderLogCard = (log: LogEntry) => (

    <button
      key={log.id}
      onClick={() => handleLogClick(log)}
      className={`w-full text-left mac-card border-2 ${getSeverityTone(log.severity).border} overflow-hidden`}
    >
      <div className={`px-3 py-2 ${getSeverityTone(log.severity).tint} border-b border-gray-200 flex items-center gap-2`}>
        {log.severity === 'info' ? (
          <CheckCircle className={`w-5 h-5 ${getSeverityTone(log.severity).text}`} />
        ) : (
          <AlertTriangle className={`w-5 h-5 ${getSeverityTone(log.severity).text}`} />
        )}
        <h4 className={`font-extrabold text-base truncate ${getSeverityTone(log.severity).title}`}>
          {log.title} 세션
        </h4>
      </div>

      <div className="p-3 bg-white">
        <div className="mb-2">
          <span className="inline-block px-2 py-1 bg-white border border-gray-300 rounded text-xs font-semibold">
            {log.type}
          </span>
        </div>
        <div className="space-y-1 text-sm text-gray-700">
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
        </div>
        <p className="text-xs text-gray-700 mt-2 line-clamp-2">
          {log.summary || '상세 내용 없음'}
        </p>
        <div className="flex items-center justify-end gap-2 mt-3">
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </div>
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

            className="p-2 bg-white border-2 border-gray-300 rounded-lg   transition-colors"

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

              className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-gray-300 rounded-lg  font-semibold"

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

                value={selectedType}

                onChange={(e) => setSelectedType(e.target.value as TypeFilter)}

                className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg font-semibold"

              >

                {sessionOptions.map((option) => (
                  <option key={option} value={option}>
                    {option === 'all' ? '전체' : option}
                  </option>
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
          <div className="text-center py-12 mac-text-red">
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
                    {selectedLog.title} · {formatTimestamp(selectedLog.timestamp)}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedLog(null)}
                  className="p-2  rounded"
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
                    <span className="font-semibold ml-2">{selectedLog.type}</span>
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
                </div>
              </div>

              <div>
                <h3 className="font-bold text-lg mb-2">상세 내용</h3>
                <p className="text-sm text-gray-800 whitespace-pre-line">
                  {selectedLog.detail || '상세 내용 없음'}
                </p>
              </div>
            </div>

            <div className="p-6 border-t-2 border-gray-200 bg-gray-50">
              <button
                onClick={() => setSelectedLog(null)}
                className="w-full px-6 py-3 bg-gray-600 text-white rounded-lg font-bold "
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

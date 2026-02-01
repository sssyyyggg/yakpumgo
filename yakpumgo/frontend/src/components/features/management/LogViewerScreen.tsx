import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Filter, Calendar, User, Package, AlertTriangle, X, ChevronRight, CheckCircle, Clock, DoorOpen, CreditCard, ArrowLeft } from 'lucide-react';

type SeverityLevel = 'all' | 'info' | 'warning' | 'error';
type SessionType = 'all' | '입고' | '출고' | '일일실사' | '향정락커' | '담당자변경';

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

interface SessionTimeline {
  sessionId: string;
  sessionType: SessionType;
  user: string;
  startTime: string;
  endTime?: string;
  status: 'completed' | 'in-progress';
  events: {
    id: string;
    time: string;
    type: 'tag' | 'door-open' | 'action' | 'commit';
    description: string;
    severity?: 'info' | 'warning' | 'error';
  }[];
}

export function LogViewerScreen() {
  const navigate = useNavigate();
  const [selectedDateRange, setSelectedDateRange] = useState('today');
  const [selectedUser, setSelectedUser] = useState('all');
  const [selectedSession, setSelectedSession] = useState<SessionType>('all');
  const [selectedMedicine, setSelectedMedicine] = useState('all');
  const [selectedSeverity, setSelectedSeverity] = useState<SeverityLevel>('all');
  const [selectedLog, setSelectedLog] = useState<SessionTimeline | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // 샘플 로그 데이터
  const logEntries: LogEntry[] = [
    {
      id: '1',
      timestamp: '2025-01-25 15:30:45',
      sessionType: '출고',
      user: '박간호사',
      medicine: '펜타닐 주사 100mcg',
      severity: 'info',
      action: '세션 완료',
      details: '출고 3건 완료',
      sessionId: 'session-001',
    },
    {
      id: '2',
      timestamp: '2025-01-25 14:30:12',
      sessionType: '향정락커',
      user: '박간호사',
      severity: 'warning',
      action: '락커 열림 시간 초과',
      details: '락커가 7분간 열려있었습니다',
      sessionId: 'session-002',
    },
    {
      id: '3',
      timestamp: '2025-01-25 09:15:30',
      sessionType: '입고',
      user: '김약사',
      medicine: '타이레놀 500mg',
      severity: 'info',
      action: '세션 완료',
      details: '입고 5건 완료',
      sessionId: 'session-003',
    },
    {
      id: '4',
      timestamp: '2025-01-25 07:00:00',
      sessionType: '담당자변경',
      user: '최약사',
      severity: 'info',
      action: '인수인계 완료',
      details: '최약사 → 박간호사 인수인계',
      sessionId: 'session-004',
    },
    {
      id: '5',
      timestamp: '2025-01-24 18:45:20',
      sessionType: '일일실사',
      user: '이간호사',
      severity: 'error',
      action: '재고 불일치',
      details: '3건의 불일치 발견',
      sessionId: 'session-005',
    },
  ];

  // 세션 타임라인 데이터
  const sessionTimelines: SessionTimeline[] = [
    {
      sessionId: 'session-001',
      sessionType: '출고',
      user: '박간호사',
      startTime: '2025-01-25 15:25:00',
      endTime: '2025-01-25 15:30:45',
      status: 'completed',
      events: [
        {
          id: 'e1',
          time: '15:25:00',
          type: 'tag',
          description: '박간호사 카드 태깅',
          severity: 'info',
        },
        {
          id: 'e2',
          time: '15:25:05',
          type: 'door-open',
          description: '냉장고 문 열림',
          severity: 'info',
        },
        {
          id: 'e3',
          time: '15:26:30',
          description: '펜타닐 주사 100mcg 스캔',
          type: 'action',
          severity: 'info',
        },
        {
          id: 'e4',
          time: '15:27:10',
          type: 'action',
          description: '부분 사용 80% 입력',
          severity: 'info',
        },
        {
          id: 'e5',
          time: '15:28:00',
          type: 'action',
          description: '아스피린 100mg 스캔',
          severity: 'info',
        },
        {
          id: 'e6',
          time: '15:29:30',
          type: 'action',
          description: '출고 요약 확인',
          severity: 'info',
        },
        {
          id: 'e7',
          time: '15:30:30',
          type: 'tag',
          description: '박간호사 카드 재태깅',
          severity: 'info',
        },
        {
          id: 'e8',
          time: '15:30:45',
          type: 'commit',
          description: '세션 커밋 완료 - 3건 출고',
          severity: 'info',
        },
      ],
    },
    {
      sessionId: 'session-002',
      sessionType: '향정락커',
      user: '박간호사',
      startTime: '2025-01-25 14:30:12',
      endTime: '2025-01-25 14:37:45',
      status: 'completed',
      events: [
        {
          id: 'e1',
          time: '14:30:12',
          type: 'tag',
          description: '박간호사 카드 태깅 - 권한 확인',
          severity: 'info',
        },
        {
          id: 'e2',
          time: '14:30:15',
          type: 'door-open',
          description: '향정 락커 열림',
          severity: 'info',
        },
        {
          id: 'e3',
          time: '14:35:00',
          type: 'action',
          description: '락커 열림 5분 경과 - 경고',
          severity: 'warning',
        },
        {
          id: 'e4',
          time: '14:37:30',
          type: 'action',
          description: '락커 닫힘 확인',
          severity: 'info',
        },
        {
          id: 'e5',
          time: '14:37:45',
          type: 'commit',
          description: '세션 완료 - 사용시간 7분 33초',
          severity: 'warning',
        },
      ],
    },
  ];

  const users = ['all', '박간호사', '김약사', '이간호사', '최약사'];
  const medicines = ['all', '타이레놀 500mg', '펜타닐 주사 100mcg', '아스피린 100mg'];
  const dateRanges = [
    { value: 'today', label: '오늘' },
    { value: 'week', label: '최근 7일' },
    { value: 'month', label: '최근 30일' },
  ];

  const filterLogs = () => {
    return logEntries.filter(log => {
      if (selectedUser !== 'all' && log.user !== selectedUser) return false;
      if (selectedSession !== 'all' && log.sessionType !== selectedSession) return false;
      if (selectedMedicine !== 'all' && log.medicine !== selectedMedicine) return false;
      if (selectedSeverity !== 'all' && log.severity !== selectedSeverity) return false;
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

      const timeline = sessionTimelines.find(s => s.sessionId === log.sessionId);

      if (timeline) {

        setSelectedLog(timeline);

      }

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

                  <span className="font-semibold">{log.timestamp}</span>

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

          <p className="text-xs text-gray-700 mt-2 line-clamp-2">{log.details}</p>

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

                  onChange={(e) => setSelectedSession(e.target.value as SessionType)}

                  className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg font-semibold"

                >

                  <option value="all">전체</option>

                  <option value="입고">입고</option>

                  <option value="출고">출고</option>

                  <option value="일일실사">일일실사</option>

                  <option value="향정락커">향정락커</option>

                  <option value="담당자변경">담당자변경</option>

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

          {filteredLogs.length === 0 ? (

            <div className="text-center py-12 text-gray-500">

              <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />

              <p className="text-lg">조회된 로그가 없습니다</p>

            </div>

          ) : (

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">

              {filteredLogs.map(log => renderLogCard(log))}

            </div>

          )}

        </div>

  

        {/* 세션 타임라인 모달 */}

        {selectedLog && (

          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">

            <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">

              <div className="p-6 border-b-2 border-gray-200">

                <div className="flex items-center justify-between">

                  <div>

                    <h2 className="text-2xl font-bold">세션 타임라인</h2>

                    <p className="text-sm text-gray-600 mt-1">

                      {selectedLog.sessionType} - {selectedLog.user} - {selectedLog.startTime}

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

                {/* 세션 요약 */}

                <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4 mb-6">

                  <h3 className="font-bold mb-3">세션 정보</h3>

                  <div className="grid grid-cols-3 gap-4 text-sm">

                    <div>

                      <span className="text-gray-600">세션 ID:</span>

                      <span className="font-semibold ml-2">{selectedLog.sessionId}</span>

                    </div>

                    <div>

                      <span className="text-gray-600">유형:</span>

                      <span className="font-semibold ml-2">{selectedLog.sessionType}</span>

                    </div>

                    <div>

                      <span className="text-gray-600">사용자:</span>

                      <span className="font-semibold ml-2">{selectedLog.user}</span>

                    </div>

                    <div>

                      <span className="text-gray-600">시작:</span>

                      <span className="font-semibold ml-2">{selectedLog.startTime}</span>

                    </div>

                    <div>

                      <span className="text-gray-600">종료:</span>

                      <span className="font-semibold ml-2">{selectedLog.endTime || '진행 중'}</span>

                    </div>

                    <div>

                      <span className="text-gray-600">상태:</span>

                      <span className={`font-semibold ml-2 ${selectedLog.status === 'completed' ? 'text-green-600' : 'text-yellow-600'}`}>

                        {selectedLog.status === 'completed' ? '완료' : '진행 중'}

                      </span>

                    </div>

                  </div>

                </div>

  

                {/* 타임라인 */}

                <div>

                  <h3 className="font-bold text-lg mb-4">이벤트 타임라인</h3>

                  <div className="space-y-3">

                    {selectedLog.events.map((event, index) => {

                      const isLast = index === selectedLog.events.length - 1;

                      return (

                        <div key={event.id} className="flex gap-3">

                          <div className="flex flex-col items-center">

                            {/* 아이콘 */}

                            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${

                              event.type === 'tag' ? 'bg-purple-100' :

                              event.type === 'door-open' ? 'bg-blue-100' :

                              event.type === 'commit' ? 'bg-green-100' :

                              event.severity === 'warning' ? 'bg-yellow-100' :

                              event.severity === 'error' ? 'bg-red-100' :

                              'bg-gray-100'

                            }`}>

                              {event.type === 'tag' ? <CreditCard className="w-5 h-5 text-purple-600" /> :

                               event.type === 'door-open' ? <DoorOpen className="w-5 h-5 text-blue-600" /> :

                               event.type === 'commit' ? <CheckCircle className="w-5 h-5 text-green-600" /> :

                               event.severity === 'warning' ? <AlertTriangle className="w-5 h-5 text-yellow-600" /> :

                               event.severity === 'error' ? <AlertTriangle className="w-5 h-5 text-red-600" /> :

                               <Clock className="w-5 h-5 text-gray-600" />}

                            </div>

                            {/* 연결선 */}

                            {!isLast && <div className="w-0.5 flex-1 bg-gray-300 my-1" style={{ minHeight: '20px' }} />}

                          </div>

                          <div className="flex-1 pb-4">

                            <div className="flex items-center gap-2 mb-1">

                              <span className="text-sm font-semibold text-gray-500">{event.time}</span>

                              {event.severity && (

                                <span className={`px-2 py-1 text-xs font-bold rounded ${

                                  event.severity === 'warning' ? 'bg-yellow-100 text-yellow-700' :

                                  event.severity === 'error' ? 'bg-red-100 text-red-700' :

                                  'bg-blue-100 text-blue-700'

                                }`}>

                                  {event.severity === 'warning' ? '경고' :

                                   event.severity === 'error' ? '오류' : '정보'}

                                </span>

                              )}

                            </div>

                            <div className="text-sm text-gray-800">{event.description}</div>

                          </div>

                        </div>

                      );

                    })}

                  </div>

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

  
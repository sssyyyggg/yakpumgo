import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, Thermometer, Clock, Save, X, CheckCircle, CreditCard, UserCheck } from 'lucide-react';

type AlertLevel = 'warning' | 'danger';
type ScreenState = 'input' | 'summary' | 'doubleCheck' | 'tagging';

interface TemperatureAlert {
  id: string;
  level: AlertLevel;
  currentTemp: number;
  threshold: number;
  startTime: string;
  duration: string;
  location: string;
}

interface ActionRecord {
  cause: string;
  action: string;
  memo: string;
  checkedItems: string[];
}

export function TemperatureAlertDetailScreen() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const alert = state?.alert as TemperatureAlert | undefined;

  const [screenState, setScreenState] = useState<ScreenState>('input');
  const [cause, setCause] = useState('');
  const [action, setAction] = useState('');
  const [memo, setMemo] = useState('');
  const [checkedItems, setCheckedItems] = useState<string[]>([]);
  const [isTagging, setIsTagging] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [doubleCheckConfirmed, setDoubleCheckConfirmed] = useState(false);
  const [doubleCheckBy, setDoubleCheckBy] = useState('');

  useEffect(() => {
    // If there's no alert data in the state (e.g., direct navigation), redirect back.
    if (!alert) {
      navigate('/temperature-dashboard', { replace: true });
    }
  }, [alert, navigate]);

  // Render nothing or a loader while redirecting
  if (!alert) {
    return null;
  }


  const causes = [
    '문 열림',
    '정전',
    '장비 이상',
    '외부 온도 영향',
    '기타',
  ];

  const actions = [
    '문 닫음',
    '장비 점검 요청',
    '격리 진행',
    '모니터링 지속',
    '긴급 이송 진행',
    '담당자 보고',
  ];

  const checklistItems = [
    '냉장고 문이 완전히 닫혔는지 확인',
    '온도 센서가 정상 작동하는지 확인',
    '약품 상태를 육안으로 확인',
    '필요시 약품을 다른 냉장고로 이송',
    '온도 복구 시간 기록',
  ];

  const getLevelColor = (level: AlertLevel) => {
    switch (level) {
      case 'warning':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-300',
          text: 'text-yellow-800',
          iconBg: 'bg-yellow-500',
        };
      case 'danger':
        return {
          bg: 'bg-red-50',
          border: 'border-red-300',
          text: 'text-red-800',
          iconBg: 'bg-red-600',
        };
    }
  };

  const colors = getLevelColor(alert.level);

  const handleCheckItem = (item: string) => {
    if (checkedItems.includes(item)) {
      setCheckedItems(checkedItems.filter(i => i !== item));
    } else {
      setCheckedItems([...checkedItems, item]);
    }
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    
    if (!cause) {
      newErrors.cause = '원인을 선택해주세요.';
    }
    
    if (!action) {
      newErrors.action = '조치 내용을 선택해주세요.';
    }

    if (checkedItems.length === 0) {
      newErrors.checklist = '최소 1개 이상의 점검 항목을 체크해주세요.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) {
      return;
    }

    setIsTagging(true);
    // 카드 태깅 시뮬레이션
    setTimeout(() => {
      navigate('/temperature-dashboard');
      setIsTagging(false);
    }, 1500);
  };

  const handleNext = () => {
    if (!validate()) {
      return;
    }
    setScreenState('summary');
  };

  const handleDoubleCheck = () => {
    setScreenState('doubleCheck');
  };

  const handleDoubleCheckConfirm = () => {
    setDoubleCheckConfirmed(true);
    setDoubleCheckBy('김간호사'); // 시뮬레이션용
    setIsTagging(true);
    setTimeout(() => {
      navigate('/temperature-dashboard');
      setIsTagging(false);
    }, 1500);
  };

  const handleDoubleCheckCancel = () => {
    setDoubleCheckConfirmed(false);
    setScreenState('summary');
  };

  const handleFinalConfirm = () => {
    setIsTagging(true);
    setTimeout(() => {
      navigate('/temperature-dashboard');
      setIsTagging(false);
    }, 1500);
  };

  // 조치 요약 화면
  if (screenState === 'summary') {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        {/* 헤더 */}
        <div className={`${colors.bg} border-2 ${colors.border} rounded-lg p-6 mb-6`}>
          <div className="flex items-center gap-4">
            <div className={`p-3 ${colors.iconBg} rounded-lg`}>
              <Thermometer className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">조치 요약</h2>
              <p className="text-sm text-gray-600">입력하신 조치 내역을 확인하세요</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-6">
          {/* 온도 이상 정보 */}
          <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
            <h3 className="font-bold text-lg mb-4">온도 이상 정보</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">현재 온도:</span>
                <span className={`font-bold ml-2 text-lg ${colors.text}`}>{alert.currentTemp.toFixed(1)}°C</span>
              </div>
              <div>
                <span className="text-gray-600">임계치:</span>
                <span className="font-bold ml-2 text-lg">{alert.threshold.toFixed(1)}°C</span>
              </div>
              <div>
                <span className="text-gray-600">발생 시각:</span>
                <span className="font-bold ml-2">{alert.startTime}</span>
              </div>
              <div>
                <span className="text-gray-600">이탈 지속:</span>
                <span className="font-bold ml-2">{alert.duration}</span>
              </div>
            </div>
          </div>

          {/* 원인 */}
          <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
            <h3 className="font-bold text-lg mb-3">원인</h3>
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
              <p className="font-bold text-xl text-blue-800">{cause}</p>
            </div>
          </div>

          {/* 조치 내용 */}
          <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
            <h3 className="font-bold text-lg mb-3">조치 내용</h3>
            <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4">
              <p className="font-bold text-xl text-green-800">{action}</p>
            </div>
          </div>

          {/* 점검 체크리스트 */}
          <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
            <h3 className="font-bold text-lg mb-3">점검 완료 항목</h3>
            <div className="space-y-2">
              {checkedItems.map((item) => (
                <div key={item} className="flex items-start gap-2 p-3 bg-green-50 border-2 border-green-200 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="font-semibold">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 추가 메모 */}
          {memo && (
            <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
              <h3 className="font-bold text-lg mb-3">추가 메모</h3>
              <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4">
                <p className="whitespace-pre-wrap">{memo}</p>
              </div>
            </div>
          )}
        </div>

        {/* 하단 버튼 */}
        <div className="bg-white border-t-2 border-gray-200 pt-4 mt-6 flex gap-4">
          <button
            onClick={() => setScreenState('input')}
            className="flex-1 px-6 py-4 bg-white border-2 border-gray-300 rounded-lg font-bold text-lg hover:bg-gray-100"
          >
            이전
          </button>
          <button
            onClick={handleDoubleCheck}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700"
          >
            <UserCheck className="w-6 h-6" />
            더블 체킹 진행
          </button>
        </div>
      </div>
    );
  }

  // 더블 체킹 화면
  if (screenState === 'doubleCheck') {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        {/* 카드 태깅 중 오버레이 */}
        {isTagging && (
          <div className="fixed inset-0 bg-white bg-opacity-95 flex items-center justify-center z-50">
            <div className="text-center">
              <CreditCard className="w-16 h-16 mx-auto mb-4 text-purple-600 animate-pulse" />
              <p className="text-xl font-bold mb-2">더블 체킹 카드를 태깅해주세요</p>
              <p className="text-gray-600">조치 확인을 위해 두 번째 담당자의 RFID 카드를 태깅하세요</p>
            </div>
          </div>
        )}

        {/* 헤더 */}
        <div className="bg-purple-50 border-2 border-purple-300 rounded-lg p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-600 rounded-lg">
              <UserCheck className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">더블 체킹</h2>
              <p className="text-sm text-gray-600">다른 담당자가 조치 내역을 재확인합니다</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-6">
          {/* 안내 */}
          <div className="bg-purple-50 border-2 border-purple-300 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-purple-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-purple-800 text-lg mb-2">더블 체킹이란?</p>
                <p className="text-sm text-purple-700 mb-3">
                  온도 이상과 같은 중요한 조치는 다른 담당자가 한 번 더 확인하여 정확성을 보장합니다.
                  두 번째 담당자가 조치 내역을 검토하고 확인해주세요.
                </p>
                <p className="text-sm text-purple-700 font-semibold">
                  ※ 카드 태깅을 통해 더블 체킹 담당자를 인증합니다
                </p>
              </div>
            </div>
          </div>

          {/* 조치 요약 (축약 버전) */}
          <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
            <h3 className="font-bold text-lg mb-4">조치 내역 검토</h3>
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 border border-gray-300 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">원인</div>
                <div className="font-bold text-lg">{cause}</div>
              </div>
              <div className="p-4 bg-gray-50 border border-gray-300 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">조치</div>
                <div className="font-bold text-lg">{action}</div>
              </div>
              <div className="p-4 bg-gray-50 border border-gray-300 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">점검 완료</div>
                <div className="font-semibold">{checkedItems.length}개 항목 확인 완료</div>
              </div>
            </div>
          </div>

          {/* 체크리스트 */}
          <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
            <h3 className="font-bold text-lg mb-4">더블 체킹 확인 사항</h3>
            <div className="space-y-3">
              <label className="flex items-start gap-3 p-3 border-2 border-gray-300 rounded-lg cursor-not-allowed bg-gray-50">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <span className="font-semibold">기록된 원인이 적절한지 확인</span>
              </label>
              <label className="flex items-start gap-3 p-3 border-2 border-gray-300 rounded-lg cursor-not-allowed bg-gray-50">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <span className="font-semibold">조치 내용이 적절하게 수행되었는지 확인</span>
              </label>
              <label className="flex items-start gap-3 p-3 border-2 border-gray-300 rounded-lg cursor-not-allowed bg-gray-50">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <span className="font-semibold">현재 온도가 정상 범위로 복구되었는지 확인</span>
              </label>
              <label className="flex items-start gap-3 p-3 border-2 border-gray-300 rounded-lg cursor-not-allowed bg-gray-50">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <span className="font-semibold">추가 조치가 필요하지 않은지 확인</span>
              </label>
            </div>
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="bg-white border-t-2 border-gray-200 pt-4 mt-6 flex gap-4">
          <button
            onClick={handleDoubleCheckCancel}
            className="flex-1 px-6 py-4 bg-white border-2 border-gray-300 rounded-lg font-bold text-lg hover:bg-gray-100"
          >
            이전
          </button>
          <button
            onClick={handleDoubleCheckConfirm}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-purple-600 text-white rounded-lg font-bold text-lg hover:bg-purple-700"
          >
            <CreditCard className="w-6 h-6" />
            카드 태깅하고 확인
          </button>
        </div>
      </div>
    );
  }

  // 확정 태깅 화면
  if (screenState === 'tagging') {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        {/* 카드 태깅 중 오버레이 */}
        {isTagging && (
          <div className="fixed inset-0 bg-white bg-opacity-95 flex items-center justify-center z-50">
            <div className="text-center">
              <CreditCard className="w-16 h-16 mx-auto mb-4 text-blue-600 animate-pulse" />
              <p className="text-xl font-bold mb-2">카드를 태깅해주세요</p>
              <p className="text-gray-600">조치 기록 저장을 위해 RFID 카드를 태깅하세요</p>
            </div>
          </div>
        )}

        {/* 헤더 */}
        <div className="bg-green-50 border-2 border-green-300 rounded-lg p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-600 rounded-lg">
              <CheckCircle className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">확정 태깅</h2>
              <p className="text-sm text-gray-600">최종 확인 후 카드 태깅으로 조치를 확정합니다</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-6">
          {/* 완료 체크 */}
          <div className="bg-white border-2 border-green-300 rounded-lg p-6">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-4">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold mb-2">더블 체킹 완료</h3>
              <p className="text-gray-600">
                {doubleCheckBy} 님이 조치 내역을 확인했습니다
              </p>
            </div>
          </div>

          {/* 최종 요약 */}
          <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
            <h3 className="font-bold text-lg mb-4">최종 조치 요약</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between p-3 bg-gray-50 rounded">
                <span className="text-gray-600">원인:</span>
                <span className="font-bold">{cause}</span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 rounded">
                <span className="text-gray-600">조치:</span>
                <span className="font-bold">{action}</span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 rounded">
                <span className="text-gray-600">점검 항목:</span>
                <span className="font-bold">{checkedItems.length}개 완료</span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 rounded">
                <span className="text-gray-600">더블 체킹:</span>
                <span className="font-bold text-green-600">{doubleCheckBy}</span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 rounded">
                <span className="text-gray-600">일시:</span>
                <span className="font-bold">{new Date().toLocaleString('ko-KR')}</span>
              </div>
            </div>
          </div>

          {/* 안내 */}
          <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <CreditCard className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-blue-800 mb-2">최종 확정 안내</p>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• 확정 버튼을 누른 후 RFID 카드를 태깅하세요</li>
                  <li>• 태깅된 카드의 담당자가 최종 조치자로 기록됩니다</li>
                  <li>• 확정 후에는 수정이 불가능하며 시스템에 영구 기록됩니다</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="bg-white border-t-2 border-gray-200 pt-4 mt-6 flex gap-4">
          <button
            onClick={() => setScreenState('doubleCheck')}
            disabled={isTagging}
            className="flex-1 px-6 py-4 bg-white border-2 border-gray-300 rounded-lg font-bold text-lg hover:bg-gray-100 disabled:bg-gray-200 disabled:cursor-not-allowed"
          >
            이전
          </button>
          <button
            onClick={handleFinalConfirm}
            disabled={isTagging}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-green-600 text-white rounded-lg font-bold text-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            <CreditCard className="w-6 h-6" />
            확정 태깅
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      {/* 카드 태깅 중 오버레이 */}
      {isTagging && (
        <div className="fixed inset-0 bg-white bg-opacity-95 flex items-center justify-center z-50">
          <div className="text-center">
            <CreditCard className="w-16 h-16 mx-auto mb-4 text-blue-600 animate-pulse" />
            <p className="text-xl font-bold mb-2">카드를 태깅해주세요</p>
            <p className="text-gray-600">조치 기록 저장을 위해 RFID 카드를 태깅하세요</p>
          </div>
        </div>
      )}

      {/* 헤더 및 알림 정보 */}
      <div className={`${colors.bg} border-2 ${colors.border} rounded-lg p-6 mb-6`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`p-3 ${colors.iconBg} rounded-lg`}>
              <Thermometer className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">온도 이상 조치 입력</h2>
              <p className="text-sm text-gray-600 mt-1">발생한 온도 이상에 대한 원인과 조치를 기록합니다</p>
            </div>
          </div>
          {/* 알림 정보 - 한 줄 배치 */}
          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="text-xs text-gray-600 mb-1">현재 온도</p>
              <p className={`text-xl font-bold ${colors.text}`}>{alert.currentTemp.toFixed(1)}°C</p>
            </div>
            <div className="h-10 w-px bg-gray-400 opacity-50" />
            <div className="text-center">
              <p className="text-xs text-gray-600 mb-1">임계치</p>
              <p className="text-xl font-bold text-gray-700">{alert.threshold.toFixed(1)}°C</p>
            </div>
            <div className="h-10 w-px bg-gray-400 opacity-50" />
            <div className="text-center">
              <p className="text-xs text-gray-600 mb-1">발생 시각</p>
              <p className="text-base font-bold text-gray-900">{alert.startTime}</p>
            </div>
            <div className="h-10 w-px bg-gray-400 opacity-50" />
            <div className="text-center">
              <p className="text-xs text-gray-600 mb-1">이탈 지속</p>
              <p className="text-base font-bold text-gray-900">{alert.duration}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="space-y-6">
          {/* 원인 선택 */}
          <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              원인 선택
              <span className="text-red-600">*</span>
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {causes.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setCause(c);
                    if (errors.cause) setErrors({ ...errors, cause: '' });
                  }}
                  className={`px-4 py-3 rounded-lg font-semibold text-lg transition-all ${
                    cause === c
                      ? 'bg-blue-600 text-white border-2 border-blue-600'
                      : 'bg-white border-2 border-gray-300 hover:border-blue-400'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            {errors.cause && (
              <p className="mt-2 text-sm text-red-600">{errors.cause}</p>
            )}
          </div>

          {/* 조치 내용 선택 */}
          <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              조치 내용
              <span className="text-red-600">*</span>
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {actions.map((a) => (
                <button
                  key={a}
                  onClick={() => {
                    setAction(a);
                    if (errors.action) setErrors({ ...errors, action: '' });
                  }}
                  className={`px-4 py-3 rounded-lg font-semibold text-lg transition-all ${
                    action === a
                      ? 'bg-green-600 text-white border-2 border-green-600'
                      : 'bg-white border-2 border-gray-300 hover:border-green-400'
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
            {errors.action && (
              <p className="mt-2 text-sm text-red-600">{errors.action}</p>
            )}
          </div>

          {/* 점검 체크리스트 */}
          <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5" />
              점검 체크리스트
              <span className="text-red-600">*</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {checklistItems.map((item) => (
                <label
                  key={item}
                  className={`flex items-start gap-3 p-3 border-2 rounded-lg cursor-pointer transition-all h-full ${
                    checkedItems.includes(item)
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checkedItems.includes(item)}
                    onChange={() => {
                      handleCheckItem(item);
                      if (errors.checklist) setErrors({ ...errors, checklist: '' });
                    }}
                    className="w-5 h-5 rounded border-2 border-gray-300 mt-0.5 flex-shrink-0"
                  />
                  <span className="font-semibold">{item}</span>
                </label>
              ))}
            </div>
            {errors.checklist && (
              <p className="mt-2 text-sm text-red-600">{errors.checklist}</p>
            )}
          </div>

          {/* 안내 */}
          <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-blue-800 mb-1">조치 기록 안내</p>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• 조치 내용은 시스템 로그에 기록되며 인수인계 요약에 자동으로 포함됩니다</li>
                  <li>• 저장 시 RFID 카드 태깅이 필요하며, 조치자로 기록됩니다</li>
                  <li>• 위험 단계 알림의 경우 담당자에게 자동으로 보고됩니다</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 하단 버튼 */}
      <div className="bg-white border-t-2 border-gray-200 pt-4 mt-6 flex gap-4">
        <button
          onClick={() => navigate(-1)}
          disabled={isTagging}
          className="flex-1 px-6 py-4 bg-white border-2 border-gray-300 rounded-lg font-bold text-lg hover:bg-gray-100 disabled:bg-gray-200 disabled:cursor-not-allowed"
        >
          취소
        </button>
        <button
          onClick={handleNext}
          disabled={isTagging}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          <CheckCircle className="w-6 h-6" />
          다음
        </button>
      </div>
    </div>
  );
}
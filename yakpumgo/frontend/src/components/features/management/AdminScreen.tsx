import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, FileText, BarChart3, Save, Thermometer, Bell, Calendar, AlertTriangle, Download, ArrowLeft } from 'lucide-react';

type AdminTab = 'policy' | 'logs' | 'reports';

interface PolicySettings {
  tempMin: number;
  tempMax: number;
  tempWarningThreshold: number;
  tempDangerThreshold: number;
  doorOpenWarningTime: number;
  expiryWarningDays: number;
  expiryDangerDays: number;
}

export function AdminScreen() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTab>('policy');
  const [policies, setPolicies] = useState<PolicySettings>({
    tempMin: 2,
    tempMax: 8,
    tempWarningThreshold: 7,
    tempDangerThreshold: 9,
    doorOpenWarningTime: 5,
    expiryWarningDays: 30,
    expiryDangerDays: 7,
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleSavePolicy = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      alert('정책이 저장되었습니다.');
    }, 1000);
  };

  const handleGenerateReport = (type: string) => {
    alert(`${type} 레포트를 생성합니다.`);
  };

  // 정책 관리 탭
  const renderPolicyTab = () => (
    <div>
      <div className="flex gap-6">
        {/* 왼쪽: 온도 정책 */}
        <div className="w-1/2 bg-white border-2 border-gray-300 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Thermometer className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold">온도 관리 정책</h3>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                권장 최저 온도 (°C)
              </label>
              <input
                type="number"
                value={policies.tempMin}
                onChange={(e) => setPolicies({ ...policies, tempMin: parseFloat(e.target.value) })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-lg font-semibold"
                step="0.1"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                권장 최고 온도 (°C)
              </label>
              <input
                type="number"
                value={policies.tempMax}
                onChange={(e) => setPolicies({ ...policies, tempMax: parseFloat(e.target.value) })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-lg font-semibold"
                step="0.1"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                주의 임계치 (°C)
              </label>
              <input
                type="number"
                value={policies.tempWarningThreshold}
                onChange={(e) => setPolicies({ ...policies, tempWarningThreshold: parseFloat(e.target.value) })}
                className="w-full px-4 py-3 border-2 border-yellow-300 rounded-lg text-lg font-semibold"
                step="0.1"
              />
              <p className="text-xs text-gray-600 mt-1">이 온도를 초과하면 주의 알림이 발생합니다</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                위험 임계치 (°C)
              </label>
              <input
                type="number"
                value={policies.tempDangerThreshold}
                onChange={(e) => setPolicies({ ...policies, tempDangerThreshold: parseFloat(e.target.value) })}
                className="w-full px-4 py-3 border-2 border-red-300 rounded-lg text-lg font-semibold"
                step="0.1"
              />
              <p className="text-xs text-gray-600 mt-1">이 온도를 초과하면 위험 알림이 발생합니다</p>
            </div>
          </div>

          <div className="mt-4 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>현재 설정:</strong> 권장 범위 {policies.tempMin}~{policies.tempMax}°C | 
              주의 {policies.tempWarningThreshold}°C | 위험 {policies.tempDangerThreshold}°C
            </p>
          </div>
        </div>

        {/* 오른쪽: 알림 정책 & 유효기한 정책 */}
        <div className="w-1/2 space-y-6">
          {/* 알림 정책 */}
          <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Bell className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold">알림 정책</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  문 열림 경고 시간 (분)
                </label>
                <input
                  type="number"
                  value={policies.doorOpenWarningTime}
                  onChange={(e) => setPolicies({ ...policies, doorOpenWarningTime: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-lg font-semibold"
                />
                <p className="text-xs text-gray-600 mt-1">
                  냉장고 문이 이 시간 이상 열려있으면 알림이 발생합니다
                </p>
              </div>
            </div>
          </div>

          {/* 유효기한 정책 */}
          <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-xl font-bold">유효기한 관리 정책</h3>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  임박 기준 (일)
                </label>
                <input
                  type="number"
                  value={policies.expiryWarningDays}
                  onChange={(e) => setPolicies({ ...policies, expiryWarningDays: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 border-2 border-yellow-300 rounded-lg text-lg font-semibold"
                />
                <p className="text-xs text-gray-600 mt-1">
                  유효기한이 이 일수 이내로 남으면 임박으로 표시됩니다
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  긴급 기준 (일)
                </label>
                <input
                  type="number"
                  value={policies.expiryDangerDays}
                  onChange={(e) => setPolicies({ ...policies, expiryDangerDays: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 border-2 border-red-300 rounded-lg text-lg font-semibold"
                />
                <p className="text-xs text-gray-600 mt-1">
                  유효기한이 이 일수 이내로 남으면 긴급으로 표시됩니다
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* 저장 버튼 */}
      <div className="flex justify-end mt-6">
        <button
          onClick={handleSavePolicy}
          disabled={isSaving}
          className="flex items-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700 disabled:bg-gray-300"
        >
          <Save className="w-6 h-6" />
          {isSaving ? '저장 중...' : '정책 저장'}
        </button>
      </div>
    </div>
  );

  // 로그 탭
  const renderLogsTab = () => (
    <div className="space-y-6">
      <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gray-600 rounded-lg">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-xl font-bold">시스템 로그</h3>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-gray-50 border-2 border-gray-200 rounded-lg">
            <h4 className="font-bold mb-2">최근 활동</h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between py-2 border-b border-gray-200">
                <span>총 세션 수 (오늘)</span>
                <span className="font-bold text-blue-600">23건</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-200">
                <span>입고 세션</span>
                <span className="font-bold">8건</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-200">
                <span>출고 세션</span>
                <span className="font-bold">12건</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-200">
                <span>경고 발생</span>
                <span className="font-bold text-yellow-600">3건</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span>오류 발생</span>
                <span className="font-bold text-red-600">1건</span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-yellow-800 mb-1">최근 경고</p>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• 향정 락커 열림 시간 초과 (14:30)</li>
                  <li>• 온도 이탈 감지 (09:15)</li>
                  <li>• 유효기한 임박 약품 2건 (전체)</li>
                </ul>
              </div>
            </div>
          </div>

          <button
            className="w-full px-6 py-3 bg-gray-600 text-white rounded-lg font-bold hover:bg-gray-700"
          >
            전체 로그 조회
          </button>
        </div>
      </div>
    </div>
  );

  // 레포트 탭
  const renderReportsTab = () => (
    <div className="space-y-6">
      <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-purple-100 rounded-lg">
            <BarChart3 className="w-6 h-6 text-purple-600" />
          </div>
          <h3 className="text-xl font-bold">레포트 생성</h3>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* 재고 레포트 */}
          <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-400 transition-colors">
            <h4 className="font-bold text-lg mb-2">재고 현황 레포트</h4>
            <p className="text-sm text-gray-600 mb-4">
              현재 재고 상태, 인스턴스별/마스터별 통계, 위치별 분포
            </p>
            <button
              onClick={() => handleGenerateReport('재고 현황')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
            >
              <Download className="w-4 h-4" />
              생성
            </button>
          </div>

          {/* 유효기한 레포트 */}
          <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-orange-400 transition-colors">
            <h4 className="font-bold text-lg mb-2">유효기한 관리 레포트</h4>
            <p className="text-sm text-gray-600 mb-4">
              유효기한 임박/경과 약품, 폐기 대기 목록, 월별 폐기 통계
            </p>
            <button
              onClick={() => handleGenerateReport('유효기한 관리')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700"
            >
              <Download className="w-4 h-4" />
              생성
            </button>
          </div>

          {/* 온도 레포트 */}
          <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-green-400 transition-colors">
            <h4 className="font-bold text-lg mb-2">온도 모니터링 레포트</h4>
            <p className="text-sm text-gray-600 mb-4">
              온도 추이, 이탈 이벤트, 문 열림 로그, 월별 통계
            </p>
            <button
              onClick={() => handleGenerateReport('온도 모니터링')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700"
            >
              <Download className="w-4 h-4" />
              생성
            </button>
          </div>

          {/* 향정 약품 레포트 */}
          <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-red-400 transition-colors">
            <h4 className="font-bold text-lg mb-2">향정 약품 관리 레포트</h4>
            <p className="text-sm text-gray-600 mb-4">
              향정 약품 재고, 락커 접근 로그, 입출고 이력, 법적 보고서
            </p>
            <button
              onClick={() => handleGenerateReport('향정 약품 관리')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700"
            >
              <Download className="w-4 h-4" />
              생성
            </button>
          </div>

          {/* 인수인계 레포트 */}
          <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-purple-400 transition-colors">
            <h4 className="font-bold text-lg mb-2">인수인계 레포트</h4>
            <p className="text-sm text-gray-600 mb-4">
              담당자별 근무 시간, 인수인계 이력, 특이사항 요약
            </p>
            <button
              onClick={() => handleGenerateReport('인수인계')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700"
            >
              <Download className="w-4 h-4" />
              생성
            </button>
          </div>

          {/* 활동 로그 레포트 */}
          <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-gray-600 transition-colors">
            <h4 className="font-bold text-lg mb-2">활동 로그 레포트</h4>
            <p className="text-sm text-gray-600 mb-4">
              전체 세션 로그, 사용자별 활동, 오류/경고 분석
            </p>
            <button
              onClick={() => handleGenerateReport('활동 로그')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700"
            >
              <Download className="w-4 h-4" />
              생성
            </button>
          </div>
        </div>
      </div>

      {/* 자동 레포트 설정 */}
      <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
        <h3 className="text-lg font-bold mb-4">자동 레포트 설정</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <p className="font-semibold">일일 재고 레포트</p>
              <p className="text-xs text-gray-600">매일 23:00 자동 생성</p>
            </div>
            <button className="px-4 py-2 bg-blue-600 text-white rounded font-semibold text-sm hover:bg-blue-700">
              활성화됨
            </button>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <p className="font-semibold">주간 온도 레포트</p>
              <p className="text-xs text-gray-600">매주 월요일 09:00 자동 생성</p>
            </div>
            <button className="px-4 py-2 bg-gray-300 text-gray-700 rounded font-semibold text-sm hover:bg-gray-400">
              비활성화
            </button>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <p className="font-semibold">월간 향정 약품 레포트</p>
              <p className="text-xs text-gray-600">매월 1일 09:00 자동 생성</p>
            </div>
            <button className="px-4 py-2 bg-blue-600 text-white rounded font-semibold text-sm hover:bg-blue-700">
              활성화됨
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      {/* 상단 헤더 */}
      <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-3">
          {/* 뒤로가기 버튼 */}
          <button
            onClick={() => navigate(-1)}
            className="p-2 bg-white border-2 border-red-300 rounded-lg hover:bg-red-100 hover:border-red-400 transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-red-700" />
          </button>

          <div className="p-2 bg-red-600 rounded-lg">
            <Settings className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-xl mb-1">관리자 설정</h2>
            <p className="text-gray-600">시스템 정책, 로그 및 레포트를 관리합니다</p>
          </div>
        </div>
      </div>

      {/* 탭 */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab('policy')}
          className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-lg font-bold text-lg transition-colors ${
            activeTab === 'policy'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 border-2 border-gray-300 hover:bg-gray-50'
          }`}
        >
          <Settings className="w-6 h-6" />
          정책 관리
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-lg font-bold text-lg transition-colors ${
            activeTab === 'logs'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 border-2 border-gray-300 hover:bg-gray-50'
          }`}
        >
          <FileText className="w-6 h-6" />
          로그
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-lg font-bold text-lg transition-colors ${
            activeTab === 'reports'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 border-2 border-gray-300 hover:bg-gray-50'
          }`}
        >
          <BarChart3 className="w-6 h-6" />
          레포트
        </button>
      </div>

      {/* 탭 컨텐츠 */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'policy' && renderPolicyTab()}
        {activeTab === 'logs' && renderLogsTab()}
        {activeTab === 'reports' && renderReportsTab()}
      </div>
    </div>
  );
}
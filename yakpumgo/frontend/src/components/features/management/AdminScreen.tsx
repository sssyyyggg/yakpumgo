import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient, useQueries } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Settings, FileText, BarChart3, Save, Thermometer, Bell, Calendar, AlertTriangle, Download, ArrowLeft } from 'lucide-react';
import {
  createPolicy,
  fetchAdminLogs,
  fetchAdminLogRecentWarnings,
  fetchAdminLogSummary,
  fetchLatestPolicy,
  fetchPolicyList,
  type AdminPolicy,
  type AdminPolicyCreatePayload,
  type AdminLogEntry,
  type AdminRecentWarning,
  type AdminLogSummary,
} from '@/api/admin';
import { exportReport, type ReportCode, type ReportType } from '@/api/reports';
import { getUserById } from '@/api/user';
import { useAuth } from '@/providers/AuthProvider';

type AdminTab = 'policy' | 'logs' | 'reports';

interface PolicySettings {
  tempMin: number;
  tempMax: number;
  doorOpenWarningTime: number;
  expiryWarningDays: number;
  expiryDangerDays: number;
}

const applyPolicyToState = (policy: AdminPolicy, fallback: PolicySettings): PolicySettings => ({
  tempMin: typeof policy.tempMin === 'number' && Number.isFinite(policy.tempMin) ? policy.tempMin : fallback.tempMin,
  tempMax: typeof policy.tempMax === 'number' && Number.isFinite(policy.tempMax) ? policy.tempMax : fallback.tempMax,
  doorOpenWarningTime: fallback.doorOpenWarningTime,
  expiryWarningDays:
    typeof policy.expiryWarnDays === 'number' && Number.isFinite(policy.expiryWarnDays)
      ? policy.expiryWarnDays
      : fallback.expiryWarningDays,
  expiryDangerDays: fallback.expiryDangerDays,
});

const buildPolicyPayload = (
  policies: PolicySettings,
  latestPolicy: AdminPolicy | undefined,
  createdBy: number
): AdminPolicyCreatePayload => ({
  tempMin: policies.tempMin,
  tempMax: policies.tempMax,
  tempWaitingSeconds: latestPolicy?.tempWaitingSeconds ?? 0,
  tempRecoverySeconds: latestPolicy?.tempRecoverySeconds ?? 0,
  expiryWarnDays: latestPolicy?.expiryWarnDays ?? policies.expiryWarningDays,
  isActive: latestPolicy?.isActive ?? true,
  createdBy,
});

const formatDateTime = (value?: string) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('ko-KR');
};

const formatDateForApi = (value: Date) => {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export function AdminScreen() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<AdminTab>('policy');
  const [policies, setPolicies] = useState<PolicySettings>({
    tempMin: 2,
    tempMax: 8,
    doorOpenWarningTime: 5,
    expiryWarningDays: 30,
    expiryDangerDays: 7,
  });
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [reportStatus, setReportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [reportMessage, setReportMessage] = useState<string | null>(null);
  const [generatingReportCode, setGeneratingReportCode] = useState<ReportCode | null>(null);

  const latestPolicyQuery = useQuery({
    queryKey: ['admin', 'policies', 'latest'],
    queryFn: fetchLatestPolicy,
    onError: (error) => console.error('Latest policy fetch failed:', error),
  });

  const createPolicyMutation = useMutation({
    mutationFn: createPolicy,
    onError: (error) => console.error('Policy save failed:', error),
  });

  const isSaving = createPolicyMutation.isPending;

  const policyListQuery = useQuery({
    queryKey: ['admin', 'policies', 'list'],
    queryFn: fetchPolicyList,
    onError: (error) => console.error('Policy list fetch failed:', error),
  });

  const logSummaryQuery = useQuery({
    queryKey: ['admin', 'log', 'summary'],
    queryFn: () => fetchAdminLogSummary(formatDateForApi(new Date())),
    onError: (error) => console.error('Admin log summary fetch failed:', error),
  });

  const recentWarningsQuery = useQuery({
    queryKey: ['admin', 'log', 'recent-warnings'],
    queryFn: fetchAdminLogRecentWarnings,
    onError: (error) => console.error('Admin recent warnings fetch failed:', error),
  });

  const adminLogsQuery = useQuery({
    queryKey: ['admin', 'log', 'list'],
    queryFn: fetchAdminLogs,
    onError: (error) => console.error('Admin log list fetch failed:', error),
  });

  const reportExportMutation = useMutation({
    mutationFn: exportReport,
    onError: (error) => console.error('Report export failed:', error),
  });

  useEffect(() => {
    if (latestPolicyQuery.data) {
      setPolicies((prev) => applyPolicyToState(latestPolicyQuery.data, prev));
    }
  }, [latestPolicyQuery.data]);

  const policyLogs = policyListQuery.data ?? [];
  const sortedPolicyLogs = [...policyLogs].sort((a, b) => {
    const aTime = a.createdAt ? Date.parse(a.createdAt) : 0;
    const bTime = b.createdAt ? Date.parse(b.createdAt) : 0;
    return bTime - aTime;
  });
  const recentPolicyLogs = sortedPolicyLogs.slice(0, 10);

  const logSummary: AdminLogSummary = logSummaryQuery.data ?? {};
  const recentWarnings: AdminRecentWarning[] = recentWarningsQuery.data ?? [];
  const adminLogs: AdminLogEntry[] = adminLogsQuery.data ?? [];
  const recentAdminLogs = [...adminLogs].sort((a, b) => {
    const aTime = a.createdAt ? Date.parse(a.createdAt) : a.timestamp ? Date.parse(a.timestamp) : 0;
    const bTime = b.createdAt ? Date.parse(b.createdAt) : b.timestamp ? Date.parse(b.timestamp) : 0;
    return bTime - aTime;
  }).slice(0, 5);

  const allUserIds = Array.from(
    new Set(
      [
        ...adminLogs.map((log) => log.userId),
        ...policyLogs.map((log) => log.createdBy),
      ].filter((value): value is number => typeof value === 'number')
    )
  );
  const userQueries = useQueries({
    queries: allUserIds.map((userId) => ({
      queryKey: ['user', userId],
      queryFn: () => getUserById(userId),
      enabled: Number.isFinite(userId),
    })),
  });
  const userNameById = new Map<number, string>();
  userQueries.forEach((query, index) => {
    const userId = allUserIds[index];
    const name = query.data?.user_name || query.data?.name;
    if (userId !== undefined && name) {
      userNameById.set(userId, name);
    }
  });

  const handleSavePolicy = async () => {
    setSaveStatus('idle');
    setSaveMessage(null);
    if (!currentUser) {
      setSaveStatus('error');
      setSaveMessage('현재 사용자 정보가 없습니다. 태그 후 다시 시도해주세요.');
      return;
    }
    try {
      const payload = buildPolicyPayload(policies, latestPolicyQuery.data, currentUser.id);
      const saved = await createPolicyMutation.mutateAsync(payload);
      if (saved) {
        setPolicies((prev) => applyPolicyToState(saved, prev));
      }
      queryClient.invalidateQueries({ queryKey: ['admin', 'policies', 'latest'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'policies', 'list'] });
      setSaveStatus('success');
      setSaveMessage('정책이 저장되었습니다.');
    } catch (error) {
      const message = error instanceof Error ? error.message : '정책 저장에 실패했습니다.';
      setSaveStatus('error');
      setSaveMessage(message);
    }
  };

  const handleGenerateReport = async (label: string, code: ReportCode) => {
    setReportStatus('idle');
    setReportMessage(null);
    setGeneratingReportCode(code);
    try {
      const reportType: ReportType = 'DAILY';
      const { blob, filename } = await reportExportMutation.mutateAsync({ code, type: reportType });
      downloadBlob(blob, filename);
      setReportStatus('success');
      setReportMessage(`${label} 보고서가 다운로드되었습니다.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : '보고서 생성에 실패했습니다.';
      setReportStatus('error');
      setReportMessage(message);
    } finally {
      setGeneratingReportCode(null);
    }
  };
  // 정책 관리 탭
  const renderPolicyTab = () => (
    <div>
      {(latestPolicyQuery.isLoading || latestPolicyQuery.isError) && (
        <div className="mb-4 text-sm">
          {latestPolicyQuery.isLoading && (
            <span className="text-gray-600">최신 정책을 불러오는 중...</span>
          )}
          {latestPolicyQuery.isError && (
            <span className="text-red-600">최신 정책을 불러오지 못했습니다.</span>
          )}
        </div>
      )}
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
                최저 온도 (°C)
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
                최고 온도 (°C)
              </label>
              <input
                type="number"
                value={policies.tempMax}
                onChange={(e) => setPolicies({ ...policies, tempMax: parseFloat(e.target.value) })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-lg font-semibold"
                step="0.1"
              />
            </div>

          </div>

          <div className="mt-4 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>현재 설정:</strong> 범위 {policies.tempMin}~{policies.tempMax}°C
            </p>
          </div>
        </div>

        {/* 오른쪽: 알림 정책 & 유효기간 정책 */}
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
                  냉장고 문이 일정 시간 이상 열려있으면 알림이 발생합니다.
                </p>
              </div>
            </div>
          </div>

          {/* 유효기간 관리 정책 */}
          <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-xl font-bold">유효기간 관리 정책</h3>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  경고 기준 (일)
                </label>
                <input
                  type="number"
                  value={policies.expiryWarningDays}
                  onChange={(e) => setPolicies({ ...policies, expiryWarningDays: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 border-2 border-yellow-300 rounded-lg text-lg font-semibold"
                />
                <p className="text-xs text-gray-600 mt-1">
                  유효기간이 기준 일수 이내이면 경고로 표시됩니다.
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  위험 기준 (일)
                </label>
                <input
                  type="number"
                  value={policies.expiryDangerDays}
                  onChange={(e) => setPolicies({ ...policies, expiryDangerDays: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 border-2 border-red-300 rounded-lg text-lg font-semibold"
                />
                <p className="text-xs text-gray-600 mt-1">
                  유효기간이 기준 일수 이내이면 위험으로 표시됩니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* 저장 버튼 */}
      {saveMessage && (
        <div className="mt-4 text-right">
          <p className={`text-sm ${saveStatus === 'error' ? 'text-red-600' : 'text-green-600'}`}>
            {saveMessage}
          </p>
        </div>
      )}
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

      <div className="mt-8 bg-white border-2 border-gray-300 rounded-lg p-6">
        <h3 className="text-lg font-bold mb-4">정책 변경 로그</h3>
        {policyListQuery.isLoading && <p className="text-sm text-gray-600">정책 로그를 불러오는 중...</p>}
        {policyListQuery.isError && <p className="text-sm text-red-600">정책 로그를 불러오지 못했습니다.</p>}
        {!policyListQuery.isLoading && !policyListQuery.isError && recentPolicyLogs.length === 0 && (
          <p className="text-sm text-gray-600">정책 변경 기록이 없습니다.</p>
        )}
        {!policyListQuery.isLoading && !policyListQuery.isError && recentPolicyLogs.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-600 border-b">
                  <th className="py-2 pr-4">시간</th>
                  <th className="py-2 pr-4">최저 온도</th>
                  <th className="py-2 pr-4">최고 온도</th>
                  <th className="py-2 pr-4">작성자</th>
                  <th className="py-2">상태</th>
                </tr>
              </thead>
              <tbody>
                {recentPolicyLogs.map((log, index) => (
                  <tr key={`${log.createdAt ?? 'log'}-${index}`} className="border-b last:border-b-0">
                    <td className="py-2 pr-4">{formatDateTime(log.createdAt)}</td>
                    <td className="py-2 pr-4">
                      {typeof log.tempMin === 'number' ? `${log.tempMin}°C` : '-'}
                    </td>
                    <td className="py-2 pr-4">
                      {typeof log.tempMax === 'number' ? `${log.tempMax}°C` : '-'}
                    </td>
                    <td className="py-2 pr-4">
                      {typeof log.createdBy === 'number'
                        ? userNameById.get(log.createdBy) || `사용자 ${log.createdBy}`
                        : '-'}
                    </td>
                    <td className="py-2">
                      {typeof log.isActive === 'boolean' ? (log.isActive ? '활성' : '비활성') : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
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
                <span>총 작업 수(오늘)</span>
                <span className="font-bold text-blue-600">
                  {logSummaryQuery.isLoading ? '...' : `${logSummary.totalCount ?? 0}건`}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-200">
                <span>입고 작업</span>
                <span className="font-bold">
                  {logSummaryQuery.isLoading ? '...' : `${logSummary.inboundCount ?? 0}건`}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-200">
                <span>출고 작업</span>
                <span className="font-bold">
                  {logSummaryQuery.isLoading ? '...' : `${logSummary.outboundCount ?? 0}건`}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-200">
                <span>경고 발생</span>
                <span className="font-bold text-yellow-600">
                  {logSummaryQuery.isLoading ? '...' : `${logSummary.warningCount ?? 0}건`}
                </span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span>오류 발생</span>
                <span className="font-bold text-red-600">
                  {logSummaryQuery.isLoading ? '...' : `${logSummary.errorCount ?? 0}건`}
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-yellow-800 mb-1">최근 경고</p>
                {recentWarningsQuery.isLoading && (
                  <p className="text-sm text-yellow-700">최근 경고를 불러오는 중...</p>
                )}
                {recentWarningsQuery.isError && (
                  <p className="text-sm text-red-700">최근 경고를 불러오지 못했습니다.</p>
                )}
                {!recentWarningsQuery.isLoading && !recentWarningsQuery.isError && recentWarnings.length === 0 && (
                  <p className="text-sm text-yellow-700">최근 경고가 없습니다.</p>
                )}
                {!recentWarningsQuery.isLoading && !recentWarningsQuery.isError && recentWarnings.length > 0 && (
                  <ul className="text-sm text-yellow-700 space-y-1">
                    {recentWarnings.map((warning, index) => (
                      <li key={`${warning.message}-${index}`}>
                        {warning.message}
                        {typeof warning.startTemperature === 'number' && !warning.message.includes('°C')
                          ? ` (${warning.startTemperature.toFixed(1)}°C)`
                          : ''}
                        {warning.latestActionStatus ? ` · ${warning.latestActionStatus}` : ''}
                        {warning.occurredAt ? ` · ${formatDateTime(warning.occurredAt)}` : ''}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          <div className="p-4 bg-white border-2 border-gray-200 rounded-lg">
            <h4 className="font-bold mb-2">업무별 로그 상세</h4>
            {adminLogsQuery.isLoading && (
              <p className="text-sm text-gray-600">업무 로그를 불러오는 중...</p>
            )}
            {adminLogsQuery.isError && (
              <p className="text-sm text-red-600">업무 로그를 불러오지 못했습니다.</p>
            )}
            {!adminLogsQuery.isLoading && !adminLogsQuery.isError && recentAdminLogs.length === 0 && (
              <p className="text-sm text-gray-600">표시할 업무 로그가 없습니다.</p>
            )}
            {!adminLogsQuery.isLoading && !adminLogsQuery.isError && recentAdminLogs.length > 0 && (
              <div className="space-y-2 text-sm">
                {recentAdminLogs.map((log, index) => (
                  <div
                    key={`${log.id ?? 'log'}-${index}`}
                    className="flex items-center justify-between border-b border-gray-100 pb-2 last:border-b-0 last:pb-0"
                  >
                    <div>
                      <p className="font-semibold text-gray-800">
                        {log.action || log.event || log.title || log.message || '로그'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {log.userName ||
                          log.user ||
                          (log.userId ? userNameById.get(log.userId) || `사용자 ${log.userId}` : '알 수 없음')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">{formatDateTime(log.createdAt || log.timestamp)}</p>
                      {log.severity && (
                        <span
                          className={`inline-block mt-1 px-2 py-0.5 rounded text-xs font-semibold ${
                            log.severity.toLowerCase().includes('error')
                              ? 'bg-red-100 text-red-700'
                              : log.severity.toLowerCase().includes('warn')
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {log.severity}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => navigate('/logs')}
            className="w-full px-6 py-3 bg-gray-600 text-white rounded-lg font-bold hover:bg-gray-700"
          >
            전체 로그 조회
          </button>
        </div>
      </div>
    </div>
  );
  // 보고서 탭
  const renderReportsTab = () => (
    <div className="space-y-6">
      <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-purple-100 rounded-lg">
            <BarChart3 className="w-6 h-6 text-purple-600" />
          </div>
          <h3 className="text-xl font-bold">보고서 생성</h3>
        </div>
        {reportMessage && (
          <p className={`mb-4 text-sm ${reportStatus === 'error' ? 'text-red-600' : 'text-green-600'}`}>
            {reportMessage}
          </p>
        )}

        <div className="grid grid-cols-2 gap-4">
          {/* 재고 현황 보고서 */}
          <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-400 transition-colors">
            <h4 className="font-bold text-lg mb-2">재고 현황 보고서</h4>
            <p className="text-sm text-gray-600 mb-4">
              현재 재고 상태, 품목별 수량 통계, 위치별 분포
            </p>
            <button
              onClick={() => handleGenerateReport('재고 현황', 'INVENTORY')}
              disabled={reportExportMutation.isPending}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-blue-300"
            >
              <Download className="w-4 h-4" />
              {reportExportMutation.isPending && generatingReportCode === 'INVENTORY' ? '생성 중...' : '생성'}
            </button>
          </div>

          {/* 유효기간 관리 보고서 */}
          <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-orange-400 transition-colors">
            <h4 className="font-bold text-lg mb-2">유효기간 관리 보고서</h4>
            <p className="text-sm text-gray-600 mb-4">
              유효기간 임박/경과 약품, 폐기 예정 목록, 폐기 통계
            </p>
            <button
              onClick={() => handleGenerateReport('유효기간 관리', 'EXPIRY')}
              disabled={reportExportMutation.isPending}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 disabled:bg-orange-300"
            >
              <Download className="w-4 h-4" />
              {reportExportMutation.isPending && generatingReportCode === 'EXPIRY' ? '생성 중...' : '생성'}
            </button>
          </div>

          {/* 온도 모니터링 보고서 */}
          <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-green-400 transition-colors">
            <h4 className="font-bold text-lg mb-2">온도 모니터링 보고서</h4>
            <p className="text-sm text-gray-600 mb-4">
              온도 추이, 이상 이벤트, 문 열림 로그, 조치 통계
            </p>
            <button
              onClick={() => handleGenerateReport('온도 모니터링', 'TEMPERATURE')}
              disabled={reportExportMutation.isPending}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:bg-green-300"
            >
              <Download className="w-4 h-4" />
              {reportExportMutation.isPending && generatingReportCode === 'TEMPERATURE' ? '생성 중...' : '생성'}
            </button>
          </div>

          {/* 마약류 약품 관리 보고서 */}
          <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-red-400 transition-colors">
            <h4 className="font-bold text-lg mb-2">마약류 약품 관리 보고서</h4>
            <p className="text-sm text-gray-600 mb-4">
              마약류 약품 재고, 사용 기록 로그, 입출고 내역, 법적 보고서
            </p>
            <button
              onClick={() => handleGenerateReport('마약류 약품 관리', 'CONTROLLED')}
              disabled={reportExportMutation.isPending}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 disabled:bg-red-300"
            >
              <Download className="w-4 h-4" />
              {reportExportMutation.isPending && generatingReportCode === 'CONTROLLED' ? '생성 중...' : '생성'}
            </button>
          </div>

          {/* 인수인계 보고서 */}
          <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-purple-400 transition-colors">
            <h4 className="font-bold text-lg mb-2">인수인계 보고서</h4>
            <p className="text-sm text-gray-600 mb-4">
              담당자 교대 시간, 인수인계 내역, 특이사항 요약
            </p>
            <button
              onClick={() => handleGenerateReport('인수인계', 'HANDOVER')}
              disabled={reportExportMutation.isPending}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 disabled:bg-purple-300"
            >
              <Download className="w-4 h-4" />
              {reportExportMutation.isPending && generatingReportCode === 'HANDOVER' ? '생성 중...' : '생성'}
            </button>
          </div>

          {/* 작업 로그 보고서 */}
          <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-gray-600 transition-colors">
            <h4 className="font-bold text-lg mb-2">작업 로그 보고서</h4>
            <p className="text-sm text-gray-600 mb-4">
              전체 작업 로그, 사용자별 작업, 오류/경고 분석
            </p>
            <button
              onClick={() => handleGenerateReport('작업 로그', 'ACTIVITY')}
              disabled={reportExportMutation.isPending}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 disabled:bg-gray-400"
            >
              <Download className="w-4 h-4" />
              {reportExportMutation.isPending && generatingReportCode === 'ACTIVITY' ? '생성 중...' : '생성'}
            </button>
          </div>
        </div>
      </div>

      {/* 자동 보고서 설정 */}
      <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
        <h3 className="text-lg font-bold mb-4">자동 보고서 설정</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <p className="font-semibold">일일 재고 보고서</p>
              <p className="text-xs text-gray-600">매일 23:00 자동 생성</p>
            </div>
            <button className="px-4 py-2 bg-blue-600 text-white rounded font-semibold text-sm hover:bg-blue-700">
              설정 변경
            </button>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <p className="font-semibold">주간 온도 보고서</p>
              <p className="text-xs text-gray-600">매주 월요일 09:00 자동 생성</p>
            </div>
            <button className="px-4 py-2 bg-gray-300 text-gray-700 rounded font-semibold text-sm hover:bg-gray-400">
              비활성화
            </button>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <p className="font-semibold">월간 마약류 약품 보고서</p>
              <p className="text-xs text-gray-600">매월 1일 09:00 자동 생성</p>
            </div>
            <button className="px-4 py-2 bg-blue-600 text-white rounded font-semibold text-sm hover:bg-blue-700">
              설정 변경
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
            <p className="text-gray-600">시스템 정책, 로그 및 보고서를 관리합니다</p>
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
          보고서
        </button>
      </div>

      {/* 콘텐츠 */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'policy' && renderPolicyTab()}
        {activeTab === 'logs' && renderLogsTab()}
        {activeTab === 'reports' && renderReportsTab()}
      </div>
    </div>
  );
}





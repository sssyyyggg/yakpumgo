import { AlertCircle, Bell, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Skeleton } from '@/components/common/ui/skeleton';
import { User } from '@/providers/AuthProvider';

interface StatusBarProps {
  refrigeratorName: string;
  zone: string;
  manager: string;
  currentWorker: User | null;
  temperature: number | null;
  temperatureStatus: 'normal' | 'warning' | 'danger';
  lastCollectedAt: Date;
  pendingTasksCount: number;
  onLogout: () => void;
  isTagged: boolean;
  onHome?: () => void;
  hasTemperatureAlert?: boolean;
  onViewAlert?: () => void;
}

export function StatusBar({
  refrigeratorName,
  zone,
  manager,
  currentWorker,
  temperature,
  temperatureStatus,
  lastCollectedAt,
  pendingTasksCount,
  onLogout,
  isTagged,
  onHome,
  hasTemperatureAlert,
  onViewAlert,
}: StatusBarProps) {
  const tempColors = {
    normal: 'bg-green-500',
    warning: 'bg-yellow-500',
    danger: 'bg-red-500',
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login', { replace: true });
  };


  return (
    <header className="bg-white border-b-2 border-gray-200 shadow-sm">
      <div className="px-6 py-4">
        {/* 상단 줄: 시스템 정보 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div>
              <div className="text-xs text-gray-500 mb-0.5">현재 담당자</div>
              <div className="font-semibold">{manager}</div>
            </div>

            <div className="h-10 w-px bg-gray-300" />

            <div>
              <div className="text-xs text-gray-500 mb-0.5">현재 근무자</div>

              <div className="font-semibold">
                {currentWorker ? (
                  <span className="flex items-center gap-2">
                    {currentWorker.name}
                    <span className="text-gray-500 font-normal">({currentWorker.role})</span>
                    {isTagged && (
                      <button
                        onClick={handleLogout}
                        className="ml-2 px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded flex items-center gap-1"
                      >
                        <LogOut className="w-3 h-3" />
                        태깅 해제
                      </button>
                    )}
                  </span>
                ) : (
                  <span className="text-red-600">미태깅</span>
                )}
              </div>
            </div>
            <div className="h-10 w-px bg-gray-300" />

            <div>
              <div className="text-xs text-gray-500 mb-0.5">시스템 상태</div>
              <div
                className={`font-semibold ${
                  temperatureStatus === 'normal' ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {temperatureStatus === 'normal' ? '정상' : '주의'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div>
                <div className="text-xs text-gray-500 mb-0.5">현재 온도</div>
                <div className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${tempColors[temperatureStatus]}`} />
                  {temperature !== null ? (
                    <span className="font-bold text-lg">{temperature.toFixed(1)}°C</span>
                  ) : (
                    <Skeleton className="w-16 h-6" />
                  )}
                  {hasTemperatureAlert && (
                    <button
                      onClick={onViewAlert}
                      className={`ml-2 p-1 rounded-full animate-pulse ${
                        temperatureStatus === 'danger'
                          ? 'bg-red-600 hover:bg-red-700'
                          : 'bg-yellow-500 hover:bg-yellow-600'
                      }`}
                    >
                      <Bell className="w-4 h-4 text-white" />
                    </button>
                  )}
                </div>
              </div>

              <div className="h-10 w-px bg-gray-300" />

              <div>
                <div className="text-xs text-gray-500 mb-0.5">마지막 수집</div>
                <div className="font-mono text-sm">{formatTime(lastCollectedAt)}</div>
              </div>
            </div>

            {pendingTasksCount > 0 && (
              <>
                <div className="h-10 w-px bg-gray-300" />
                <div className="flex items-center gap-2 bg-red-50 px-3 py-2 rounded">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <div>
                    <div className="text-xs text-gray-600">미완료 업무</div>
                    <div className="font-bold text-red-600">{pendingTasksCount}건</div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
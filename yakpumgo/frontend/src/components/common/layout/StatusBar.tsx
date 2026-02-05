import { AlertCircle, Bell, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Skeleton } from "@/components/common/ui/skeleton";
import { User } from "@/providers/AuthProvider";

interface StatusBarProps {
  refrigeratorName: string;
  zone: string;
  manager: string;
  currentWorker: User | null;
  temperature: number | null;
  temperatureStatus: "normal" | "danger";
  lastCollectedAt: Date;
  pendingTasksCount: number;
  onLogout: () => void;
  isTagged: boolean;
  onHome?: () => void;
  hasTemperatureAlert?: boolean;
  onAlertClick?: () => void; // Added for modal opening
}

export function StatusBar({
  manager,
  currentWorker,
  temperature,
  temperatureStatus,
  lastCollectedAt,
  pendingTasksCount,
  onLogout,
  isTagged,
  hasTemperatureAlert,
  onAlertClick, // Added for modal opening
}: StatusBarProps) {
  const tempColors = {
    normal: "bg-green-500",
    danger: "bg-red-500",
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("ko-KR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="bg-white border-b-2 border-gray-200 shadow-sm">
      <div className="px-6 py-4">
                                                <div className="flex items-center justify-between">
                                                  <div className="flex items-center gap-6">
                                                    <div>
                                                      <div className="text-xs text-gray-500 mb-0.5">현재 담당자</div>
                                                      <div className="font-semibold">{manager}</div>
                                                    </div>
                                      
                                                    <div className="h-10 w-px bg-gray-300" />
                                      
                                                                  <div>
                                                                    <div className="text-sm text-gray-500 mb-0.5">현재 근무자</div> {/* Increased label font size */}
                                                    
                                                                    <div className="font-semibold">
                                                                      {currentWorker ? (
                                                                        <span className="flex items-center gap-2">
                                                                          <span className="text-lg">{currentWorker.name}</span> {/* Increased name font size */}
                                                                          <span className="text-gray-500 text-base font-normal"> {/* Increased role font size */}
                                                                            ({currentWorker.role})
                                                                          </span>
                                                                          {isTagged && (
                                                                            <button
                                                                              onClick={handleLogout}
                                                                              className="ml-2 px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded flex items-center gap-1"
                                                                            >
                                                                              <LogOut className="w-4 h-4" />
                                                                              태깅 해제
                                                                            </button>
                                                                          )}
                                                                        </span>
                                                                      ) : (
                                                                        <span className="text-red-600 text-lg">미태깅</span> // Increased size for "미태깅"
                                                                      )}
                                                                    </div>
                                                                  </div>                                      
                                                    <div className="h-10 w-px bg-gray-300" />
                                      
                                                    <div>
                                                      <div className="text-xs text-gray-500 mb-0.5">시스템 상태</div>
                                                      <div
                                                        className={`font-semibold ${
                                                          temperatureStatus === "normal"
                                                            ? "text-green-600"
                                                            : "text-red-600"
                                                        }`}
                                                      >
                                                        {temperatureStatus === "normal" ? "정상" : "주의"}
                                                      </div>
                                                    </div>
                                                  </div>          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div>
                <div className="text-xs text-gray-500 mb-0.5">현재 온도</div>
                <div className="flex items-center gap-2">
                  <span
                    className={`w-3 h-3 rounded-full ${tempColors[temperatureStatus]}`}
                  />
                  {temperature !== null ? (
                    <span className="font-bold text-lg">
                      {temperature.toFixed(1)}°C
                    </span>
                  ) : (
                    <Skeleton className="w-16 h-6" />
                  )}


                </div>
              </div>

              <div className="h-10 w-px bg-gray-300" />

              <div>
                <div className="text-xs text-gray-500 mb-0.5">마지막 수집</div>
                <div className="font-mono text-sm">
                  {formatTime(lastCollectedAt)}
                </div>
              </div>
            </div>

            <div
              className={`flex items-center gap-2 px-3 py-2 rounded transition-colors duration-200 cursor-pointer ${ // Added cursor-pointer
                pendingTasksCount > 0
                  ? "bg-red-500 animate-pulse-custom"
                  : "bg-gray-100" // Temporary: animate when 0 for testing. Remove ' animate-pulse-custom' to revert.
              }`}
              onClick={onAlertClick} // Added onClick handler
            >
              <AlertCircle
                className={`w-5 h-5 ${
                  pendingTasksCount > 0 ? "text-white" : "text-white"
                }`}
              />
              <div>
                <div
                  className={`text-xs ${
                    pendingTasksCount > 0 ? "text-white" : "text-white"
                  }`}
                >
                  미해결 알림
                </div>
                <div
                  className={`font-bold ${
                    pendingTasksCount > 0 ? "text-white" : "text-white"
                  }`}
                >
                  {pendingTasksCount}건
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </header>
  );
}

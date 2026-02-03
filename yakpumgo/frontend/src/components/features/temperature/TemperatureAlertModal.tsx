// src/components/features/temperature/TemperatureAlertModal.tsx
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Thermometer, Clock, X, ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { useTemperatureAlert } from "@/providers/TemperatureAlertProvider";
import { useAuth } from "@/providers/AuthProvider";

type EventType = "TEMP_HIGH" | "TEMP_LOW";
type AlertStatus = "ONGOING" | "CONFIRMED" | "RESOLVED";

const statusToKo: Record<string, string> = {
  ONGOING: "진행중",
  CONFIRMED: "확인됨",
  RESOLVED: "해결됨",
};

const getStatusLabel = (status: unknown) => {
  const key = String(status ?? "");
  return statusToKo[key] ?? key;
};

export function TemperatureAlertModal() {
  const navigate = useNavigate();
  const { isTagged } = useAuth();
  const { isOpen, alerts, close } = useTemperatureAlert();

  const [autoCloseTimer, setAutoCloseTimer] = useState(30);

  const hasAlerts = useMemo(
    () => Array.isArray(alerts) && alerts.length > 0,
    [alerts]
  );

  useEffect(() => {
    if (!isOpen || !hasAlerts) return;

    setAutoCloseTimer(30);
    const interval = setInterval(() => {
      setAutoCloseTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          close();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, hasAlerts, close]);

  if (!isOpen) return null;

  const getEventMeta = (eventType: EventType) => {
    if (eventType === "TEMP_HIGH") {
      return {
        title: "고온",
        bg: "bg-red-50",
        border: "border-red-300",
        text: "text-red-800",
        badge: "bg-red-600",
        button: "bg-red-600 hover:bg-red-700",
      };
    }
    return {
      title: "저온",
      bg: "bg-blue-50",
      border: "border-blue-300",
      text: "text-blue-800",
      badge: "bg-blue-600",
      button: "bg-blue-600 hover:bg-blue-700",
    };
  };

  const formatDuration = (seconds: number) => {
    if (!Number.isFinite(seconds) || seconds < 0) return "-";
    const mins = Math.floor(seconds / 60);
    const hrs = Math.floor(mins / 60);
    if (hrs > 0) return `${hrs}시간 ${mins % 60}분`;
    return `${mins}분`;
  };

  const headMeta = hasAlerts
    ? getEventMeta(alerts[0].event_type as EventType)
    : {
        title: "알림",
        bg: "bg-gray-50",
        border: "border-gray-300",
        text: "text-gray-800",
        badge: "bg-gray-700",
        button: "bg-gray-700 hover:bg-gray-800",
      };

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/60" onClick={close} />

      <div className="absolute inset-0 flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.15 }}
          className={`w-full max-w-3xl ${headMeta.bg} border-2 ${headMeta.border} rounded-2xl shadow-2xl overflow-hidden`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className={`flex items-center justify-between p-5 border-b ${headMeta.border}`}>
            <div className="flex items-center gap-3">
              <div className={`p-2 ${headMeta.badge} rounded-xl`}>
                <Thermometer className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className={`text-xl font-bold ${headMeta.text}`}>
                  온도 이상 알림 <span className="text-gray-700">({alerts.length}건)</span>
                </h2>
                <p className="text-sm text-gray-600">
                  {isTagged
                    ? "확인 후 조치를 입력해주세요."
                    : "열람만 가능합니다. 태깅 후 조치 입력이 가능합니다."}
                </p>
              </div>
            </div>

            <button onClick={close} className="p-2 rounded-lg hover:bg-black/5">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 max-h-[70vh] overflow-y-auto space-y-3">
            {!hasAlerts ? (
              <div className="bg-white border border-gray-300 rounded-xl p-6 text-center">
                <p className="font-bold text-gray-800 text-lg">현재 온도 알림이 없습니다</p>
                <p className="text-sm text-gray-600 mt-2">
                  이상 이벤트가 발생하면 여기에서 확인할 수 있어요.
                </p>
              </div>
            ) : (
              <>
                {alerts.map((alert) => {
                  const meta = getEventMeta(alert.event_type as EventType);

                  return (
                    <div
                      key={alert.event_id}
                      className={`bg-white border ${meta.border} rounded-xl p-4`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex items-center px-2 py-1 text-xs font-bold text-white rounded ${meta.badge}`}
                            >
                              {meta.title}
                            </span>
                            <div className={`font-bold ${meta.text} truncate`}>
                              {alert.label ?? meta.title} ·{" "}
                              {alert.start_temperature.toFixed(1)}°C
                            </div>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            상태:{" "}
                            <span className="font-semibold text-gray-700">
                              {getStatusLabel(alert.status)}
                            </span>
                          </div>
                        </div>

                        {isTagged && (
                          <button
                            onClick={() => {
                              close();
                              navigate(`/temperature/events/${alert.event_id}`);
                            }}
                            className={`shrink-0 inline-flex items-center gap-1 px-3 py-2 ${meta.button} text-white rounded-lg font-semibold text-sm`}
                          >
                            조치 입력
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <div>
                            <div className="text-xs text-gray-500">발생 시각</div>
                            <div className="font-semibold">
                              {new Date(alert.start_recorded_at).toLocaleString("ko-KR")}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-gray-500" />
                          <div>
                            <div className="text-xs text-gray-500">이탈 지속</div>
                            <div className="font-semibold">
                              {formatDuration(alert.duration_seconds)}
                            </div>
                          </div>
                        </div>
                      </div>

                      {!isTagged && (
                        <div className="mt-3 text-xs text-gray-500">
                          ※ 태깅 후에만 조치 입력이 가능합니다.
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="text-center text-sm text-gray-600 pt-2">
                  <p>
                    <span className="font-bold text-gray-800">{autoCloseTimer}초</span>{" "}
                    후 자동으로 닫힙니다
                  </p>
                </div>
              </>
            )}
          </div>

          <div className="p-5 border-t border-gray-200 bg-white/60">
            <button
              onClick={close}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 font-bold"
            >
              닫기
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

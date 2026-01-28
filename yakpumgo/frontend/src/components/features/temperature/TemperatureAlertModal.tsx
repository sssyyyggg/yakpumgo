import { useState, useEffect } from 'react';
import { AlertTriangle, Thermometer, Clock, X, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

type AlertLevel = 'warning' | 'danger';

interface TemperatureAlert {
  id: string;
  level: AlertLevel;
  currentTemp: number;
  threshold: number;
  startTime: string;
  duration: string;
  location: string;
}

interface TemperatureAlertModalProps {
  isOpen: boolean;
  alerts: TemperatureAlert[];
  onClose: () => void;
  onViewDetail: (alert: TemperatureAlert) => void;
}

export function TemperatureAlertModal({ isOpen, alerts, onClose, onViewDetail }: TemperatureAlertModalProps) {
  const [autoCloseTimer, setAutoCloseTimer] = useState(30);

  useEffect(() => {
    if (!isOpen || !alerts || alerts.length === 0) return;

    const interval = setInterval(() => {
      setAutoCloseTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, alerts]);

  if (!isOpen || !alerts || alerts.length === 0) return null;

  const getLevelColor = (level: AlertLevel) => {
    switch (level) {
      case 'warning':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-300',
          text: 'text-yellow-800',
          iconBg: 'bg-yellow-500',
          buttonBg: 'bg-yellow-600 hover:bg-yellow-700',
        };
      case 'danger':
        return {
          bg: 'bg-red-50',
          border: 'border-red-300',
          text: 'text-red-800',
          iconBg: 'bg-red-600',
          buttonBg: 'bg-red-600 hover:bg-red-700',
        };
    }
  };

  const colors = getLevelColor(alerts[0].level);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-6">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.2 }}
        className={`${colors.bg} border-4 ${colors.border} rounded-lg shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto`}
      >
        {/* 헤더 */}
        <div className={`flex items-center justify-between p-6 border-b-2 ${colors.border}`}>
          <div className="flex items-center gap-4">
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
              }}
              className={`p-3 ${colors.iconBg} rounded-lg`}
            >
              <Thermometer className="w-10 h-10 text-white" />
            </motion.div>
            <div>
              <h2 className={`text-2xl font-bold ${colors.text}`}>
                온도 위험 알림 ({alerts.length}건)
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                즉시 확인 및 조치가 필요합니다
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* 온도 알림 목록 */}
        <div className="p-6 space-y-4">
          {alerts.map((alert) => {
            const alertColors = getLevelColor(alert.level);
            return (
              <div
                key={alert.id}
                className={`bg-white border-2 ${alertColors.border} rounded-lg p-4 hover:shadow-md transition-shadow`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 ${alertColors.iconBg} rounded-lg`}>
                      <Thermometer className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className={`font-bold text-lg ${alertColors.text}`}>
                        {alert.level === 'warning' ? '주의' : '위험'} - {alert.currentTemp.toFixed(1)}°C
                      </h3>
                      <p className="text-sm text-gray-600">
                        임계치: {alert.threshold.toFixed(1)}°C
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => onViewDetail(alert)}
                    className={`flex items-center gap-1 px-4 py-2 ${alertColors.buttonBg} text-white rounded-lg font-semibold text-sm`}
                  >
                    조치 입력
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-600">발생 시각</p>
                      <p className="font-semibold">{alert.startTime}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-600">이탈 지속</p>
                      <p className="font-semibold">{alert.duration}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Thermometer className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-600">위치</p>
                      <p className="font-semibold">{alert.location}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* 자동 닫힘 안내 */}
          <div className="text-center text-sm text-gray-600 pt-4">
            <p>이 알림은 <span className="font-bold text-gray-800">{autoCloseTimer}초</span> 후 자동으로 닫힙니다</p>
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="flex gap-4 p-6 border-t-2 border-gray-300">
          <button
            onClick={onClose}
            className="flex-1 px-6 py-4 bg-white border-2 border-gray-300 rounded-lg font-bold text-lg hover:bg-gray-100"
          >
            나중에 확인
          </button>
        </div>
      </motion.div>
    </div>
  );
}
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";

// 백엔드 alerts 스키마 타입 정의
type EventType = "TEMP_HIGH" | "TEMP_LOW";
type EventStatus = "UNRESOLVED" | "RESOLVED";

export interface ActiveAlertItem {
  event_id: number;
  event_type: EventType;
  status: EventStatus;
  label: string;
  start_log_id: number;
  start_temperature: number;
  start_recorded_at: string;
  start_is_abnormal: boolean;
  duration_seconds: number;
}

export interface ActiveAlertsOut {
  active_count: number;
  alerts: ActiveAlertItem[];
}

interface TemperatureAlertContextType {
  alerts: ActiveAlertItem[];
  activeCount: number;

  isOpen: boolean;
  open: () => void;
  close: () => void;
  clear: () => void;

  // SSE가 오거나, 화면에서 수동 새로고침할 때 사용할 API
  refreshAlerts: () => Promise<void>;
  unresolvedCount: number | null;
  refreshUnresolvedCount: () => Promise<void>;
}

const TemperatureAlertContext =
  createContext<TemperatureAlertContextType | undefined>(undefined);

export const TemperatureAlertProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const baseUrl = import.meta.env.VITE_BACKEND_BASE_URL as string;

  const [alerts, setAlerts] = useState<ActiveAlertItem[]>([]);
  const [activeCount, setActiveCount] = useState(0);
  const [unresolvedCount, setUnresolvedCount] = useState<number | null>(null);

  const [isOpen, setIsOpen] = useState(false);

  const open = () => setIsOpen(true);
  const close = () => setIsOpen(false);

  const clear = () => {
    setAlerts([]);
    setActiveCount(0);
  };

  const refreshAlerts = async () => {
    const res = await fetch(`${baseUrl}/alert`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) return;

    const data = (await res.json()) as ActiveAlertsOut;
    setAlerts(data.alerts ?? []);
    setActiveCount(data.active_count ?? 0);

    // 알림이 하나라도 있으면 모달 오픈 (원치 않으면 이 줄 제거)
    if ((data.active_count ?? 0) > 0) setIsOpen(true);
  };

  const refreshUnresolvedCount = async () => {
    const res = await fetch(`${baseUrl}/alert/unresolved-count`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) return;

    const data = (await res.json()) as { unresolved_count: number };
    setUnresolvedCount(data.unresolved_count);
  };

  // 앱 최초 진입 시 1회 동기화
  useEffect(() => {
    refreshAlerts();
    refreshUnresolvedCount();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo(
    () => ({
      alerts,
      activeCount,
      isOpen,
      open,
      close,
      clear,
      refreshAlerts,
      unresolvedCount,
      refreshUnresolvedCount,
    }),
    [alerts, activeCount, isOpen, unresolvedCount]
  );

  return (
    <TemperatureAlertContext.Provider value={value}>
      {children}
    </TemperatureAlertContext.Provider>
  );
};

export const useTemperatureAlert = () => {
  const context = useContext(TemperatureAlertContext);
  if (context === undefined) {
    throw new Error(
      "useTemperatureAlert must be used within a TemperatureAlertProvider"
    );
  }
  return context;
};

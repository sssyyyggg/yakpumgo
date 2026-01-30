import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  ReactNode,
  useCallback,
} from "react";

type EventType = "TEMP_HIGH" | "TEMP_LOW";
type EventStatus = "ONGOING" | "CONFIRMED" | "RESOLVED";

export interface ActiveAlertItem {
  event_id: number;
  event_type: EventType;
  status: EventStatus;
  label: string;
  start_temperature: number;
  start_recorded_at: string;
  duration_seconds: number;
}

interface AlertContextType {
  alerts: ActiveAlertItem[];
  unresolvedCount: number;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  syncFromEvent: (openModal?: boolean) => Promise<void>;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const TemperatureAlertProvider = ({ children }: { children: ReactNode }) => {
  const baseUrl = import.meta.env.VITE_BACKEND_BASE_URL as string;

  const [alerts, setAlerts] = useState<ActiveAlertItem[]>([]);
  const [unresolvedCount, setUnresolvedCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  // 폭주 방지용 ref
  const syncingRef = useRef(false);
  const lastSyncAtRef = useRef(0);

  const fetchAlerts = useCallback(async () => {
    try {
      const res = await fetch(`${baseUrl}/alert`);
      if (!res.ok) return;
      const data = await res.json();
      setAlerts(data.alerts ?? []);
    } catch (err) {
      console.error("[alerts] fetch failed", err);
    }
  }, [baseUrl]);

  const fetchUnresolvedCount = useCallback(async () => {
    try {
      const res = await fetch(`${baseUrl}/alert/unresolved-count`);
      if (!res.ok) return;
      const data = await res.json();
      setUnresolvedCount(Number(data.unresolved_count ?? 0));
    } catch (err) {
      console.error("[alerts] unresolved-count fetch failed", err);
    }
  }, [baseUrl]);

  const syncFromEvent = useCallback(
    async (openModal: boolean = false) => {
      const now = Date.now();

      if (now - lastSyncAtRef.current < 500) {
        if (openModal) setIsOpen(true); 
        return;
      }
      if (syncingRef.current) {
        if (openModal) setIsOpen(true);
        return;
      }

      syncingRef.current = true;
      lastSyncAtRef.current = now;

      try {
        await Promise.all([fetchAlerts(), fetchUnresolvedCount()]);
        if (openModal) setIsOpen(true);
      } finally {
        syncingRef.current = false;
      }
    },
    [fetchAlerts, fetchUnresolvedCount]
  );

  useEffect(() => {
    void syncFromEvent(false);
  }, [syncFromEvent]);

  const value = useMemo(
    () => ({
      alerts,
      unresolvedCount,
      isOpen,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      syncFromEvent,
    }),
    [alerts, unresolvedCount, isOpen, syncFromEvent]
  );

  return <AlertContext.Provider value={value}>{children}</AlertContext.Provider>;
};

export const useTemperatureAlert = () => {
  const ctx = useContext(AlertContext);
  if (!ctx) throw new Error("useTemperatureAlert must be used within TemperatureAlertProvider");
  return ctx;
};

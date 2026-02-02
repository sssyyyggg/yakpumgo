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

import { fetchAlerts, fetchUnresolvedCount, type ActiveAlertItem } from "../api/alert";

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
  const [alerts, setAlerts] = useState<ActiveAlertItem[]>([]);
  const [unresolvedCount, setUnresolvedCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  // debounce control refs
  const syncingRef = useRef(false);
  const lastSyncAtRef = useRef(0);

  const loadAlerts = useCallback(async () => {
    try {
      const data = await fetchAlerts();
      setAlerts(data.alerts ?? []);
    } catch (err) {
      console.error("[alerts] fetch failed", err);
    }
  }, []);

  const loadUnresolvedCount = useCallback(async () => {
    try {
      const data = await fetchUnresolvedCount();
      setUnresolvedCount(Number(data.unresolved_count ?? 0));
    } catch (err) {
      console.error("[alerts] unresolved-count fetch failed", err);
    }
  }, []);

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
        await Promise.all([loadAlerts(), loadUnresolvedCount()]);
        if (openModal) setIsOpen(true);
      } finally {
        syncingRef.current = false;
      }
    },
    [loadAlerts, loadUnresolvedCount]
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

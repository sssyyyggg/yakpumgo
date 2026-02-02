import { ReactNode, useEffect, useRef, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchAlerts, fetchUnresolvedCount, type ActiveAlertItem } from "@/api/alert";
import { useTemperatureAlertStore } from "@/store/temperatureAlertStore";

interface AlertContextType {
  alerts: ActiveAlertItem[];
  unresolvedCount: number;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  syncFromEvent: (openModal?: boolean) => Promise<void>;
}

export const TemperatureAlertProvider = ({ children }: { children: ReactNode }) => {
  const { syncFromEvent } = useTemperatureAlert();

  useEffect(() => {
    void syncFromEvent(false);
  }, [syncFromEvent]);

  return <>{children}</>;
};

export const useTemperatureAlert = (): AlertContextType => {
  const alerts = useTemperatureAlertStore((state) => state.alerts);
  const unresolvedCount = useTemperatureAlertStore((state) => state.unresolvedCount);
  const isOpen = useTemperatureAlertStore((state) => state.isOpen);
  const open = useTemperatureAlertStore((state) => state.open);
  const close = useTemperatureAlertStore((state) => state.close);
  const setAlerts = useTemperatureAlertStore((state) => state.setAlerts);
  const setUnresolvedCount = useTemperatureAlertStore((state) => state.setUnresolvedCount);

  const syncingRef = useRef(false);
  const lastSyncAtRef = useRef(0);

  const alertsQuery = useQuery({
    queryKey: ["alerts"],
    queryFn: fetchAlerts,
    enabled: false,
    onSuccess: (data) => setAlerts(data.alerts ?? []),
    onError: (err) => console.error("[alerts] fetch failed", err),
  });

  const unresolvedQuery = useQuery({
    queryKey: ["alerts", "unresolved-count"],
    queryFn: fetchUnresolvedCount,
    enabled: false,
    onSuccess: (data) => setUnresolvedCount(Number(data.unresolved_count ?? 0)),
    onError: (err) => console.error("[alerts] unresolved-count fetch failed", err),
  });

  const syncFromEvent = useCallback(
    async (openModal: boolean = false) => {
      const now = Date.now();

      if (now - lastSyncAtRef.current < 500) {
        if (openModal) open();
        return;
      }
      if (syncingRef.current) {
        if (openModal) open();
        return;
      }

      syncingRef.current = true;
      lastSyncAtRef.current = now;

      try {
        await Promise.all([alertsQuery.refetch(), unresolvedQuery.refetch()]);
        if (openModal) open();
      } finally {
        syncingRef.current = false;
      }
    },
    [alertsQuery, unresolvedQuery, open]
  );

  return {
    alerts,
    unresolvedCount,
    isOpen,
    open,
    close,
    syncFromEvent,
  };
};

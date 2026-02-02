// src/providers/TemperatureAlertProvider.tsx
import { ReactNode, useEffect, useRef, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchAlerts, fetchUnresolvedCount, type ActiveAlertItem } from "@/api/alert";
import { useTemperatureAlertStore } from "@/store/temperatureAlertStore";

interface AlertContextType {
  alerts: ActiveAlertItem[];
  unresolvedCount: number;
  isOpen: boolean;
  open: () => void;
  close: () => void;

  /**
   * SSE 이벤트/사용자 액션에 의해 동기화가 필요할 때 호출
   * - openModal: true면 알림 모달을 오픈
   * - options.invalidateTemp24h: 홈 요약에서 "최근 24h 이벤트 총합"을 보여줄 때만 true 유지
   */
  syncFromEvent: (
    openModal?: boolean,
    options?: { invalidateTemp24h?: boolean }
  ) => Promise<void>;
}

export const TemperatureAlertProvider = ({ children }: { children: ReactNode }) => {
  const { syncFromEvent } = useTemperatureAlert();

  // 최초 1회 동기화
  useEffect(() => {
    void syncFromEvent(false, { invalidateTemp24h: true });
  }, [syncFromEvent]);

  // 10초 폴링 (탭이 숨김 상태면 skip)
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      void syncFromEvent(false, { invalidateTemp24h: true });
    }, 10000);

    return () => clearInterval(t);
  }, [syncFromEvent]);

  return <>{children}</>;
};

export const useTemperatureAlert = (): AlertContextType => {
  const qc = useQueryClient();

  const alerts = useTemperatureAlertStore((s) => s.alerts);
  const unresolvedCount = useTemperatureAlertStore((s) => s.unresolvedCount);
  const isOpen = useTemperatureAlertStore((s) => s.isOpen);

  const open = useTemperatureAlertStore((s) => s.open);
  const close = useTemperatureAlertStore((s) => s.close);

  const setAlerts = useTemperatureAlertStore((s) => s.setAlerts);
  const setUnresolvedCount = useTemperatureAlertStore((s) => s.setUnresolvedCount);

  const syncingRef = useRef(false);
  const lastSyncAtRef = useRef(0);

  const alertsQuery = useQuery({
    queryKey: ["alerts"],
    queryFn: fetchAlerts,
    enabled: false,
    retry: 1,
  });

  const unresolvedQuery = useQuery({
    queryKey: ["alerts", "unresolved-count"],
    queryFn: fetchUnresolvedCount,
    enabled: false,
    retry: 1,
  });

  const syncFromEvent = useCallback(
    async (openModal: boolean = false, options?: { invalidateTemp24h?: boolean }) => {
      const now = Date.now();

      if (now - lastSyncAtRef.current < 300) {
        if (openModal) open();
        return;
      }
      if (syncingRef.current) {
        if (openModal) open();
        return;
      }

      syncingRef.current = true;
      lastSyncAtRef.current = now;

      const invalidateTemp24h = options?.invalidateTemp24h ?? false;

      try {
        const [aRes, uRes] = await Promise.all([
          alertsQuery.refetch(),
          unresolvedQuery.refetch(),
        ]);

        // refetch 결과가 error여도 data는 없을 수 있음 → fallback
        const nextAlerts = (aRes.data?.alerts ?? []) as ActiveAlertItem[];
        const nextUnresolved = Number(uRes.data?.unresolved_count ?? 0);

        setAlerts(nextAlerts);
        setUnresolvedCount(nextUnresolved);

        if (invalidateTemp24h) {
          qc.invalidateQueries({ queryKey: ["temperature", "events", "24h"] });
        }

        // unresolved-count만 쓰는 화면이라면 이 invalidate만으로도 충분
        qc.invalidateQueries({ queryKey: ["alerts", "unresolved-count"] });

        if (openModal) open();
      } catch (err) {
        console.error("[syncFromEvent] failed", err);
        if (openModal) open();
      } finally {
        syncingRef.current = false;
      }
    },
    [alertsQuery, unresolvedQuery, open, setAlerts, setUnresolvedCount, qc]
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

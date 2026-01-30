import React, { ReactNode, useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useTemperatureAlert } from "@/providers/TemperatureAlertProvider";

let globalEventSource: EventSource | null = null;

export const SseProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { login, resetAuth } = useAuth();
  const { refreshAlerts, refreshUnresolvedCount } = useTemperatureAlert();

  useEffect(() => {
    if (globalEventSource) return;

    console.log("[SSE] SseProvider mounted");

    const url = import.meta.env.VITE_SSE_URL as string;
    const es = new EventSource(url);
    globalEventSource = es;

    es.addEventListener("USER_TAGGED", (e: MessageEvent) => {
      try {
        const payload = JSON.parse(e.data);
        const user = payload?.user;
        if (user?.id && user?.name) login(user);
      } catch {}
    });

    es.addEventListener("USER_UNTAGGED", () => {
      resetAuth();
    });

    es.addEventListener("TEMP_ALERT_STARTED", async () => {
      await refreshAlerts();
      await refreshUnresolvedCount();
    });

    es.addEventListener("error", () => {
      // 에러 나면 브라우저가 자동 재연결함
      // 여기서 close()를 해버리면 더 난리날 수 있음
      // console.error("SSE error");
    });

    return () => console.log("[SSE] SseProvider unmounted");;
  }, [login, resetAuth, refreshAlerts, refreshUnresolvedCount]);

  return <>{children}</>;
};

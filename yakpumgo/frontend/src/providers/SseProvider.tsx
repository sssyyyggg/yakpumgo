import { ReactNode, useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useTemperatureAlert } from "@/providers/TemperatureAlertProvider";
import { useRef } from "react";
import { MOCK_FLAGS } from "@/api/client";

let es: EventSource | null = null;

export const SseProvider = ({ children }: { children: ReactNode }) => {
  const { login, resetAuth } = useAuth();
  const { syncFromEvent, close } = useTemperatureAlert();
  const lastOpenedEventIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (MOCK_FLAGS.sse) {
      // API CALL: SSE /sse/events (mocked off)
      return;
    }
    if (es) return;

    es = new EventSource(import.meta.env.VITE_SSE_URL);

    es.addEventListener("USER_TAGGED", async (e: MessageEvent) => {
      try {
        const payload = JSON.parse(e.data);
        if (payload?.user) {
          login(payload.user);
          await syncFromEvent(false);
        }
      } catch (err) {
        console.error("[SSE] USER_TAGGED parse failed", err);
      }
    });

    es.addEventListener("USER_UNTAGGED", async () => {
      resetAuth();
      close();
      await syncFromEvent(false);
    });

    es.addEventListener("TEMP_ALERT_STARTED", (e: MessageEvent) => {
      try {
        const payload = JSON.parse(e.data);
        const eventId = Number(payload?.event_id ?? NaN);

        if (!Number.isNaN(eventId) && lastOpenedEventIdRef.current === eventId) return;
        if (!Number.isNaN(eventId)) lastOpenedEventIdRef.current = eventId;

        void syncFromEvent(true);
      } catch {
        void syncFromEvent(true);
      }
    });

    es.addEventListener("TEMP_ALERT_RESOLVED", () => {
      void syncFromEvent(false);
    });

    es.addEventListener("error", () => {
      console.warn("[SSE] error");
    });

    return () => {
      es?.close();
      es = null;
    };
  }, [login, resetAuth, syncFromEvent, close]);

  return <>{children}</>;
};

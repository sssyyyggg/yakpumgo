// src/providers/SseProvider.tsx
import { ReactNode, useEffect, useRef } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useTemperatureAlert } from "@/providers/TemperatureAlertProvider";

let es: EventSource | null = null;

export const SseProvider = ({ children }: { children: ReactNode }) => {
  const { login, resetAuth } = useAuth();
  const { syncFromEvent, close } = useTemperatureAlert();
  const lastOpenedEventIdRef = useRef<number | null>(null);

  // ✅ 홈 요약에서 "금일 온도 이상 발생"을 temperature/events?24h로 계속 쓸 거면 true
  //    (모두 alert 기반으로 갈 거면 false로 바꾸면 됨)
  const INVALIDATE_TEMP_24H_FOR_HOME = true;

  useEffect(() => {
    if (es) return;

    const url = import.meta.env.VITE_SSE_URL as string | undefined;

    if (!url) {
      console.error(
        "[SSE] VITE_SSE_URL is empty/undefined. Check .env and build env injection."
      );
      return;
    }

    es = new EventSource(url, { withCredentials: false });

    es.onopen = () => {
      console.info("[SSE] connected:", url);
    };

    es.onerror = (ev) => {
      console.warn("[SSE] error. readyState:", es?.readyState, ev);
    };

    es.onmessage = (e) => {
      console.debug("[SSE] message:", e.data);
    };

    es.addEventListener("USER_TAGGED", async (e: MessageEvent) => {
      try {
        const payload = JSON.parse(e.data);
        console.debug("[SSE] USER_TAGGED:", payload);

        if (payload?.user) {
          login(payload.user);
          await syncFromEvent(false, { invalidateTemp24h: INVALIDATE_TEMP_24H_FOR_HOME });
        }
      } catch (err) {
        console.error("[SSE] USER_TAGGED parse failed", err, e.data);
      }
    });

    es.addEventListener("USER_UNTAGGED", async () => {
      console.debug("[SSE] USER_UNTAGGED");
      resetAuth();
      close();
      await syncFromEvent(false, { invalidateTemp24h: INVALIDATE_TEMP_24H_FOR_HOME });
    });

    // 온도 이상 시작: 모달 오픈 + 최신화
    es.addEventListener("TEMP_ALERT_STARTED", (e: MessageEvent) => {
      try {
        const payload = JSON.parse(e.data);
        console.debug("[SSE] TEMP_ALERT_STARTED:", payload);

        const eventId = Number(payload?.event_id ?? NaN);

        // 같은 이벤트로 모달 중복 오픈 방지
        if (!Number.isNaN(eventId) && lastOpenedEventIdRef.current === eventId) return;
        if (!Number.isNaN(eventId)) lastOpenedEventIdRef.current = eventId;

        void syncFromEvent(true, { invalidateTemp24h: INVALIDATE_TEMP_24H_FOR_HOME });
      } catch (err) {
        console.warn("[SSE] TEMP_ALERT_STARTED parse failed. raw:", e.data, err);
        void syncFromEvent(true, { invalidateTemp24h: INVALIDATE_TEMP_24H_FOR_HOME });
      }
    });

    // 조치 기록됨(=action 생성됨): 모달은 열지 않고 최신화만
    es.addEventListener("TEMP_ALERT_HANDLED", (e: MessageEvent) => {
      try {
        const payload = JSON.parse(e.data);
        console.debug("[SSE] TEMP_ALERT_HANDLED:", payload);
      } catch {
        console.debug("[SSE] TEMP_ALERT_HANDLED (no payload)");
      }
      void syncFromEvent(false, { invalidateTemp24h: INVALIDATE_TEMP_24H_FOR_HOME });
    });

    // 이벤트 종료(end_log_id 기록): 모달은 열지 않고 최신화만
    es.addEventListener("TEMP_EVENT_ENDED", (e: MessageEvent) => {
      try {
        const payload = JSON.parse(e.data);
        console.debug("[SSE] TEMP_EVENT_ENDED:", payload);
      } catch {
        console.debug("[SSE] TEMP_EVENT_ENDED (no payload)");
      }
      void syncFromEvent(false, { invalidateTemp24h: INVALIDATE_TEMP_24H_FOR_HOME });
    });

    // 기존 resolved 이벤트도 최신화
    es.addEventListener("TEMP_ALERT_RESOLVED", (e: MessageEvent) => {
      try {
        const payload = JSON.parse(e.data);
        console.debug("[SSE] TEMP_ALERT_RESOLVED:", payload);
      } catch {
        console.debug("[SSE] TEMP_ALERT_RESOLVED (no payload)");
      }
      void syncFromEvent(false, { invalidateTemp24h: INVALIDATE_TEMP_24H_FOR_HOME });
    });

    es.addEventListener("error", (e) => {
      console.warn("[SSE] event:error", e);
    });

    return () => {
      es?.close();
      es = null;
      console.info("[SSE] disconnected");
    };
  }, [login, resetAuth, syncFromEvent, close]);

  return <>{children}</>;
};

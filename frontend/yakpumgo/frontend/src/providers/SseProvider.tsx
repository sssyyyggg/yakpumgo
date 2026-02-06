// src/providers/SseProvider.tsx
import { ReactNode, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useAuth } from "@/providers/AuthProvider";
import { useTemperatureAlert } from "@/providers/TemperatureAlertProvider";
import { useHandoverStore } from "@/store/handoverStore";
import { confirmHandover } from "@/api/handover";
import { useSessionStore } from "@/store/sessionStore";
import { postUntagToRpi } from "@/api/untag";

let es: EventSource | null = null;

export const SseProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();

  const { login, resetAuth, currentUser } = useAuth();
  const { syncFromEvent, close } = useTemperatureAlert();

  const lastOpenedEventIdRef = useRef<number | null>(null);
  const confirmingRef = useRef(false);

  const currentUserRef = useRef(currentUser);
  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  const INVALIDATE_TEMP_24H_FOR_HOME = true;

  useEffect(() => {
    if (es) return;

    const url = import.meta.env.VITE_SSE_URL as string | undefined;
    if (!url) {
      console.error("[SSE] VITE_SSE_URL is empty/undefined. Check .env.");
      return;
    }

    es = new EventSource(url, { withCredentials: false });

    const onOpen = () => {
      console.info("[SSE] connected:", url);
    };

    const onError = (ev: any) => {
      console.warn("[SSE] error. readyState:", es?.readyState, ev);
    };

    const onMessage = (e: MessageEvent) => {
      console.debug("[SSE] message:", e.data);
    };

    const onUserTagged = async (e: MessageEvent) => {
      try {
        const payload = JSON.parse(e.data);
        console.debug("[SSE] USER_TAGGED:", payload);

        const taggedUser = payload?.user as any;
        if (!taggedUser) return;

        const hs0 = useHandoverStore.getState();

        if (hs0.active) {
          if (!hs0.taggingArmed) {
            console.debug("[handover] USER_TAGGED ignored (not armed)");
            return;
          }

          const { consumed, error } = hs0.consumeTag(taggedUser, currentUserRef.current);

          try {
            useHandoverStore.getState().disarmTagging();
          } catch {}

          if (error) console.warn("[handover] tag error:", error);

          if (consumed) {
            const s = useHandoverStore.getState();

            // DONE → confirm (중복방지)
            if (s.step === "DONE" && s.fromUser && s.toUser && !confirmingRef.current) {
              const actor = currentUserRef.current;
              if (!actor?.id) {
                console.warn("[handover] actor_user missing. confirm aborted.");
                return;
              }

              confirmingRef.current = true;
              try {
                // 1) session 확보 (반드시 actor로 MANAGE 시작)
                const sess = useSessionStore.getState();
                let sessionId = sess.sessionId;

                if (!sessionId) {
                  await sess.start(actor.id, "MANAGE");
                  sessionId = useSessionStore.getState().sessionId;
                }
                if (!sessionId) throw new Error("session_id missing");

                // 2) tag_id 추출
                const tagIdRaw =
                  payload?.tag_id ??
                  payload?.tagId ??
                  payload?.card_uid ??
                  payload?.cardUid ??
                  taggedUser?.card_uid ??
                  taggedUser?.cardUid ??
                  null;

                const tagId = tagIdRaw ? String(tagIdRaw) : "";

                // 3) confirm payload 구성
                await confirmHandover({
                  session_id: sessionId,
                  actor_user_id: currentUserRef.current!.id,
                  from_user_id: s.fromUser!.id,
                  to_user_id: s.toUser!.id,
                  handover_id: s.handoverId,
                  tag_id: tagId,

                  scanned_barcode_ids: s.scannedBarcodeIds,
                  remaining_updates: s.remainingUpdates,

                  memo: s.memoText ?? null,
                  summary: s.reason ? `[담당자 변경] ${s.reason}` : null,

                  adjust_inbound: (s.adjustInbound ?? [])
                    .filter((x) => x.enabled)
                    .map((x) => ({
                      barcode_id: x.barcode_id,
                      item_id: x.item_id,
                      expires_at: x.expires_at ?? null,
                      remaining_percent: Math.max(
                        0,
                        Math.min(100, Math.round(Number(x.remaining_percent ?? 100)))
                      ),
                      note: x.note ?? null,
                    })),

                  adjust_outbound: (s.adjustOutbound ?? [])
                    .filter((x) => x.enabled)
                    .map((x) => ({
                      instance_id: x.instance_id,
                      quantity: Number(x.quantity ?? 1),
                      note: x.note ?? null,
                    })),

                  adjust_disposal: (s.adjustDisposal ?? [])
                    .filter((x) => x.enabled)
                    .map((x) => ({
                      instance_id: x.instance_id,
                      note: x.note ?? "유효기간 경과",
                    })),
                });

                // confirm 성공 후 세션/쿼리 정리
                useSessionStore.getState().clear();

                await queryClient.invalidateQueries({ queryKey: ["responsible"] });
                await queryClient.refetchQueries({ queryKey: ["responsible"], type: "active" });

                await queryClient.invalidateQueries({ queryKey: ["handover"] });
              } catch (err) {
                console.error("[handover] confirm failed:", err);
              } finally {
                try {
                  useHandoverStore.getState().disarmTagging();
                } catch {}
                confirmingRef.current = false;
              }
            }

            return;
          }
        }

        login(taggedUser);
        await syncFromEvent(false, { invalidateTemp24h: INVALIDATE_TEMP_24H_FOR_HOME });
      } catch (err) {
        console.error("[SSE] USER_TAGGED parse failed", err, e.data);
      }
    };

    const onUserUntagged = async (e: MessageEvent) => {
      if (useHandoverStore.getState().active) {
        console.debug("[SSE] USER_UNTAGGED ignored (handover active)");
        return;
      }
      console.debug("[SSE] USER_UNTAGGED");
      let untagUserId: number | null = null;
      try {
        const payload = JSON.parse(e.data);
        untagUserId =
          (payload?.user_id as number | undefined) ??
          (payload?.user?.id as number | undefined) ??
          null;
      } catch {}
      if (untagUserId === null) {
        untagUserId = currentUserRef.current?.id ?? null;
      }
      if (untagUserId !== null && untagUserId !== undefined) {
        void postUntagToRpi(untagUserId).catch((err) => {
          console.warn("[SSE] UNTAG HTTP failed:", err);
        });
      }
      resetAuth();
      close();
      await syncFromEvent(false, { invalidateTemp24h: INVALIDATE_TEMP_24H_FOR_HOME });
    };

    const onTempAlertStarted = (e: MessageEvent) => {
      try {
        const payload = JSON.parse(e.data);
        console.debug("[SSE] TEMP_ALERT_STARTED:", payload);

        const eventId = Number(payload?.event_id ?? NaN);
        if (!Number.isNaN(eventId) && lastOpenedEventIdRef.current === eventId) return;
        if (!Number.isNaN(eventId)) lastOpenedEventIdRef.current = eventId;

        void syncFromEvent(true, { invalidateTemp24h: INVALIDATE_TEMP_24H_FOR_HOME });
      } catch (err) {
        console.warn("[SSE] TEMP_ALERT_STARTED parse failed. raw:", e.data, err);
        void syncFromEvent(true, { invalidateTemp24h: INVALIDATE_TEMP_24H_FOR_HOME });
      }
    };

    const onTempAlertHandled = (e: MessageEvent) => {
      try {
        const payload = JSON.parse(e.data);
        console.debug("[SSE] TEMP_ALERT_HANDLED:", payload);
      } catch {
        console.debug("[SSE] TEMP_ALERT_HANDLED (no payload)");
      }
      void syncFromEvent(false, { invalidateTemp24h: INVALIDATE_TEMP_24H_FOR_HOME });
    };

    const onTempEventEnded = (e: MessageEvent) => {
      try {
        const payload = JSON.parse(e.data);
        console.debug("[SSE] TEMP_EVENT_ENDED:", payload);
      } catch {
        console.debug("[SSE] TEMP_EVENT_ENDED (no payload)");
      }
      void syncFromEvent(false, { invalidateTemp24h: INVALIDATE_TEMP_24H_FOR_HOME });
    };

    const onTempAlertResolved = (e: MessageEvent) => {
      try {
        const payload = JSON.parse(e.data);
        console.debug("[SSE] TEMP_ALERT_RESOLVED:", payload);
      } catch {
        console.debug("[SSE] TEMP_ALERT_RESOLVED (no payload)");
      }
      void syncFromEvent(false, { invalidateTemp24h: INVALIDATE_TEMP_24H_FOR_HOME });
    };

    const onGenericErrorEvent = (e: any) => {
      console.warn("[SSE] event:error", e);
    };

    // bind
    es.onopen = onOpen;
    es.onerror = onError;
    es.onmessage = onMessage;

    es.addEventListener("USER_TAGGED", onUserTagged as any);
    es.addEventListener("USER_UNTAGGED", onUserUntagged as any);

    es.addEventListener("TEMP_ALERT_STARTED", onTempAlertStarted as any);
    es.addEventListener("TEMP_ALERT_HANDLED", onTempAlertHandled as any);
    es.addEventListener("TEMP_EVENT_ENDED", onTempEventEnded as any);
    es.addEventListener("TEMP_ALERT_RESOLVED", onTempAlertResolved as any);

    es.addEventListener("error", onGenericErrorEvent as any);

    return () => {
      try {
        es?.removeEventListener("USER_TAGGED", onUserTagged as any);
        es?.removeEventListener("USER_UNTAGGED", onUserUntagged as any);

        es?.removeEventListener("TEMP_ALERT_STARTED", onTempAlertStarted as any);
        es?.removeEventListener("TEMP_ALERT_HANDLED", onTempAlertHandled as any);
        es?.removeEventListener("TEMP_EVENT_ENDED", onTempEventEnded as any);
        es?.removeEventListener("TEMP_ALERT_RESOLVED", onTempAlertResolved as any);

        es?.removeEventListener("error", onGenericErrorEvent as any);
      } catch {
        // ignore
      }

      es?.close();
      es = null;
      console.info("[SSE] disconnected");
    };
  }, [login, resetAuth, syncFromEvent, close, queryClient]);

  return <>{children}</>;
};

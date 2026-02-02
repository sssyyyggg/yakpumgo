// src/store/sessionStore.ts
import { createStore } from "./createStore";
import {
  startSession,
  fetchSessionHistory,
  type SessionMode,
  type SessionStartOut,
  type SessionHistoryItem,
} from "@/api/sessions";

interface SessionState {
  sessionId: string | null;
  startedAt: Date | null;
  mode: SessionMode | null;

  isStarting: boolean;

  start: (userId: number, mode: SessionMode) => Promise<void>;

  // 비정상 중단(뒤로가기/취소)
  forceFinish: () => void;

  // 정상 종료(커밋 이후)
  clear: () => void;
}

const toDate = (iso?: string | null) => (iso ? new Date(iso) : null);

const pickActiveSession = (items: SessionHistoryItem[], mode: SessionMode) => {
  const active = items.filter((s) => s.ended_at === null);
  return active.find((s) => s.mode === mode) ?? active[0] ?? null;
};

export const useSessionStore = createStore<SessionState>((set, get) => ({
  sessionId: null,
  startedAt: null,
  mode: null,

  isStarting: false,

  start: async (userId: number, mode: SessionMode) => {
    if (get().isStarting) return;

    set({ isStarting: true });
    try {
      const out: SessionStartOut = await startSession({ user_id: userId, mode });

      set({
        sessionId: out.session_id,
        startedAt: toDate(out.started_at),
        mode: out.mode,
        isStarting: false,
      });
      return;
    } catch (e: any) {
      // 409 → 활성 세션 recover
      const status = e?.response?.status ?? e?.status;
      if (status === 409) {
        const hist = await fetchSessionHistory({ page: 1, size: 50 });
        const active = pickActiveSession(hist.items ?? [], mode);

        if (!active) {
          set({ sessionId: null, startedAt: null, mode: null, isStarting: false });
          throw new Error("Active session recovery failed");
        }

        set({
          sessionId: active.session_id,
          startedAt: toDate(active.started_at),
          mode: active.mode,
          isStarting: false,
        });
        return;
      }

      set({ isStarting: false });
      throw e;
    }
  },

  /**
   * 비정상 종료:
   * - 서버 API 아직 없음
   * - 프론트 세션만 정리
   */
  forceFinish: () => {
    set({ sessionId: null, startedAt: null, mode: null });
  },

  clear: () => {
    set({ sessionId: null, startedAt: null, mode: null });
  },
}));

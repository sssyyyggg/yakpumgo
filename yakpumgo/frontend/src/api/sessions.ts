// src/api/sessions.ts
import { post, patch, get } from "./client";

export type SessionMode = "INBOUND" | "OUTBOUND" | "MANAGE";

export interface SessionStartIn {
  user_id: number;
  mode: SessionMode;
}

export interface SessionStartOut {
  session_id: string;
  user_id: number;
  started_at: string;
  mode: SessionMode;
}

export interface ActiveSessionOut {
  session_id: string;
  user_id: number;
  mode: SessionMode;
  started_at: string;
}

export interface SessionFinishIn {
  user_id: number;
}

export interface SessionFinishOut {
  session_id: string;
  user_id: number;
  mode: SessionMode;
  started_at: string;
  ended_at: string;
}

export interface SessionHistoryItem {
  session_id: string;
  user_id: number;
  mode: SessionMode;
  started_at: string;
  ended_at: string | null;
}

export interface SessionHistoryOut {
  total: number;
  page: number;
  size: number;
  items: SessionHistoryItem[];
}

export interface SessionHistoryQuery {
  from?: string;
  to?: string;
  page?: number;
  size?: number;
}

const buildQuery = (q: Record<string, any>) => {
  const params = new URLSearchParams();
  Object.entries(q).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return;
    params.set(k, String(v));
  });
  const qs = params.toString();
  return qs ? `?${qs}` : "";
};

export const startSession = (payload: SessionStartIn): Promise<SessionStartOut> => {
  return post<SessionStartOut>("/sessions/start", payload);
};

export const finishSession = (
  sessionId: string,
  payload: SessionFinishIn
): Promise<SessionFinishOut> => {
  return patch<SessionFinishOut>(`/sessions/${sessionId}/finish`, payload);
};

export const getSessionHistory = (query: string): Promise<SessionHistoryOut> => {
  const trimmed = (query ?? "").trim();
  const normalized =
    trimmed === "" ? "" : trimmed.startsWith("?") ? trimmed : `?${trimmed}`;
  return get<SessionHistoryOut>(`/sessions/history${normalized}`);
};

export const fetchSessionHistory = (
  query: SessionHistoryQuery = {}
): Promise<SessionHistoryOut> => {
  const qs = buildQuery({
    from: query.from,
    to: query.to,
    page: query.page ?? 1,
    size: query.size ?? 20,
  });
  return get<SessionHistoryOut>(`/sessions/history${qs}`);
};

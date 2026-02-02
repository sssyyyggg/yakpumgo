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

export const startSession = (payload: SessionStartIn): Promise<SessionStartOut> => {
  return post<SessionStartOut>("/sessions/start", payload);
};

export const finishSession = (sessionId: string, payload: SessionFinishIn): Promise<SessionFinishOut> => {
  return patch<SessionFinishOut>(`/sessions/${sessionId}/finish`, payload);
};

export const getSessionHistory = (query: string): Promise<unknown> => {
  return get<unknown>(`/sessions/history${query}`);
};

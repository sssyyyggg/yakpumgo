// frontend/src/api/sessions.ts

// ====================================================================================
// 1. 타입 정의 (Type Definitions)
// ====================================================================================

export type SessionMode = "INBOUND" | "OUTBOUND" | "MANAGE";

export interface SessionStartIn {
  user_id: number;
  mode: SessionMode;
}

export interface SessionStartOut {
  session_id: string;
  user_id: number;
  started_at: string; // ISO DateTime
  mode: SessionMode;
}

export interface SessionFinishIn {
  user_id: number;
}

export interface SessionFinishOut {
  session_id: string;
  user_id: number;
  mode: SessionMode;
  started_at: string; // ISO DateTime
  ended_at: string; // ISO DateTime
}

// ====================================================================================
// 2. API 호출 함수 (API Fetcher Functions)
// ====================================================================================

const BASE_URL = `${import.meta.env.VITE_BACKEND_BASE}/sessions`;

/**
 * API 호출을 위한 기본 래퍼 함수.
 */
async function fetchAPI<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({
        detail: { code: "UNKNOWN_ERROR", message: "Unknown error occurred" },
      }));

      // Create a more structured error
      const error: any = new Error(
        errorBody.detail?.code ||
          errorBody.detail?.message ||
          errorBody.detail ||
          `HTTP error! status: ${response.status}`
      );
      error.detail = errorBody.detail; // Attach the full detail object
      throw error;
    }

    return (await response.json()) as T;
  } catch (error) {
    console.error(`API call to ${url} failed:`, error);
    throw error;
  }
}

/**
 * 새로운 세션을 시작합니다.
 * POST /sessions/start
 */
export const startSession = (payload: SessionStartIn): Promise<SessionStartOut> => {
  return fetchAPI<SessionStartOut>("/start", {
    method: "POST",
    body: JSON.stringify(payload),
  });
};

/**
 * 지정된 세션을 종료합니다.
 * PATCH /sessions/{session_id}/finish
 */
export const finishSession = (
  sessionId: string,
  payload: SessionFinishIn
): Promise<SessionFinishOut> => {
  return fetchAPI<SessionFinishOut>(`/${sessionId}/finish`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
};

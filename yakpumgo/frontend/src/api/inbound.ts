// frontend/src/api/inbound.ts

// ====================================================================================
// 1. 타입 정의 (Type Definitions)
// 백엔드의 Pydantic 스키마를 기반으로 TypeScript 인터페이스를 정의합니다.
// ====================================================================================

export interface ValidationMessage {
  code: string;
  message: string;
  index: number;
}

export interface ValidationResult {
  ok: boolean;
  warnings: ValidationMessage[];
  errors: ValidationMessage[];
}

export interface InboundItemIn {
  barcode: string;
  expiry_date: string; // YYYY-MM-DD
  quantity: number;
  note?: string | null;
}

export interface InboundValidateIn {
  items: InboundItemIn[];
}

export interface InboundCommitIn {
  session_id: string;
  user_id: number;
  items: InboundItemIn[];
}

export interface InboundCommitInstance {
  instance_id: number;
  item_id: number;
  barcode: string;
  expiry_date: string; // YYYY-MM-DD
  quantity: number;
}

export interface InboundCommitOut {
  session_id: string;
  created_count: number;
  instances: InboundCommitInstance[];
}

export interface InboundHistorySummaryItem {
  session_id: string;
  user_id: number;
  started_at?: string; // ISODate
  ended_at?: string; // ISODate
  line_count: number;
  total_quantity: number;
  last_created_at?: string; // ISODate
}

export interface InboundHistoryListOut {
  total: number;
  page: number;
  size: number;
  items: InboundHistorySummaryItem[];
}

export interface InboundHistoryLine {
  instance_id: number;
  item_id: number;
  item_name?: string;
  unit?: string;
  barcode_id?: string;
  expires_at?: string; // ISODate
  remaining_value: number;
  note?: string;
  created_at: string; // ISODate
}

export interface InboundHistoryDetailOut {
  session_id: string;
  items: InboundHistoryLine[];
}


// ====================================================================================
// 2. API 호출 함수 (API Fetcher Functions)
// ====================================================================================

const BASE_URL = `${import.meta.env.VITE_BACKEND_BASE}/inbound`;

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
 * 입고 품목 목록의 유효성을 검사합니다.
 * POST /inbound/validate
 */
export const validateInbound = (payload: InboundValidateIn): Promise<ValidationResult> => {
  return fetchAPI<ValidationResult>('/validate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
};

/**
 * 입고를 확정(commit)합니다.
 * POST /inbound/commit
 */
export const commitInbound = (payload: InboundCommitIn): Promise<InboundCommitOut> => {
  return fetchAPI<InboundCommitOut>('/commit', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
};

/**
 * 입고 내역 목록을 조회합니다.
 * GET /inbound/history
 */
export const getInboundHistory = (params: {
  from?: string; // ISODate
  to?: string; // ISODate
  user_id?: number;
  page?: number;
  size?: number;
}): Promise<InboundHistoryListOut> => {
  const query = new URLSearchParams();
  if (params.from) query.append('from', params.from);
  if (params.to) query.append('to', params.to);
  if (params.user_id) query.append('user_id', String(params.user_id));
  if (params.page) query.append('page', String(params.page));
  if (params.size) query.append('size', String(params.size));
  
  return fetchAPI<InboundHistoryListOut>(`/history?${query.toString()}`);
};

/**
 * 특정 입고 세션의 상세 내역을 조회합니다.
 * GET /inbound/history/{session_id}
 */
export const getInboundHistoryDetail = (sessionId: string): Promise<InboundHistoryDetailOut> => {
  return fetchAPI<InboundHistoryDetailOut>(`/history/${sessionId}`);
};

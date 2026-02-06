// frontend/src/api/inbound.ts

import { buildQuery, get, post } from "./client";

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
  rawBarcode?: string;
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

const BASE_PATH = "/inbound";

const apiGet = async <T>(path: string, options?: RequestInit): Promise<T> => {
  try {
    return await get<T>(`${BASE_PATH}${path}`, options);
  } catch (error) {
    console.error(`API call to ${BASE_PATH}${path} failed:`, error);
    throw error;
  }
};

const apiPost = async <T>(path: string, payload: unknown): Promise<T> => {
  try {
    return await post<T>(`${BASE_PATH}${path}`, payload);
  } catch (error) {
    console.error(`API call to ${BASE_PATH}${path} failed:`, error);
    throw error;
  }
};

/**
 * POST /inbound/validate
 */
export const validateInbound = (payload: InboundValidateIn): Promise<ValidationResult> => {
  return apiPost<ValidationResult>("/validate", payload);
};

/**
 * POST /inbound/commit
 */
export const commitInbound = (payload: InboundCommitIn): Promise<InboundCommitOut> => {
  return apiPost<InboundCommitOut>("/commit", payload);
};

/**
 * GET /inbound/history
 */
export const getInboundHistory = (params: {
  from?: string; // ISODate
  to?: string; // ISODate
  user_id?: number;
  page?: number;
  size?: number;
}): Promise<InboundHistoryListOut> => {
  const query = buildQuery({
    from: params.from,
    to: params.to,
    user_id: params.user_id,
    page: params.page,
    size: params.size,
  });

  return apiGet<InboundHistoryListOut>(`/history${query}`);
};

/**
 * GET /inbound/history/{session_id}
 */
export const getInboundHistoryDetail = (sessionId: string): Promise<InboundHistoryDetailOut> => {
  return apiGet<InboundHistoryDetailOut>(`/history/${sessionId}`);
};

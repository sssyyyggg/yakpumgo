// src/api/schemas/discard.ts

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

// [핵심 변경] instance_id 대신 raw_barcode를 사용하도록 변경
export interface DiscardLineIn {
  raw_barcode: string; 
  quantity?: number;
  reason: string;
}

export interface DiscardValidateIn {
  lines: DiscardLineIn[];
}

export interface DiscardCommitIn {
  session_id: string;
  user_id: number;
  lines: DiscardLineIn[];
}

export interface DiscardCommitLineOut {
  instance_id: number;
  quantity: number;
  remaining_after: number;
  reason: string;
}

export interface DiscardCommitOut {
  session_id: string;
  processed_count: number;
  lines: DiscardCommitLineOut[];
}

export interface DiscardHistorySummaryItem {
  session_id: string;
  user_id: number;
  started_at?: string;
  ended_at?: string;
  line_count: number;
  total_quantity: number;
  last_disposal_at?: string;
}

export interface DiscardHistoryListOut {
  total: number;
  page: number;
  size: number;
  items: DiscardHistorySummaryItem[];
}

export interface DiscardHistoryLine {
  instance_id: number;
  item_id: number;
  item_name?: string;
  unit?: string;
  barcode_id?: string;
  expires_at?: string;
  remaining_value: number;
  note?: string;
  created_at: string;
  disposal_reason: string;
  disposal_at: string;
}

export interface DiscardHistoryDetailOut {
  session_id: string;
  items: DiscardHistoryLine[];
}
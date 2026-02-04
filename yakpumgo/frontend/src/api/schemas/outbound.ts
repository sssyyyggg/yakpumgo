// src/api/schemas/outbound.ts

export interface ValidationMessage {
  code: string;
  message: string;
  index?: number;
}

// [추가] 백엔드가 보내주는 정보
export interface ValidatedItemOut {
  raw_barcode: string;
  instance_id: number;
  remaining_value: number;
}

export interface ValidationResult {
  ok: boolean;
  warnings: ValidationMessage[];
  errors: ValidationMessage[];
  validated_items?: ValidatedItemOut[]; // [추가]
}

export interface OutboundLineIn {
  raw_barcode: string; // [필수] instance_id 대신 사용
  quantity: number;
}

export interface OutboundValidateIn {
  lines: {
    raw_barcode: string;
    quantity: number;
  }[];
}

export interface OutboundCommitIn {
  session_id: string;
  user_id: number;
  lines: OutboundLineIn[]; // [수정] items -> lines (백엔드와 이름 통일)
}

export interface OutboundCommitOut {
  session_id: string;
  processed_count: number;
  lines: any[];
}

export interface OutboundHistoryItem {
  session_id: string;
  user_id: number;
  line_count: number;
  total_quantity: number;
  last_created_at: string;
}

export interface OutboundHistoryListOut {
  items: OutboundHistoryItem[];
  total: number;
}

export interface OutboundHistoryDetailOut {
  session_id: string;
  items: any[];
}
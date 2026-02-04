// src/api/handover.ts
import { get, post } from "@/api/client";

export type HandoverStatus = "COMPLETED";

export interface HandoverListItem {
  handover_id: number;
  changed_at: string;
  from_user_id: number | null;
  from_user_name: string | null;
  to_user_id: number;
  to_user_name: string;
  total_count: number;
  controlled_count: number;
  temperature: number | null;
  memo_preview: string | null;
  pending_count: number;
}

export interface HandoverListOut {
  total: number;
  items: HandoverListItem[];
}

export interface HandoverInventoryInstance {
  barcode_id: string;
  expires_at: string;
  is_opened: boolean;
  opened_at: string | null;
  remaining_value: number;
  note: string | null;
  location: string | null;
}

export interface HandoverInventoryItem {
  item_id: number;
  item_name: string;
  unit: string; // "ML" | "EACH" | ...
  quantity: number;
  is_controlled: boolean;
  instances: HandoverInventoryInstance[];
}

export interface HandoverDetailOut {
  handover_id: number;
  status: HandoverStatus;
  changed_at: string; // ISO string
  from_user_id: number | null;
  from_user_name: string | null;
  to_user_id: number;
  to_user_name: string;
  temperature: number | null;
  total_count: number;
  controlled_count: number;
  memo: string | null;
  summary: string | null;
  pending_tasks: string[];
  inventory_items: HandoverInventoryItem[];
}

export interface FetchHandoverListParams {
  page?: number;
  size?: number;
}

export interface HandoverRemainingUpdateIn {
  barcode_id: string;
  remaining_percent: number; // 0~100
}

export interface HandoverAdjustInboundIn {
  barcode_id: string;
  item_id: number;
  remaining_percent: number; // 0~100
  expires_at?: string | null; // ISO | null
  note?: string | null;
}

export interface HandoverAdjustOutboundIn {
  instance_id: number;
  note?: string | null;
  disposal_at?: string | null;
}

export interface HandoverAdjustDisposalIn {
  instance_id: number;
  note?: string | null;
}

export interface HandoverConfirmIn {
  session_id: string;

  actor_user_id: number;
  from_user_id: number;

  handover_id: number;
  to_user_id: number;
  tag_id: string;

  scanned_barcode_ids: string[];
  remaining_updates: { barcode_id: string; remaining_percent: number }[];

  memo: string | null;
  summary: string | null;

  adjust_inbound: { barcode_id: string; item_id: number; expires_at?: string | null; remaining_percent: number; note?: string | null }[];
  adjust_outbound: { instance_id: number; quantity: number; note?: string | null }[];
  adjust_disposal: HandoverAdjustDisposalIn[];
}

export interface DiffItemOut {
  item_id: number;
  item_name: string;
  system_remaining_value: number;
  counted_remaining_value: number;
}

export interface HandoverConfirmOut {
  status: "COMPLETED";
  changed_at: string;
  check_id: number;
  diff_items: DiffItemOut[];
}

/**
 * POST /handover/confirm
 */
export async function confirmHandover(payload: HandoverConfirmIn): Promise<HandoverConfirmOut> {
  return post<HandoverConfirmOut>("/handover/confirm", payload);
}

/**
 * GET /handover?page=&size=
 */
export async function fetchHandoverList(params: FetchHandoverListParams = {}): Promise<HandoverListOut> {
  const page = params.page ?? 1;
  const size = params.size ?? 20;

  return get<HandoverListOut>(`/handover?page=${page}&size=${size}`);
}

/**
 * GET /handover/{handover_id}
 */
export async function fetchHandoverDetail(handoverId: number): Promise<HandoverDetailOut> {
  return get<HandoverDetailOut>(`/handover/${handoverId}`);
}

export interface HandoverScanValidateIn {
  barcode_id: string;
  scanned_barcode_ids: string[];
}

export interface HandoverScanValidateOut {
  status: "OK" | "DUPLICATE" | "NOT_FOUND" | "UNKNOWN";
  message?: string;

  barcode_id: string;

  item_id?: number;
  item_name?: string;
  unit?: string;
  is_controlled?: boolean;
  method?: string;

  gtin?: string;
  lot?: string;
  serial?: string;
  parsed_expires_at?: string; // ISO

  scanned_count: number;
  total_count: number;

  instance_id?: number;
  expires_at?: string | null;
  is_opened?: boolean;
  opened_at?: string | null;
  remaining_value?: number | null;
  note?: string | null;

  expiry_warn_days?: number;
  is_expired?: boolean;
  is_expiring?: boolean;
  is_disposal_pending?: boolean;
}

export interface HandoverReconcileIn {
  session_id: string;
  actor_user_id: number;
  scanned_barcode_ids: string[];
}

export interface ReconcileNotFoundOut {
  barcode_id: string;
  gtin?: string | null;
  item_id?: number | null;
  item_name?: string | null;
  unit?: string | null;
  is_controlled?: boolean | null;
  parsed_expires_at?: string | null;
  lot?: string | null;
  serial?: string | null;
}

export interface ReconcileMissingOut {
  instance_id: number;
  barcode_id: string;
  item_id: number;
  item_name: string;
  unit: string;
  expires_at?: string | null;
  remaining_value?: number | null;
  is_controlled: boolean;
}

export interface HandoverReconcileOut {
  scanned_count: number;
  system_total_count: number;
  not_found: ReconcileNotFoundOut[];
  missing: ReconcileMissingOut[];
}

/**
 * POST /handover/scan/validate
 */
export async function validateHandoverScan(payload: HandoverScanValidateIn): Promise<HandoverScanValidateOut> {
  return post<HandoverScanValidateOut>("/handover/scan/validate", payload);
}

export async function reconcileHandoverAudit(payload: HandoverReconcileIn): Promise<HandoverReconcileOut> {
  return post<HandoverReconcileOut>("/handover/audit/reconcile", payload);
}



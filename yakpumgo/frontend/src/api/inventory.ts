import { patch, get, post } from "./client";

export interface Inventory {
  instance_id: number;
  item_id: number;
  barcode_id: string | null;
  expires_at: string;
  remaining_value: number;
  note: string | null;
  is_opened: boolean;
  opened_at: string | null;

  item_name: string;
  unit: string;
  capacity: string;
  method: string;
  is_controlled: boolean;
}

export interface InventoryUpdateIn {
  remaining_value?: number;
  is_opened?: boolean;
  opened_at?: string | null;
  expires_at?: string | null;
  note?: string | null;
}

export interface InventoryUpdateOut {
  instance_id: number;
  item_id: number;
  item_name: string;
  unit: string;
  remaining_value: number;
  expires_at?: string;
  is_opened: boolean;
  opened_at?: string;
  barcode_id?: string;
  note?: string;
  is_controlled?: boolean;
  method?: string;
  is_expired?: boolean;
  is_expiring?: boolean;
  is_disposal_pending?: boolean;
}

export interface InventoryExistenceOut {
  exists: boolean;
}

export interface InventoryListItem {
  item_id: number;
  item_name: string;
  unit?: string | null;
  method?: string | null;
  total_quantity?: number | null;
  quantity?: number | null;
  remaining_value?: number | null;
  expires_at?: string | null;
  is_controlled?: boolean | null;
  disposal_pending_count?: number | null;
  opened_count?: number | null;
}

export interface InventoryListOut {
  total: number;
  items: InventoryListItem[];
  page?: number;
  size?: number;
}

export interface InventoryInstanceOut {
  instance_id: number;
  barcode_id?: string | null;
  expires_at?: string | null;
  remaining_value?: number | null;
  note?: string | null;
  is_opened?: boolean | null;
  opened_at?: string | null;
  is_controlled?: boolean | null;
  is_expired?: boolean | null;
  is_expiring?: boolean | null;
  is_disposal_pending?: boolean | null;
  location?: string | null;
}

export interface InventoryItemDetailOut {
  item_id: number;
  item_name: string;
  unit?: string | null;
  capacity?: string | null;
  method?: string | null;
  is_controlled?: boolean | null;
  total_quantity?: number | null;
  instances?: InventoryInstanceOut[];
}

export interface InventoryTimelineEvent {
  event_at: string;
  event_type: string;
  note?: string | null;
  delta?: number | null;
  remaining_value?: number | null;
  user_name?: string | null;
}

export interface InventoryTimelineOut {
  instance_id: number;
  events: InventoryTimelineEvent[];
}

export interface StocktakeCommitItemIn {
  instance_id: number;
  remaining_value: number;
}

export interface StocktakeCommitIn {
  session_id: string;
  user_id: number;
  items: StocktakeCommitItemIn[];
}

export interface StocktakeCommitOut {
  status: string;
}

const BASE_PATH = "/inventory";

export const updateInventory = (instanceId: number, payload: InventoryUpdateIn): Promise<InventoryUpdateOut> => {
  return patch<InventoryUpdateOut>(`${BASE_PATH}/${instanceId}`, payload);
};

export const lookupInventory = (instanceId: number): Promise<Inventory> => {
  return get<Inventory>(`${BASE_PATH}/instances/${instanceId}`);
};

export const checkInventoryExistence = (raw_barcode: string) => {
  return post<InventoryExistenceOut>(`${BASE_PATH}/check-existence`, { raw_barcode });
};

export const lookupInventoryByBarcode = (barcode: string): Promise<Inventory> => {
  return post<Inventory>(`${BASE_PATH}/lookup-by-barcode`, { barcode });
};

export interface FetchInventoryItemsParams {
  q?: string;
  disposalPending?: boolean;
  narcotic?: boolean;
  opened?: boolean;
  page?: number;
  size?: number;
}

export const fetchInventoryItems = (params: FetchInventoryItemsParams = {}): Promise<InventoryListOut> => {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (typeof params.disposalPending === "boolean") query.set("disposalPending", String(params.disposalPending));
  if (typeof params.narcotic === "boolean") query.set("narcotic", String(params.narcotic));
  if (typeof params.opened === "boolean") query.set("opened", String(params.opened));
  if (typeof params.page === "number") query.set("page", String(params.page));
  if (typeof params.size === "number") query.set("size", String(params.size));

  const qs = query.toString();
  return get<InventoryListOut>(`${BASE_PATH}/items${qs ? `?${qs}` : ""}`);
};

export const fetchInventoryItemDetail = (itemId: number): Promise<InventoryItemDetailOut> => {
  return get<InventoryItemDetailOut>(`${BASE_PATH}/items/${itemId}`);
};

export const fetchInventoryInstanceDetail = (instanceId: number): Promise<InventoryInstanceOut> => {
  return get<InventoryInstanceOut>(`${BASE_PATH}/instances/${instanceId}`);
};

export const fetchInventoryTimeline = (instanceId: number): Promise<InventoryTimelineOut> => {
  return get<InventoryTimelineOut>(`${BASE_PATH}/${instanceId}/timeline`);
};

export const commitStocktake = (payload: StocktakeCommitIn): Promise<StocktakeCommitOut> => {
  return post<StocktakeCommitOut>(`${BASE_PATH}/stocktake/commit`, payload);
};

export const fetchExpiredMedicinesCount = (): Promise<number> => {
  return get<number>(`${BASE_PATH}/expired-count`);
};

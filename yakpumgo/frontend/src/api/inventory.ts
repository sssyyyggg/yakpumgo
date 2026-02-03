import { patch } from "./client";

export interface InventoryUpdateIn {
  remaining_value?: number;
  is_opened?: boolean;
  opened_at?: string | null; // ISO datetime
  expires_at?: string | null; // ISO datetime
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

const BASE_PATH = "/inventory";

export const updateInventory = (instanceId: number, payload: InventoryUpdateIn): Promise<InventoryUpdateOut> => {
  return patch<InventoryUpdateOut>(`${BASE_PATH}/${instanceId}`, payload);
};

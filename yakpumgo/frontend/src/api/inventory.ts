import { patch, get } from "./client";

export interface Inventory {
  // From inventory table
  instance_id: number;
  item_id: number;
  barcode_id: string | null;
  expires_at: string;
  remaining_value: number;
  note: string | null;
  is_opened: boolean;
  opened_at: string | null;

  // Joined from item_master table
  item_name: string;
  unit: string;
  capacity: string;
  method: string;
  is_controlled: boolean;
}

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

export const lookupInventory = (instanceId: number): Promise<Inventory> => {
  return get<Inventory>(`${BASE_PATH}/instances/${instanceId}`);
};

export const lookupInventoryByBarcode = (barcode: string): Promise<Inventory> => {
  return post<Inventory>(`${BASE_PATH}/lookup-by-barcode`, { barcode });
};

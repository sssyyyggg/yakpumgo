import { get } from "./client";

export interface MediItemOut {
  item_id: number;
  item_name: string;
  unit: string;
  capacity: number;
  is_controlled: boolean;
  method: string[];
  gtin: string;
  paos_hours?: number | null;
}

export const fetchMediItemByBarcode = (barcode: string): Promise<MediItemOut> => {
  return get<MediItemOut>(`/medi/${encodeURIComponent(barcode)}`);
};

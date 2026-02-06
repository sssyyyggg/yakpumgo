// src/store/receivingStore.ts
// src/store/receivingStore.ts
import { createStore } from "./createStore";

export interface ScannedItem {
  id: string;
  barcode: string;
  rawBarcode?: string;
  rawBarcodes?: string[];
  name: string;
  unit?: string;
  capacity?: number;
  methods?: string[];
  isControlled?: boolean;
  expiryDate: string;
  quantity: number;
  note?: string | null;
  masterStatus?: "found" | "missing" | "loading";
  hasError?: boolean;
  errorMessage?: string;
  warningMessage?: string;
  instanceId?: number;
  instanceIds?: number[];
  remaining_value?: number;
  is_opened?: boolean;
  opened_at?: string;
  expires_at?: string;
  paos_hours?: number | null;
}

interface ReceivingState {
  scannedItems: ScannedItem[];
  sessionId: string | null;
  sessionStartedAt: string | null;
  setScannedItems: (
    items: ScannedItem[] | ((items: ScannedItem[]) => ScannedItem[])
  ) => void;
  setSessionId: (sessionId: string | null) => void;
  setSessionStartedAt: (startedAt: string | null) => void;
  resetSession: () => void;
}

export const useReceivingStore = createStore<ReceivingState>((set) => ({
  scannedItems: [],
  sessionId: null,
  sessionStartedAt: null,
  setScannedItems: (items) =>
    set(
      (state) => ({
        scannedItems: typeof items === "function" ? items(state.scannedItems) : items,
      }),
      false,
      "setScannedItems"
    ),
  setSessionId: (sessionId) =>
    set({ sessionId }, false, "setSessionId"),
  setSessionStartedAt: (startedAt) =>
    set({ sessionStartedAt: startedAt }, false, "setSessionStartedAt"),
  resetSession: () =>
    set(
      {
        scannedItems: [],
        sessionId: null,
        sessionStartedAt: null,
      },
      false,
      "resetSession"
    ),
}), "ReceivingStore");

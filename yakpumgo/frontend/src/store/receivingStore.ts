import { create } from 'zustand';

export interface ScannedItem {
  id: string;
  barcode: string;
  medicineName: string;
  quantity: number;
  expiryDate: string;
  isTemporary: boolean;
  
  // Optional fields, will be added as needed
  remainingPercent?: number;
  isNarcotic?: boolean;
  isExpiryWarning?: boolean;
  isExpired?: boolean;
  hasError?: boolean;
  errorMessage?: string;
  isModified?: boolean;
  lotNumber?: string;
  memo?: string;
  category?: string;
  storageTemp?: string;
  isDisposed?: boolean;
  disposalReason?: string;
  disposalMemo?: string;
  disposalBy?: string;
  note?: string | null;
}

export interface ReceivingState {
  scannedItems: ScannedItem[];
  sessionId: string | null;
  sessionStartTime: Date;
  setScannedItems: (items: ScannedItem[] | ((items: ScannedItem[]) => ScannedItem[])) => void;
  setSessionId: (sessionId: string) => void;
  resetSession: () => void;
}

export const useReceivingStore = create<ReceivingState>((set) => ({
  scannedItems: [],
  sessionId: null,
  sessionStartTime: new Date(),
  setScannedItems: (items) =>
    set(
      (state) => ({
        scannedItems: typeof items === "function" ? items(state.scannedItems) : items,
      }),
      false,
      "setScannedItems"
    ),
  setSessionId: (sessionId) => set({ sessionId }, false, "setSessionId"),
  resetSession: () =>
    set(
      {
        scannedItems: [],
        sessionId: null,
        sessionStartTime: new Date(),
      },
      false,
      "resetSession"
    ),
}));
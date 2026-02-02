import { createStore } from "./createStore";

export interface ScannedItem {
  id: string;
  barcode: string;
  medicineName: string;
  quantity: number;
  remainingPercent: number;
  expiryDate: string;
  isNarcotic: boolean;
  isExpiryWarning: boolean;
  isExpired: boolean;
  isTemporary: boolean;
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

const buildInitialItems = (): ScannedItem[] => [
  {
    id: "880123456",
    barcode: "880123456",
    medicineName: "타이레놀 500mg",
    quantity: 50,
    remainingPercent: 100,
    expiryDate: "2026-12-31",
    isNarcotic: false,
    isExpiryWarning: false,
    isExpired: false,
    isTemporary: false,
    category: "해열진통제",
    storageTemp: "2~8°C",
    lotNumber: "LOT-20250115-001",
  },
  {
    id: "880987654",
    barcode: "880987654",
    medicineName: "펜타닐 주사 100mcg",
    quantity: 10,
    remainingPercent: 100,
    expiryDate: "2025-03-15",
    isNarcotic: true,
    isExpiryWarning: true,
    isExpired: false,
    isTemporary: false,
    category: "주사제",
    storageTemp: "2~8°C",
    lotNumber: "LOT-20240801-045",
  },
  {
    id: "TEMP_ABC123",
    barcode: "TEMP_ABC123",
    medicineName: "신규약품-ABC123",
    quantity: 20,
    remainingPercent: 100,
    expiryDate: "2027-06-30",
    isNarcotic: false,
    isExpiryWarning: false,
    isExpired: false,
    isTemporary: true,
    category: "기타",
    storageTemp: "2~8°C",
  },
  {
    id: "880000001",
    barcode: "880000001",
    medicineName: "만료된약 500mg",
    quantity: 15,
    remainingPercent: 100,
    expiryDate: "2024-12-31",
    isNarcotic: false,
    isExpiryWarning: false,
    isExpired: true,
    isTemporary: false,
    category: "해열진통제",
    storageTemp: "2~8°C",
    lotNumber: "LOT-20240101-003",
  },
];

interface ReceivingState {
  scannedItems: ScannedItem[];
  sessionId: string;
  sessionStartTime: Date;
  setScannedItems: (
    items: ScannedItem[] | ((items: ScannedItem[]) => ScannedItem[])
  ) => void;
  resetSession: () => void;
}

const buildSessionId = () => `session-${Date.now()}`;

export const useReceivingStore = createStore<ReceivingState>((set) => ({
  scannedItems: buildInitialItems(),
  sessionId: buildSessionId(),
  sessionStartTime: new Date(),
  setScannedItems: (items) =>
    set(
      (state) => ({
        scannedItems: typeof items === "function" ? items(state.scannedItems) : items,
      }),
      false,
      "setScannedItems"
    ),
  resetSession: () =>
    set(
      {
        scannedItems: buildInitialItems(),
        sessionId: buildSessionId(),
        sessionStartTime: new Date(),
      },
      false,
      "resetSession"
    ),
}), "ReceivingStore");

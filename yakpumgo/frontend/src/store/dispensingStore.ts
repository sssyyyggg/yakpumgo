import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { Inventory } from '@/api/inventory';

export type DispenseMode = 'DISPENSE' | 'DISCARD';

export interface ScannedDispensingItem extends Partial<Inventory> {
  rawBarcode: string;
  mode: DispenseMode;
  quantity: number; 
  item_name: string;
  instance_id: number;
  status: 'loading' | 'valid' | 'error';
  loadingStage?: 'parsing' | 'validating' | 'fetching-master' | 'checking-expiry';
  error_message?: string;
  
  // [추가] 폐기 사유 저장 필드
  disposalReason?: string;
}

interface DispensingState {
  sessionId: string | null;
  sessionStartedAt: string | null;
  scannedItems: ScannedDispensingItem[];
  
  setSessionId: (sessionId: string) => void;
  setSessionStartedAt: (startedAt: string) => void;
  
  addItem: (item: ScannedDispensingItem) => void;
  updateItem: (rawBarcode: string, updates: Partial<ScannedDispensingItem>) => void;
  removeItem: (rawBarcode: string) => void;
  
  resetSession: () => void;
}

export const useDispensingStore = create<DispensingState>()(
  immer((set) => ({
    sessionId: null,
    sessionStartedAt: null,
    scannedItems: [],

    setSessionId: (sessionId) => set({ sessionId }),
    setSessionStartedAt: (sessionStartedAt) => set({ sessionStartedAt }),
    
    addItem: (item) => set((state) => {
      if (!state.scannedItems.some(i => i.rawBarcode === item.rawBarcode)) {
        state.scannedItems.push(item);
      }
    }),
    
    updateItem: (rawBarcode, updates) => set((state) => {
      const item = state.scannedItems.find(i => i.rawBarcode === rawBarcode);
      if (item) {
        Object.assign(item, updates);
      }
    }),
    
    removeItem: (rawBarcode) => set((state) => {
      state.scannedItems = state.scannedItems.filter(i => i.rawBarcode !== rawBarcode);
    }),
    
    resetSession: () => set({
      sessionId: null,
      sessionStartedAt: null,
      scannedItems: [],
    }),
  }))
);
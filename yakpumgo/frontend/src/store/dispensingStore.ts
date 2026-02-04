import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { Inventory } from '@/api/inventory';

export type DispenseMode = 'DISPENSE' | 'DISCARD';

import type { Inventory } from '@/api/inventory';

export type DispenseMode = 'DISPENSE' | 'DISCARD';

// This interface now represents a fully resolved item, combining details
// from both inventory and master data lookups.
export interface ScannedDispensingItem extends Partial<Inventory> {
  // Required fields for UI display and logic
  rawBarcode: string; // The full barcode string, used as the unique key
  mode: DispenseMode;
  quantity: number; 
  item_name: string; // From master data
  
  // These will be populated from inventory lookup
  instance_id: number;
  
  // UI state
  status: 'valid' | 'error'; // Simplified status
  error_message?: string;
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
      // Prevent adding duplicates based on rawBarcode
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

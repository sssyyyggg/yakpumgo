import { createStore } from "./createStore";
import type { ActiveAlertItem } from "@/api/alert";

interface TemperatureAlertState {
  alerts: ActiveAlertItem[];
  unresolvedCount: number;
  isOpen: boolean;
  setAlerts: (alerts: ActiveAlertItem[]) => void;
  setUnresolvedCount: (count: number) => void;
  open: () => void;
  close: () => void;
}

export const useTemperatureAlertStore = createStore<TemperatureAlertState>(
  (set) => ({
    alerts: [],
    unresolvedCount: 0,
    isOpen: false,
    setAlerts: (alerts) => set({ alerts }, false, "setAlerts"),
    setUnresolvedCount: (count) =>
      set({ unresolvedCount: count }, false, "setUnresolvedCount"),
    open: () => set({ isOpen: true }, false, "open"),
    close: () => set({ isOpen: false }, false, "close"),
  }),
  "TemperatureAlertStore"
);

export type { ActiveAlertItem };

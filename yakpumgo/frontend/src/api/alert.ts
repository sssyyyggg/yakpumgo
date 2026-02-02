// frontend/src/api/alert.ts

import { get } from "./client";

export type EventType = "TEMP_HIGH" | "TEMP_LOW";
export type EventStatus = "ONGOING" | "CONFIRMED" | "RESOLVED";

export interface ActiveAlertItem {
  event_id: number;
  event_type: EventType;
  status: EventStatus;
  label: string;
  start_temperature: number;
  start_recorded_at: string;
  duration_seconds: number;
}

interface AlertListResponse {
  alerts: ActiveAlertItem[];
}

interface UnresolvedCountResponse {
  unresolved_count: number;
}

export const fetchAlerts = async (): Promise<AlertListResponse> => {
  return get<AlertListResponse>("/alert");
};

export const fetchUnresolvedCount = async (): Promise<UnresolvedCountResponse> => {
  return get<UnresolvedCountResponse>("/alert/unresolved-count");
};

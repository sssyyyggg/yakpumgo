import { getJson, MOCK_FLAGS } from "@/api/client";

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

export interface AlertListResponse {
  alerts: ActiveAlertItem[];
}

export interface UnresolvedCountResponse {
  unresolved_count: number;
}

const mockAlerts: AlertListResponse = {
  alerts: [
    {
      event_id: 201,
      event_type: "TEMP_HIGH",
      status: "ONGOING",
      label: "Freezer A",
      start_temperature: 9.1,
      start_recorded_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      duration_seconds: 2700,
    },
  ],
};

const mockUnresolved: UnresolvedCountResponse = {
  unresolved_count: 1,
};

export const fetchAlerts = () => {
  if (MOCK_FLAGS.alert) return Promise.resolve(mockAlerts);
  // API CALL: GET /alert
  return getJson<AlertListResponse>("/alert");
};

export const fetchUnresolvedCount = () => {
  if (MOCK_FLAGS.alert) return Promise.resolve(mockUnresolved);
  // API CALL: GET /alert/unresolved-count
  return getJson<UnresolvedCountResponse>("/alert/unresolved-count");
};

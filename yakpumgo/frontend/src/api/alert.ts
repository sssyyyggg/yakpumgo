// frontend/src/api/alert.ts
import { get } from "./client";

export type EventType = "TEMP_HIGH" | "TEMP_LOW";
export type EventStatus = "ONGOING" | "CONFIRMED" | "RESOLVED";

export interface ActiveAlertItem {
  event_id: number;
  event_type: EventType;
  status: EventStatus;

  label: string | null;

  start_temperature: number;
  start_recorded_at: string; // ISO string
  duration_seconds: number;

  start_is_abnormal?: boolean;
  start_log_id?: number;
}

export interface AlertListResponse {
  active_count: number;
  alerts: ActiveAlertItem[];
}

export interface UnresolvedCountResponse {
  unresolved_count: number;
}

const normalizeEventType = (v: any): EventType => {
  return v === "TEMP_LOW" ? "TEMP_LOW" : "TEMP_HIGH";
};

const normalizeEventStatus = (v: any): EventStatus => {
  if (v === "CONFIRMED" || v === "RESOLVED") return v;
  return "ONGOING";
};

const normalizeAlertItem = (raw: any): ActiveAlertItem => {
  // 백엔드가 start_recorded_at / started_at 등으로 내려줄 수 있어서 fallback
  const startRecorded =
    raw?.start_recorded_at ?? raw?.started_at ?? raw?.start_at ?? "";

  return {
    event_id: Number(raw?.event_id ?? 0),
    event_type: normalizeEventType(raw?.event_type),
    status: normalizeEventStatus(raw?.status),
    label: raw?.label ?? null,

    start_temperature: Number(raw?.start_temperature ?? 0),
    start_recorded_at: String(startRecorded ?? ""),
    duration_seconds: Number(raw?.duration_seconds ?? 0),

    start_is_abnormal:
      raw?.start_is_abnormal === undefined ? undefined : Boolean(raw.start_is_abnormal),
    start_log_id:
      raw?.start_log_id === undefined ? undefined : Number(raw.start_log_id),
  };
};

export const fetchAlerts = async (): Promise<AlertListResponse> => {
  const data = await get<any>("/alert");

  const rawAlerts = Array.isArray(data?.alerts) ? data.alerts : [];
  const normalized = rawAlerts.map(normalizeAlertItem);

  return {
    active_count: Number(data?.active_count ?? normalized.length ?? 0),
    alerts: normalized,
  };
};

export const fetchUnresolvedCount = async (): Promise<UnresolvedCountResponse> => {
  const data = await get<any>("/alert/unresolved-count");
  return {
    unresolved_count: Number(data?.unresolved_count ?? 0),
  };
};

// src/api/temperatureAction.ts
import { get, post } from "@/api/client";

export type ActionType = "DOOR" | "CALL" | "NO_ACTION";
export type ActionStatus = "ONGOING" | "CONFIRMED" | "RESOLVED";

export type TemperatureActionType = ActionType;
export type TemperatureActionStatus = ActionStatus;

export interface TemperatureActionOut {
  action_id: number;
  event_id: number;
  session_id: string;
  user_id: number;
  action_type: ActionType;
  action_note: string | null;
  action_at: string;
  status: ActionStatus;
}

export type TemperatureEventType = "TEMP_HIGH" | "TEMP_LOW";

export interface TemperatureEventDetailOut {
  event?: any;
  event_id?: number;
  event_type?: TemperatureEventType;

  started_at?: string;
  ended_at?: string | null;
  actions?: TemperatureActionOut[];
}

export interface TemperatureEventLatestOut {
  event_id: number;
  event_type: TemperatureEventType;
  started_at?: string;
}

export async function createTemperatureAction(
  event_id: number,
  payload: {
    session_id: string;
    user_id: number;
    action_type: ActionType;
    action_note?: string | null;
    status: ActionStatus;
    action_at?: string;
  }
): Promise<TemperatureActionOut> {
  const { action_at, ...rest } = payload;

  return await post<TemperatureActionOut>(`/temperature/events/${event_id}/actions`, {
    event_id,
    ...rest,
  });
}

export async function createTemperatureEventAction(params: {
  event_id: number;
  session_id: string;
  user_id: number;
  action_type: ActionType;
  action_note?: string | null;
  status?: ActionStatus;
}): Promise<TemperatureActionOut> {
  const { event_id, status, ...rest } = params;
  return await createTemperatureAction(event_id, {
    ...rest,
    status: status ?? "CONFIRMED",
  });
}

export async function confirmTemperatureEventAction(params: {
  event_id: number;
  session_id: string;
  user_id: number;
  action_type: ActionType;
  action_note?: string | null;
}) {
  return await createTemperatureAction(params.event_id, {
    session_id: params.session_id,
    user_id: params.user_id,
    action_type: params.action_type,
    action_note: params.action_note ?? null,
    status: "CONFIRMED",
  });
}

export async function fetchTemperatureEventDetail(event_id: number): Promise<TemperatureEventDetailOut> {
  return await get<TemperatureEventDetailOut>(`/temperature/events/${event_id}`);
}

export async function fetchLatestTemperatureEvent(): Promise<TemperatureEventLatestOut> {
  return await get<TemperatureEventLatestOut>("/temperature/events/latest");
}

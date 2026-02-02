// src/api/temperatureAction.ts
import { get, post } from "@/api/client";

/** 화면에서 쓰는 이름 유지 */
export type ActionType = "DOOR" | "CALL" | "NO_ACTION";
export type ActionStatus = "ONGOING" | "CONFIRMED" | "RESOLVED";

/** (기존 이름도 남겨서 다른 파일 깨지지 않게) */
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
  // ⚠️ 너 화면에서는 d.event 를 쓰고 있어서 실제 백엔드 응답이 { event: ... } 형태일 수 있음.
  // 기존 너 코드(detailQuery.data.event)를 살리려면 아래처럼 "느슨하게" 처리하는 게 안전함.
  event?: any;

  // 혹시 백엔드가 평평한 구조로 주면 이것도 대응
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

/**
 * ✅ 화면 코드와 동일한 시그니처:
 * createTemperatureAction(eid, payload)
 *
 * 백엔드: POST /temperature/events/{event_id}/actions
 * body: session_id, user_id, action_type, action_note, status
 *
 * ⚠️ action_at은 백엔드 스키마에 없을 가능성이 커서 기본적으로 안 보냄.
 *    (보내고 싶으면 payload에 포함되어도 제거해서 보냄)
 */
export async function createTemperatureAction(
  event_id: number,
  payload: {
    session_id: string;
    user_id: number;
    action_type: ActionType;
    action_note?: string | null;
    status: ActionStatus;
    action_at?: string; // 화면에서 보내더라도 서버엔 안 보냄(호환성)
  }
): Promise<TemperatureActionOut> {
  const { action_at, ...rest } = payload;

  return await post<TemperatureActionOut>(`/temperature/events/${event_id}/actions`, {
    // 백엔드가 body.event_id를 요구하는 경우 대비
    event_id,
    ...rest,
  });
}

/** 기존에 내가 만들었던 형태를 쓰는 곳이 있을 수 있으니 유지 */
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

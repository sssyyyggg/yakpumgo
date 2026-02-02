// frontend/src/api/temperature.ts

import { buildQuery, get } from "./client";

export type RangeType = "24h" | "7d";

export interface TemperatureLatest {
  temp_log_id: number;
  temperature: number;
  recorded_at: string; // ISODate string
  is_abnormal: boolean;
}

export interface TemperatureTrendPoint {
  bucket_start: string; // ISODate string
  avg_temperature: number;
  min_temperature: number;
  max_temperature: number;
  has_abnormal: boolean;
}

export interface TemperatureTrend {
  range: RangeType;
  bucket_seconds: number;
  points: TemperatureTrendPoint[];
}

export interface LastAction {
  user_name: string | null;
  action_note: string | null;
  action_at: string | null; // ISODate string
  status: string | null;
}

export interface TemperatureEvent {
  event_id: number;
  event_type: string;
  status: "UNRESOLVED" | "RESOLVED";
  started_at: string; // ISODate string
  ended_at: string | null; // ISODate string
  duration_seconds: number;
  max_temperature: number | null;
  min_temperature: number | null;
  last_action: LastAction | null;
}

export interface TemperatureEvents {
  total: number;
  unresolved_count: number;
  events: TemperatureEvent[];
}

const BASE_PATH = "/temperature";

const apiGet = async <T>(path: string): Promise<T> => {
  try {
    return await get<T>(`${BASE_PATH}${path}`);
  } catch (error) {
    console.error(`API call to ${BASE_PATH}${path} failed:`, error);
    throw error;
  }
};

/**
 * GET /temperature/latest
 */
export const fetchLatestTemperature = (): Promise<TemperatureLatest> => {
  return apiGet<TemperatureLatest>("/latest");
};

/**
 * GET /temperature/trend
 */
export const fetchTemperatureTrend = (range: RangeType): Promise<TemperatureTrend> => {
  const query = buildQuery({ range });
  return apiGet<TemperatureTrend>(`/trend${query}`);
};

/**
 * GET /temperature/events
 */
export const fetchTemperatureEvents = (range: RangeType): Promise<TemperatureEvents> => {
  const query = buildQuery({ range });
  return apiGet<TemperatureEvents>(`/events${query}`);
};

import { getJson, MOCK_FLAGS } from "@/api/client";

export type RangeType = "24h" | "7d";

export interface TemperatureLatest {
  temp_log_id: number;
  temperature: number;
  recorded_at: string;
  is_abnormal: boolean;
}

export interface TemperatureTrendPoint {
  bucket_start: string;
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
  action_at: string | null;
  status: string | null;
}

export interface TemperatureEvent {
  event_id: number;
  event_type: string;
  status: "UNRESOLVED" | "RESOLVED";
  started_at: string;
  ended_at: string | null;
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

const nowIso = () => new Date().toISOString();

const mockLatestTemperature: TemperatureLatest = {
  temp_log_id: 101,
  temperature: 5.4,
  recorded_at: nowIso(),
  is_abnormal: false,
};

const mockTrend = (range: RangeType): TemperatureTrend => {
  const points =
    range === "24h"
      ? Array.from({ length: 24 }, (_, idx) => ({
          bucket_start: new Date(Date.now() - (23 - idx) * 3600 * 1000).toISOString(),
          avg_temperature: 4 + Math.sin(idx / 3) * 1.2,
          min_temperature: 3.2,
          max_temperature: 6.1,
          has_abnormal: idx === 7,
        }))
      : Array.from({ length: 7 }, (_, idx) => ({
          bucket_start: new Date(Date.now() - (6 - idx) * 24 * 3600 * 1000).toISOString(),
          avg_temperature: 4.8 + Math.cos(idx / 2) * 0.8,
          min_temperature: 3.5,
          max_temperature: 6.3,
          has_abnormal: idx === 2,
        }));

  return {
    range,
    bucket_seconds: range === "24h" ? 3600 : 86400,
    points,
  };
};

const mockEvents: TemperatureEvents = {
  total: 2,
  unresolved_count: 1,
  events: [
    {
      event_id: 301,
      event_type: "TEMP_HIGH",
      status: "UNRESOLVED",
      started_at: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      ended_at: null,
      duration_seconds: 3600,
      max_temperature: 9.2,
      min_temperature: null,
      last_action: null,
    },
    {
      event_id: 300,
      event_type: "TEMP_LOW",
      status: "RESOLVED",
      started_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      ended_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      duration_seconds: 3600,
      max_temperature: null,
      min_temperature: 1.4,
      last_action: {
        user_name: "Mock User",
        action_note: "Checked the freezer door.",
        action_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        status: "RESOLVED",
      },
    },
  ],
};

export const fetchLatestTemperature = (): Promise<TemperatureLatest> => {
  if (MOCK_FLAGS.temperature) return Promise.resolve(mockLatestTemperature);
  // API CALL: GET /temperature/latest
  return getJson<TemperatureLatest>("/temperature/latest");
};

export const fetchTemperatureTrend = (range: RangeType): Promise<TemperatureTrend> => {
  if (MOCK_FLAGS.temperature) return Promise.resolve(mockTrend(range));
  // API CALL: GET /temperature/trend?range={range}
  return getJson<TemperatureTrend>(`/temperature/trend?range=${range}`);
};

export const fetchTemperatureEvents = (range: RangeType): Promise<TemperatureEvents> => {
  if (MOCK_FLAGS.temperature) return Promise.resolve(mockEvents);
  // API CALL: GET /temperature/events?range={range}
  return getJson<TemperatureEvents>(`/temperature/events?range=${range}`);
};

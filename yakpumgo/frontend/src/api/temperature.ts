// frontend/src/api/temperature.ts

// ====================================================================================
// 1. 타입 정의 (Type Definitions)
// 백엔드의 Pydantic 스키마를 기반으로 TypeScript 인터페이스를 정의합니다.
// ====================================================================================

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


// ====================================================================================
// 2. API 호출 함수 (API Fetcher Functions)
// ====================================================================================

const BASE_URL = `${import.meta.env.VITE_BACKEND_BASE}/temperature`;

/**
 * API 호출을 위한 기본 래퍼 함수.
 * @param endpoint 호출할 엔드포인트
 * @param options fetch 함수의 옵션
 * @returns Promise<T>
 */
async function fetchAPI<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      // 서버에서 에러 응답이 온 경우
      const errorBody = await response.json().catch(() => ({ detail: 'Unknown error occurred' }));
      throw new Error(errorBody.detail || `HTTP error! status: ${response.status}`);
    }

    return await response.json() as T;
  } catch (error) {
    // 네트워크 에러 또는 JSON 파싱 에러
    console.error(`API call to ${url} failed:`, error);
    throw error;
  }
}

/**
 * 최신 온도 정보를 가져옵니다.
 * GET /temperature/latest
 */
export const fetchLatestTemperature = (): Promise<TemperatureLatest> => {
  return fetchAPI<TemperatureLatest>('/latest');
};

/**
 * 주어진 기간 동안의 온도 추이 데이터를 가져옵니다.
 * GET /temperature/trend
 * @param range '24h' 또는 '7d'
 */
export const fetchTemperatureTrend = (range: RangeType): Promise<TemperatureTrend> => {
  return fetchAPI<TemperatureTrend>(`/trend?range=${range}`);
};

/**
 * 주어진 기간 동안의 온도 이벤트 목록을 가져옵니다.
 * GET /temperature/events
 * @param range '24h' 또는 '7d'
 */
export const fetchTemperatureEvents = (range: RangeType): Promise<TemperatureEvents> => {
  return fetchAPI<TemperatureEvents>(`/events?range=${range}`);
};

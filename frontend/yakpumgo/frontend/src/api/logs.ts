// frontend/src/api/logs.ts

import { get, buildQuery } from "./client";

export interface UnifiedLogEntry {
  id?: string;
  type?: string;
  occurredAt?: string;
  title?: string;
  userName?: string;
  logLevel?: string;
  detail?: string;
  summary?: string;
}

export type FetchLogsOptions = {
  range_days?: number;
  mode?: string;
  page?: number;
  size?: number;
};

const toNumber = (value: unknown): number | undefined => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
};

const toString = (value: unknown): string | undefined => {
  if (typeof value === "string" && value.trim().length > 0) return value;
  if (typeof value === "number") return String(value);
  return undefined;
};

const pick = <T>(rec: Record<string, unknown>, keys: string[], parser: (v: unknown) => T | undefined) => {
  for (const k of keys) {
    const parsed = parser(rec[k]);
    if (parsed !== undefined) return parsed;
  }
  return undefined;
};

const normalizeList = (raw: unknown): UnifiedLogEntry[] => {
  if (!raw || typeof raw !== "object") return [];
  const record = raw as Record<string, unknown>;
  const list = Array.isArray(record.logs) ? record.logs : Array.isArray(record.data) ? record.data : undefined;
  if (!Array.isArray(list)) return [];
  return list.map((item) => {
    const r = (item as Record<string, unknown>) ?? {};
    return {
      id: pick(r, ["id"], toString),
      type: pick(r, ["type"], toString),
      occurredAt: pick(r, ["occurred_at", "occurredAt"], toString),
      title: pick(r, ["title"], toString),
      userName: pick(r, ["user_name"], toString),
      logLevel: pick(r, ["log_level"], toString),
      detail: pick(r, ["detail"], toString),
      summary: pick(r, ["summary"], toString),
    } as UnifiedLogEntry;
  });
};

export const fetchLogs = async (opts?: FetchLogsOptions): Promise<UnifiedLogEntry[]> => {
  const params: Record<string, string | number | undefined> = {};
  if (opts?.range_days !== undefined) params.range_days = opts.range_days;
  if (opts?.mode !== undefined) params.mode = opts.mode;
  if (opts?.page !== undefined) params.page = opts.page;
  if (opts?.size !== undefined) params.size = opts.size;

  const query = buildQuery(params);

  try {
      const res = await get<unknown>(`/logs${query}`);
      return normalizeList(res);
  } catch (err) {
      throw err;
  }
};

export default fetchLogs;

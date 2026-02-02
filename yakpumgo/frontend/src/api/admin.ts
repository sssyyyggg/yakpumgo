// frontend/src/api/admin.ts

import { buildQuery, get, post } from "./client";

export interface AdminPolicy {
  policyId?: number;
  tempMin?: number;
  tempMax?: number;
  tempWaitingSeconds?: number;
  tempRecoverySeconds?: number;
  expiryWarnDays?: number;
  isActive?: boolean;
  createdBy?: number;
  createdAt?: string;
}

export interface AdminPolicyCreatePayload {
  tempMin: number;
  tempMax: number;
  tempWaitingSeconds: number;
  tempRecoverySeconds: number;
  expiryWarnDays: number;
  isActive: boolean;
  createdBy: number;
}

export interface AdminLogSummary {
  totalCount?: number;
  inboundCount?: number;
  outboundCount?: number;
  warningCount?: number;
  errorCount?: number;
}

export interface AdminRecentWarning {
  message: string;
  occurredAt?: string;
  eventType?: string;
  startTemperature?: number;
  latestActionStatus?: string;
}

export interface AdminLogEntry {
  id?: number | string;
  sessionId?: number | string;
  sessionType?: string;
  workType?: string;
  logType?: string;
  category?: string;
  eventType?: string;
  action?: string;
  event?: string;
  title?: string;
  message?: string;
  detail?: string;
  note?: string;
  content?: string;
  description?: string;
  severity?: string;
  createdAt?: string;
  timestamp?: string;
  occurredAt?: string;
  userId?: number;
  userName?: string;
  user?: string;
  medicine?: string;
  medicineName?: string;
  itemName?: string;
  policyId?: number;
  isActive?: boolean;
}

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
  return undefined;
};

const toBoolean = (value: unknown): boolean | undefined => {
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  return undefined;
};

const pickValue = <T>(record: Record<string, unknown>, keys: string[], parser: (value: unknown) => T | undefined) => {
  for (const key of keys) {
    const parsed = parser(record[key]);
    if (parsed !== undefined) return parsed;
  }
  return undefined;
};

const normalizePolicy = (raw: unknown): AdminPolicy | null => {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  return {
    policyId: pickValue(record, ["policyId", "policy_id"], toNumber),
    tempMin: pickValue(record, ["tempMin", "temp_min"], toNumber),
    tempMax: pickValue(record, ["tempMax", "temp_max"], toNumber),
    tempWaitingSeconds: pickValue(record, ["tempWaitingSeconds", "temp_waiting_seconds"], toNumber),
    tempRecoverySeconds: pickValue(record, ["tempRecoverySeconds", "temp_recovery_seconds"], toNumber),
    expiryWarnDays: pickValue(record, ["expiryWarnDays", "expiry_warn_days"], toNumber),
    isActive: pickValue(record, ["isActive", "is_active"], toBoolean),
    createdBy: pickValue(record, ["createdBy", "created_by"], toNumber),
    createdAt: pickValue(record, ["createdAt", "created_at"], toString),
  };
};

const normalizePolicyList = (raw: unknown): AdminPolicy[] => {
  if (Array.isArray(raw)) {
    return raw.map(normalizePolicy).filter((item): item is AdminPolicy => Boolean(item));
  }
  if (raw && typeof raw === "object") {
    const record = raw as Record<string, unknown>;
    const listCandidate =
      record.policies || record.items || record.data || record.results || record.list || record.content;
    if (Array.isArray(listCandidate)) {
      return listCandidate.map(normalizePolicy).filter((item): item is AdminPolicy => Boolean(item));
    }
  }
  return [];
};

const normalizeSummary = (raw: unknown): AdminLogSummary => {
  if (!raw || typeof raw !== "object") return {};
  const record = raw as Record<string, unknown>;
  return {
    totalCount: pickValue(
      record,
      [
        "totalCount",
        "total_count",
        "total",
        "totalActions",
        "total_actions",
        "totalLogs",
        "total_logs",
        "totalLogCount",
        "total_log_count",
        "todayTotal",
        "today_total",
        "todayCount",
        "today_count",
        "todayLogCount",
        "today_log_count",
        "todayTotalCount",
        "today_total_count",
        "totalSessions",
        "total_sessions",
      ],
      toNumber
    ),
    inboundCount: pickValue(
      record,
      [
        "inboundCount",
        "inbound_count",
        "inbound",
        "receiveCount",
        "receive_count",
        "receiveLogCount",
        "receive_log_count",
        "incomingCount",
        "incoming_count",
        "inCount",
        "in_count",
        "inLogCount",
        "in_log_count",
        "inboundLogCount",
        "inbound_log_count",
        "inboundSessions",
        "inbound_sessions",
      ],
      toNumber
    ),
    outboundCount: pickValue(
      record,
      [
        "outboundCount",
        "outbound_count",
        "outbound",
        "dispatchCount",
        "dispatch_count",
        "dispatchLogCount",
        "dispatch_log_count",
        "outgoingCount",
        "outgoing_count",
        "outCount",
        "out_count",
        "outLogCount",
        "out_log_count",
        "outboundLogCount",
        "outbound_log_count",
        "releaseCount",
        "release_count",
        "outboundSessions",
        "outbound_sessions",
      ],
      toNumber
    ),
    warningCount: pickValue(
      record,
      [
        "warningCount",
        "warning_count",
        "warnings",
        "warnCount",
        "warn_count",
        "warningLogCount",
        "warning_log_count",
        "alertCount",
        "alert_count",
        "temperatureEvents",
        "temperature_events",
      ],
      toNumber
    ),
    errorCount: pickValue(
      record,
      [
        "errorCount",
        "error_count",
        "errors",
        "errCount",
        "err_count",
        "errorLogCount",
        "error_log_count",
      ],
      toNumber
    ),
  };
};

const normalizeWarnings = (raw: unknown): AdminRecentWarning[] => {
  if (typeof raw === "string" && raw.trim().length > 0) {
    return [{ message: raw.trim() }];
  }
  if (typeof raw === "number") {
    return [{ message: String(raw) }];
  }
  if (Array.isArray(raw)) {
    return raw
      .map((item) => normalizeWarnings(item))
      .flat()
      .filter((item) => item.message);
  }
  if (raw && typeof raw === "object") {
    const record = raw as Record<string, unknown>;
    const nested =
      record.warnings ||
      record.items ||
      record.data ||
      record.results ||
      record.list ||
      record.content ||
      record.recentWarnings ||
      record.recent_warnings;
    if (Array.isArray(nested)) {
      return normalizeWarnings(nested);
    }
    if (Array.isArray(record.warnings)) {
      return normalizeWarnings(record.warnings);
    }
    if (Array.isArray(record.items)) {
      return normalizeWarnings(record.items);
    }
    const eventType = pickValue(
      record,
      ["eventType", "event_type", "type", "warningType", "warning_type"],
      toString
    );
    const startTemperature = pickValue(
      record,
      ["startTemperature", "start_temperature", "temperature", "temp", "value"],
      toNumber
    );
    const latestActionStatus = pickValue(
      record,
      ["latestActionStatus", "latest_action_status", "status", "actionStatus", "action_status"],
      toString
    );
    const occurredAt = pickValue(
      record,
      [
        "occurredAt",
        "occurred_at",
        "createdAt",
        "created_at",
        "loggedAt",
        "logged_at",
        "timestamp",
        "time",
        "startedAt",
        "started_at",
      ],
      toString
    );
    const message =
      pickValue(
        record,
        ["message", "title", "description", "detail", "reason", "warningMessage", "logMessage", "content"],
        toString
      ) ||
      [eventType, typeof startTemperature === "number" ? `${startTemperature.toFixed(1)}°C` : undefined, latestActionStatus]
        .filter(Boolean)
        .join(" · ") ||
      "경고";
    return [{ message, occurredAt, eventType, startTemperature, latestActionStatus }];
  }
  return [];
};

const normalizeLogList = (raw: unknown): AdminLogEntry[] => {
  if (Array.isArray(raw)) {
    return raw.map((item) => normalizeLogList(item)).flat();
  }
  if (raw && typeof raw === "object") {
    const record = raw as Record<string, unknown>;
    if (Array.isArray(record.logs)) return normalizeLogList(record.logs);
    if (Array.isArray(record.items)) return normalizeLogList(record.items);
    if (Array.isArray(record.data)) return normalizeLogList(record.data);
    if (Array.isArray(record.results)) return normalizeLogList(record.results);
    if (Array.isArray(record.list)) return normalizeLogList(record.list);
    if (Array.isArray(record.content)) return normalizeLogList(record.content);
    const refRecord = record.ref && typeof record.ref === "object" ? (record.ref as Record<string, unknown>) : null;
    const refPolicyId = refRecord ? pickValue(refRecord, ["policyId", "policy_id"], toNumber) : undefined;
    const refCreatedBy = refRecord ? pickValue(refRecord, ["createdBy", "created_by", "userId", "user_id"], toNumber) : undefined;
    const refIsActive = refRecord ? pickValue(refRecord, ["isActive", "is_active"], toBoolean) : undefined;

    const createdAt = pickValue(
      record,
      ["createdAt", "created_at", "timestamp", "time", "occurredAt", "occurred_at"],
      toString
    );
    const title = pickValue(record, ["title", "subject"], toString);
    const message = pickValue(record, ["message", "detail", "description", "content"], toString);
    const detail = pickValue(record, ["detail", "details"], toString);
    const description = pickValue(record, ["description", "desc"], toString);
    const content = pickValue(record, ["content", "logContent", "log_content"], toString);
    const refSummary = refPolicyId || typeof refIsActive === "boolean" || refCreatedBy
      ? `policyId=${refPolicyId ?? "-"} / createdBy=${refCreatedBy ?? "-"} / isActive=${
          typeof refIsActive === "boolean" ? String(refIsActive) : "-"
        }`
      : undefined;

    return [
      {
        id: pickValue(record, ["id", "logId", "log_id"], (value) =>
          typeof value === "string" || typeof value === "number" ? value : undefined
        ),
        sessionId: pickValue(record, ["sessionId", "session_id"], (value) =>
          typeof value === "string" || typeof value === "number" ? value : undefined
        ),
        sessionType: pickValue(record, ["sessionType", "session_type", "workType", "work_type", "category"], toString),
        workType: pickValue(record, ["workType", "work_type"], toString),
        logType: pickValue(record, ["logType", "log_type"], toString),
        category: pickValue(record, ["category", "logCategory", "log_category"], toString),
        eventType: pickValue(record, ["eventType", "event_type"], toString),
        action: pickValue(record, ["action", "event", "eventName"], toString),
        event: pickValue(record, ["event", "eventName"], toString),
        title,
        message,
        detail: detail ?? refSummary,
        note: pickValue(record, ["note", "memo"], toString),
        content,
        description,
        severity: pickValue(record, ["severity", "level", "type"], toString),
        createdAt,
        timestamp: pickValue(record, ["timestamp", "time"], toString),
        occurredAt: pickValue(record, ["occurredAt", "occurred_at"], toString),
        userId: pickValue(record, ["userId", "user_id", "createdBy", "created_by"], toNumber) ?? refCreatedBy,
        userName: pickValue(record, ["userName", "user_name", "createdByName", "user"], toString),
        user: pickValue(record, ["user", "user_name"], toString),
        medicine: pickValue(record, ["medicine", "drug", "item"], toString),
        medicineName: pickValue(record, ["medicineName", "drugName", "itemName"], toString),
        itemName: pickValue(record, ["itemName", "productName"], toString),
        policyId: refPolicyId,
        isActive: refIsActive,
      },
    ];
  }
  return [];
};

export const fetchLatestPolicy = async (): Promise<AdminPolicy> => {
  const response = await get<unknown>("/admin/policies/latest");
  return normalizePolicy(response) ?? {};
};

export const fetchPolicyList = async (): Promise<AdminPolicy[]> => {
  const response = await get<unknown>("/admin/policies");
  return normalizePolicyList(response);
};

export const createPolicy = async (payload: AdminPolicyCreatePayload): Promise<AdminPolicy> => {
  const response = await post<unknown>("/admin/policies", payload);
  return normalizePolicy(response) ?? {};
};

export const fetchAdminLogSummary = async (date?: string): Promise<AdminLogSummary> => {
  const query = date ? buildQuery({ date }) : "";
  const response = await get<unknown>(`/admin/log/summary${query}`);
  const extractSummary = (value: unknown): AdminLogSummary | null => {
    if (!value || typeof value !== "object") return null;
    const record = value as Record<string, unknown>;
    const totalSessions = toNumber(record.totalSessions ?? record.total_sessions);
    const inboundSessions = toNumber(record.inboundSessions ?? record.inbound_sessions);
    const outboundSessions = toNumber(record.outboundSessions ?? record.outbound_sessions);
    const temperatureEvents = toNumber(record.temperatureEvents ?? record.temperature_events);
    const errors = toNumber(record.errors ?? record.errorCount ?? record.error_count);
    if (
      totalSessions !== undefined ||
      inboundSessions !== undefined ||
      outboundSessions !== undefined ||
      temperatureEvents !== undefined ||
      errors !== undefined
    ) {
      return {
        totalCount: totalSessions,
        inboundCount: inboundSessions,
        outboundCount: outboundSessions,
        warningCount: temperatureEvents,
        errorCount: errors,
      };
    }
    return null;
  };
  if (response && typeof response === "object") {
    const record = response as Record<string, unknown>;
    const direct = extractSummary(record);
    if (direct) return direct;
    if (record.data && typeof record.data === "object") {
      return extractSummary(record.data) ?? normalizeSummary(record.data);
    }
    if (record.summary && typeof record.summary === "object") {
      return extractSummary(record.summary) ?? normalizeSummary(record.summary);
    }
  }
  return normalizeSummary(response);
};

export const fetchAdminLogRecentWarnings = async (): Promise<AdminRecentWarning[]> => {
  const response = await get<unknown>("/admin/log/recent-warnings");
  if (response && typeof response === "object") {
    const record = response as Record<string, unknown>;
    if (record.data) {
      return normalizeWarnings(record.data);
    }
    if (record.warnings) {
      return normalizeWarnings(record.warnings);
    }
  }
  return normalizeWarnings(response);
};

export const fetchAdminLogs = async (): Promise<AdminLogEntry[]> => {
  const response = await get<unknown>("/admin/log");
  if (response && typeof response === "object") {
    const record = response as Record<string, unknown>;
    if (record.data) return normalizeLogList(record.data);
    if (record.logs) return normalizeLogList(record.logs);
    if (record.items) return normalizeLogList(record.items);
  }
  return normalizeLogList(response);
};

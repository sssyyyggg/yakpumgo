// frontend/src/api/reports.ts

import { buildQuery } from "./client";

export type ReportCode = "INVENTORY" | "EXPIRY" | "TEMPERATURE" | "CONTROLLED" | "HANDOVER" | "ACTIVITY";
export type ReportType = "DAILY" | "WEEKLY" | "MONTHLY";

export interface ReportExportParams {
  code: ReportCode;
  type?: ReportType;
  start?: string;
  end?: string;
}

export interface ReportExportResult {
  blob: Blob;
  filename: string;
  contentType: string | null;
}

const BASE_URL = import.meta.env.VITE_BACKEND_BASE as string;

const parseErrorBody = async (response: Response): Promise<unknown> => {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    const text = await response.text().catch(() => "");
    return text || null;
  }

  return await response.json().catch(() => null);
};

const resolveErrorMessage = (body: unknown): string | null => {
  if (!body || typeof body !== "object") return null;
  const anyBody = body as { detail?: unknown; message?: unknown; error?: unknown };
  if (typeof anyBody.detail === "string") return anyBody.detail;
  if (typeof anyBody.message === "string") return anyBody.message;
  if (typeof anyBody.error === "string") return anyBody.error;
  return null;
};

const sanitizeFilename = (value: string): string => value.replace(/[\\/:*?"<>|]/g, "_");

const parseFilenameFromContentDisposition = (contentDisposition: string | null): string | null => {
  if (!contentDisposition) return null;

  const utf8Match = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    const decoded = decodeURIComponent(utf8Match[1]);
    return decoded ? sanitizeFilename(decoded) : null;
  }

  const asciiMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
  if (asciiMatch?.[1]) {
    return sanitizeFilename(asciiMatch[1]);
  }

  return null;
};

const formatTimestampForFilename = (value: Date): string => {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  const hour = String(value.getHours()).padStart(2, "0");
  const minute = String(value.getMinutes()).padStart(2, "0");
  return `${year}${month}${day}_${hour}${minute}`;
};

const buildDefaultFilename = (params: ReportExportParams): string => {
  const type = params.type ?? "DAILY";
  const timestamp = formatTimestampForFilename(new Date());
  return sanitizeFilename(`report_${params.code}_${type}_${timestamp}.xlsx`);
};

export const exportReport = async (params: ReportExportParams): Promise<ReportExportResult> => {
  const query = buildQuery({
    code: params.code,
    type: params.type,
    start: params.start,
    end: params.end,
  });
  const response = await fetch(`${BASE_URL}/reports/export${query}`, { method: "GET" });

  if (!response.ok) {
    const errorBody = await parseErrorBody(response);
    const message = resolveErrorMessage(errorBody);
    const error = new Error(message || `HTTP error! status: ${response.status}`);
    (error as { status?: number; data?: unknown }).status = response.status;
    (error as { status?: number; data?: unknown }).data = errorBody;
    throw error;
  }

  if (response.status === 204) {
    throw new Error("다운로드할 데이터가 없습니다.");
  }

  const blob = await response.blob();
  const filename =
    parseFilenameFromContentDisposition(response.headers.get("content-disposition")) ??
    buildDefaultFilename(params);
  return { blob, filename, contentType: response.headers.get("content-type") };
};

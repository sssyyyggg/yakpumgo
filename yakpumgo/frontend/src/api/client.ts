type ApiErrorBody = {
  detail?: string;
  message?: string;
  error?: string;
};

export class ApiError extends Error {
  status: number;
  body?: ApiErrorBody | unknown;

  constructor(status: number, message: string, body?: ApiErrorBody | unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

const rawUseMock = (import.meta.env.VITE_USE_MOCK as string | undefined) === "true";
const readFlag = (key: string, fallback: boolean) => {
  const value = import.meta.env[key] as string | undefined;
  if (typeof value === "undefined") return fallback;
  return value === "true";
};

export const MOCK_FLAGS = {
  all: rawUseMock,
  temperature: readFlag("VITE_USE_MOCK_TEMPERATURE", rawUseMock),
  alert: readFlag("VITE_USE_MOCK_ALERT", rawUseMock),
  auth: readFlag("VITE_USE_MOCK_AUTH", rawUseMock),
  chat: readFlag("VITE_USE_MOCK_CHAT", rawUseMock),
  sse: readFlag("VITE_USE_MOCK_SSE", rawUseMock),
};

const rawBaseUrl = (import.meta.env.VITE_BACKEND_BASE as string | undefined) ?? "";
const baseUrl = rawBaseUrl.replace(/\/+$/, "");

const buildUrl = (path: string) => {
  if (/^https?:\/\//i.test(path)) return path;
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${baseUrl}${cleanPath}`;
};

const parseErrorBody = async (response: Response) => {
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) return undefined;
  try {
    return (await response.json()) as ApiErrorBody;
  } catch {
    return undefined;
  }
};

const parseResponse = async <T>(response: Response) => {
  if (response.status === 204) return undefined as T;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return (await response.json()) as T;
  }
  return (await response.text()) as unknown as T;
};

type RequestOptions = RequestInit & {
  dedupeKey?: string;
};

const inFlight = new Map<string, Promise<unknown>>();

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (!baseUrl) {
    throw new Error("VITE_BACKEND_BASE is missing. Check your Vite env config.");
  }

  const url = buildUrl(path);
  const method = (options.method ?? "GET").toUpperCase();
  const dedupeKey = options.dedupeKey ?? `${method}:${url}`;
  const headers = new Headers(options.headers);
  const hasBody = typeof options.body !== "undefined";
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;

  if (hasBody && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const run = async () => {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorBody = await parseErrorBody(response);
      const message = errorBody?.detail || errorBody?.message || errorBody?.error || response.statusText;
      throw new ApiError(response.status, message, errorBody);
    }

    return await parseResponse<T>(response);
  };

  if (method === "GET") {
    const existing = inFlight.get(dedupeKey);
    if (existing) return existing as Promise<T>;
    const promise = run().finally(() => inFlight.delete(dedupeKey));
    inFlight.set(dedupeKey, promise);
    return promise as Promise<T>;
  }

  return run();
}

export const getJson = <T>(path: string, options: RequestInit = {}) =>
  request<T>(path, { ...options, method: "GET" });

export const postJson = <T>(path: string, body: unknown, options: RequestInit = {}) =>
  request<T>(path, {
    ...options,
    method: "POST",
    body: JSON.stringify(body),
  });

export const patchJson = <T>(path: string, body: unknown, options: RequestInit = {}) =>
  request<T>(path, {
    ...options,
    method: "PATCH",
    body: JSON.stringify(body),
  });

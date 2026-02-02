// frontend/src/api/client.ts

type QueryValue = string | number | boolean | null | undefined;

type RequestOptions = RequestInit;

const BASE_URL = import.meta.env.VITE_BACKEND_BASE as string;

export const buildQuery = (params: Record<string, QueryValue>): string => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === null || value === undefined) return;
    searchParams.append(key, String(value));
  });
  const query = searchParams.toString();
  return query ? `?${query}` : "";
};

const resolveErrorMessage = async (response: Response): Promise<string | null> => {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    const text = await response.text().catch(() => "");
    return text || null;
  }

  const body = await response.json().catch(() => null);
  if (!body || typeof body !== "object") return null;

  const anyBody = body as { detail?: string; message?: string; error?: string };
  return anyBody.detail ?? anyBody.message ?? anyBody.error ?? null;
};

export const request = async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
  const url = `${BASE_URL}${path}`;

  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const message = await resolveErrorMessage(response);
    throw new Error(message || `HTTP error! status: ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return (await response.json()) as T;
  }

  return (await response.text()) as unknown as T;
};

export const get = <T>(path: string, options: RequestOptions = {}): Promise<T> => {
  return request<T>(path, { ...options, method: "GET" });
};

export const post = <T>(path: string, body?: unknown, options: RequestOptions = {}): Promise<T> => {
  return request<T>(path, {
    ...options,
    method: "POST",
    body: body === undefined ? options.body : JSON.stringify(body),
  });
};

export const put = <T>(path: string, body?: unknown, options: RequestOptions = {}): Promise<T> => {
  return request<T>(path, {
    ...options,
    method: "PUT",
    body: body === undefined ? options.body : JSON.stringify(body),
  });
};

export const patch = <T>(path: string, body?: unknown, options: RequestOptions = {}): Promise<T> => {
  return request<T>(path, {
    ...options,
    method: "PATCH",
    body: body === undefined ? options.body : JSON.stringify(body),
  });
};

export const del = <T>(path: string, options: RequestOptions = {}): Promise<T> => {
  return request<T>(path, { ...options, method: "DELETE" });
};

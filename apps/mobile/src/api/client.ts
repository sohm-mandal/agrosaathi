import { Platform } from 'react-native';

/**
 * The Android emulator reaches this computer as 10.0.2.2, not localhost.
 * Set EXPO_PUBLIC_API_URL to override, for example a phone on the same Wi-Fi.
 */
const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  (Platform.OS === 'android' ? 'http://10.0.2.2:18080' : 'http://localhost:18080');

/** Matches core-api's com.agro.shared.api.ApiError. */
export interface ApiErrorBody {
  code: string;
  message: string;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  query?: Record<string, string>;
  body?: unknown;
  /** Session token, sent as a Bearer Authorization header. */
  token?: string | null;
}

async function request<T>(path: string, { method, query = {}, body, token }: RequestOptions): Promise<T> {
  const params = new URLSearchParams(query).toString();
  const url = `${API_BASE_URL}${path}${params ? `?${params}` : ''}`;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(url, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    const error = (await response.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(response.status, error?.code ?? 'http_error', error?.message ?? response.statusText);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export function getJson<T>(path: string, query: Record<string, string> = {}, token?: string | null): Promise<T> {
  return request<T>(path, { method: 'GET', query, token });
}

export function postJson<T>(path: string, body?: unknown, token?: string | null): Promise<T> {
  return request<T>(path, { method: 'POST', body: body ?? {}, token });
}

export function putJson<T>(path: string, body: unknown, token?: string | null): Promise<T> {
  return request<T>(path, { method: 'PUT', body, token });
}

export function deleteRequest(path: string, token?: string | null): Promise<void> {
  return request<void>(path, { method: 'DELETE', token });
}

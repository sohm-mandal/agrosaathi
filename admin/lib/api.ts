import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const API_URL = process.env.AGRO_API_URL ?? 'http://localhost:8080';

export class ApiFailure extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export async function api(path: string, init: RequestInit = {}): Promise<Response> {
  const token = (await cookies()).get('agro_admin_token')?.value;
  const headers = new Headers(init.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...init, headers, cache: 'no-store' });
  } catch {
    throw new ApiFailure(0, 'unreachable', `Cannot reach the API at ${API_URL}`);
  }
  if (response.status === 401 || response.status === 403) {
    (await cookies()).delete('agro_admin_token');
    redirect('/login');
  }
  return response;
}

export async function apiJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await api(path, init);
  if (!response.ok) throw await failure(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export async function failure(response: Response): Promise<ApiFailure> {
  const body = (await response.json().catch(() => null)) as { code?: string; message?: string } | null;
  return new ApiFailure(response.status, body?.code ?? 'http_error', body?.message ?? 'The request failed');
}

export async function errorMessage(response: Response): Promise<string> {
  return (await failure(response)).message;
}

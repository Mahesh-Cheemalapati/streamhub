import type { ApiError } from '@streamhub/types';

// Support both Vite (import.meta.env) and plain Node environments
const API_BASE =
  (typeof import.meta !== 'undefined' && (import.meta as Record<string, unknown>).env
    ? ((import.meta as { env: Record<string, string> }).env['VITE_API_URL'])
    : undefined) ?? 'http://localhost:4000';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const error: ApiError = {
      message: `API error: ${res.status} ${res.statusText}`,
      status: res.status,
    };
    throw error;
  }
  return res.json() as Promise<T>;
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { Accept: 'application/json' },
  });
  return handleResponse<T>(res);
}

export async function apiPost<T, B = unknown>(path: string, body: B): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  });
  return handleResponse<T>(res);
}

export async function apiPatch<T, B = unknown>(path: string, body: B): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  });
  return handleResponse<T>(res);
}

export async function apiDelete(path: string): Promise<void> {
  const res = await fetch(`${API_BASE}${path}`, { method: 'DELETE' });
  if (!res.ok) {
    const error: ApiError = {
      message: `API error: ${res.status} ${res.statusText}`,
      status: res.status,
    };
    throw error;
  }
}

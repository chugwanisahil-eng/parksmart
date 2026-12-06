import type { ApiError } from '../types/parking';

export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

/**
 * Toggle between the in-memory mock service and the Spring Boot REST API.
 * Set VITE_USE_MOCK_API=false in .env when connecting to the Java backend.
 */
export const USE_MOCK_API: boolean =
  import.meta.env.VITE_USE_MOCK_API !== 'false';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status = 500, code = 'API_ERROR') {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

export function buildQueryString(
  params: Record<string, string | number | boolean | undefined | null>
): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value));
    }
  });
  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('Accept', 'application/json');

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiClientError(
      'Unable to reach the ParkSmart server. Please verify the backend is running.',
      0,
      'NETWORK_ERROR'
    );
  }

  if (!response.ok) {
    let parsedError: Partial<ApiError> | null = null;
    try {
      parsedError = (await response.json()) as Partial<ApiError>;
    } catch {
      // Non-JSON error body
    }

    throw new ApiClientError(
      parsedError?.message || `Request failed with status ${response.status}`,
      response.status,
      parsedError?.code || 'HTTP_ERROR'
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const apiClient = {
  get: <T>(endpoint: string): Promise<T> =>
    request<T>(endpoint, { method: 'GET' }),

  post: <TResponse, TBody = unknown>(
    endpoint: string,
    body: TBody
  ): Promise<TResponse> =>
    request<TResponse>(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  put: <TResponse, TBody = unknown>(
    endpoint: string,
    body: TBody
  ): Promise<TResponse> =>
    request<TResponse>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  patch: <TResponse, TBody = unknown>(
    endpoint: string,
    body?: TBody
  ): Promise<TResponse> =>
    request<TResponse>(endpoint, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    }),
};

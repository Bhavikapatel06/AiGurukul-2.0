const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
    requestId?: string;
  };
}

let inFlightRefresh: Promise<boolean> | null = null;

async function attemptSessionRefresh(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (inFlightRefresh) return inFlightRefresh;

  inFlightRefresh = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({}),
      });
      if (!res.ok) return false;
      const json = await res.json().catch(() => null);
      if (json?.success && json?.data?.user) {
        if (json.data.tokens?.accessToken) {
          localStorage.setItem('aigurukul_access_token', json.data.tokens.accessToken);
        }
        localStorage.setItem('aigurukul_user', JSON.stringify(json.data.user));
        window.dispatchEvent(
          new CustomEvent('aigurukul_auth_state_changed', { detail: { user: json.data.user } })
        );
        return true;
      }
      return false;
    } catch {
      return false;
    } finally {
      inFlightRefresh = null;
    }
  })();

  return inFlightRefresh;
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {},
  allowRetry = true
): Promise<ApiResponse<T>> {
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${normalizedEndpoint}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (typeof window !== 'undefined') {
    try {
      const token = localStorage.getItem('aigurukul_access_token');
      if (token && !headers['Authorization'] && !headers['authorization']) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    } catch {
      // Ignore localStorage access errors
    }
  }

  try {
    const res = await fetch(url, {
      ...options,
      headers,
      credentials: 'include', // Includes HttpOnly cookies (access_token & refresh_token)
    });

    const isAuthMutation =
      normalizedEndpoint.startsWith('/auth/login') ||
      normalizedEndpoint.startsWith('/auth/quick-login') ||
      normalizedEndpoint.startsWith('/auth/register') ||
      normalizedEndpoint.startsWith('/auth/refresh') ||
      normalizedEndpoint.startsWith('/auth/logout');

    if (res.status === 401 && allowRetry && !isAuthMutation && typeof window !== 'undefined') {
      const refreshed = await attemptSessionRefresh();
      if (refreshed) {
        const retryHeaders: Record<string, string> = {
          'Content-Type': 'application/json',
          ...(options.headers as Record<string, string>),
        };
        const freshToken = localStorage.getItem('aigurukul_access_token');
        if (freshToken) {
          retryHeaders['Authorization'] = `Bearer ${freshToken}`;
        }
        return apiClient<T>(normalizedEndpoint, { ...options, headers: retryHeaders }, false);
      }
    }

    const json = (await res.json().catch(() => null)) as ApiResponse<T>;

    if (!res.ok) {
      if (res.status === 401 && typeof window !== 'undefined') {
        try {
          localStorage.removeItem('aigurukul_access_token');
          localStorage.removeItem('aigurukul_user');
        } catch {
          // ignore
        }
      }
      return {
        success: false,
        error: json?.error || {
          code: res.status === 401 ? 'UNAUTHORIZED' : 'HTTP_ERROR',
          message: (json as any)?.message || `Request failed with status ${res.status}`,
        },
      };
    }

    return json || { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: {
        code: 'NETWORK_ERROR',
        message: err?.message || 'Unable to connect to AI Gurukul API server',
      },
    };
  }
}

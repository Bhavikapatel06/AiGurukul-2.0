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
let refreshBlockedUntil = 0;

function hasClientSessionHint(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return Boolean(
      localStorage.getItem('aigurukul_access_token') || localStorage.getItem('aigurukul_user')
    );
  } catch {
    return false;
  }
}

async function attemptSessionRefresh(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (!hasClientSessionHint() || Date.now() < refreshBlockedUntil) {
    return false;
  }
  if (inFlightRefresh) return inFlightRefresh;

  inFlightRefresh = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({}),
      });
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          refreshBlockedUntil = Date.now() + 5000;
        }
        return false;
      }
      const json = await res.json().catch(() => null);
      if (json?.success && json?.data?.user) {
        refreshBlockedUntil = 0;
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

export function resetRefreshCooldown(): void {
  refreshBlockedUntil = 0;
}

function isJwtExpired(token: string, skewSeconds = 10): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const jsonStr = atob(base64);
    const payload = JSON.parse(jsonStr) as { exp?: number };
    if (typeof payload.exp !== 'number') return false;
    return payload.exp <= Math.floor(Date.now() / 1000) + skewSeconds;
  } catch {
    return false;
  }
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {},
  allowRetry = true
): Promise<ApiResponse<T>> {
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${normalizedEndpoint}`;

  const isAuthBypassEndpoint =
    normalizedEndpoint.startsWith('/auth/session') ||
    normalizedEndpoint.startsWith('/auth/login') ||
    normalizedEndpoint.startsWith('/auth/quick-login') ||
    normalizedEndpoint.startsWith('/auth/register') ||
    normalizedEndpoint.startsWith('/auth/google') ||
    normalizedEndpoint.startsWith('/auth/refresh') ||
    normalizedEndpoint.startsWith('/auth/logout');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (typeof window !== 'undefined') {
    try {
      let token = localStorage.getItem('aigurukul_access_token');
      if (!isAuthBypassEndpoint && token && isJwtExpired(token)) {
        const refreshed = allowRetry ? await attemptSessionRefresh() : false;
        if (refreshed) {
          token = localStorage.getItem('aigurukul_access_token');
        } else {
          localStorage.removeItem('aigurukul_access_token');
          localStorage.removeItem('aigurukul_user');
          window.dispatchEvent(
            new CustomEvent('aigurukul_auth_state_changed', { detail: { user: null } })
          );
          token = null;
        }
      }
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

    if (
      res.status === 401 &&
      allowRetry &&
      !isAuthMutation &&
      typeof window !== 'undefined' &&
      hasClientSessionHint()
    ) {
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
          window.dispatchEvent(new CustomEvent('aigurukul_auth_state_changed', { detail: { user: null } }));
        } catch {
          // ignore
        }
      }
      return {
        success: false,
        error: json?.error || {
          code: res.status === 401 ? 'UNAUTHORIZED' : `HTTP_${res.status}`,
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

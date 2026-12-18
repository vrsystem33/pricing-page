// Token lives in sessionStorage of this app only; it is never placed in URLs.
const TOKEN_KEY = 'vr_pricing_token';

export function getToken(): string | null {
  try {
    return window.sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string): void {
  try {
    window.sessionStorage.setItem(TOKEN_KEY, token);
  } catch {
    // Storage unavailable (private mode): the flow keeps the token in memory state only.
  }
}

export function clearToken(): void {
  try {
    window.sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

/**
 * Dashboard session keys (NgRx hydration + TokenService). Only reachable when the
 * dashboard shares this origin; cross-origin, the dashboard clears itself via `?switch=1`.
 */
const DASHBOARD_SESSION_KEYS = ['__store__', '__tokens__'];

/** Drops every previous account session this origin can see before a new one is stored. */
export function resetSession(): void {
  clearToken();
  try {
    for (const key of DASHBOARD_SESSION_KEYS) window.localStorage.removeItem(key);
  } catch {
    // Storage unavailable: nothing persisted to clear.
  }
}

/** Dashboard login URL that makes the dashboard discard any stale session first. */
export function dashboardSwitchUrl(appUrl: string): string {
  return `${appUrl}/auth/login?switch=1`;
}

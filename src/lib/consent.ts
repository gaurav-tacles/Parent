export const CONSENT_STORAGE_KEY = 'ascedency_cookie_consent_v1';
export const OPEN_COOKIE_SETTINGS_EVENT = 'ascedency:open-cookie-preferences';

export interface CookieConsentState {
  version: 1;
  essential: true;
  optionalAnalytics: boolean;
  updatedAt: string;
}

export function readConsentState(): CookieConsentState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookieConsentState>;
    if (parsed.version !== 1 || typeof parsed.optionalAnalytics !== 'boolean') {
      return null;
    }
    return {
      version: 1,
      essential: true,
      optionalAnalytics: parsed.optionalAnalytics,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return null;
  }
}

export function writeConsentState(optionalAnalytics: boolean): CookieConsentState {
  const next: CookieConsentState = {
    version: 1,
    essential: true,
    optionalAnalytics,
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage failures in restricted browsing modes while keeping in-memory preference for current view
    }
  }
  return next;
}

export function hasOptionalAnalyticsConsent(): boolean {
  return Boolean(readConsentState()?.optionalAnalytics);
}

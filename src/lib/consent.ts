/**
 * Consent handshake between /terms and /signup.
 *
 * The wizard refuses to render without it, so the landing → terms → signup
 * order can't be skipped by typing a URL — the same gate the app enforces.
 */

const KEY = "ext_consent_v1";

export type Consent = {
  terms: boolean;
  age: boolean;
  marketing: boolean;
  at: string;
};

export function saveConsent(consent: Omit<Consent, "at">) {
  try {
    window.sessionStorage.setItem(
      KEY,
      JSON.stringify({ ...consent, at: new Date().toISOString() }),
    );
  } catch {
    /* Storage can be unavailable in private mode; the flow still works. */
  }
}

export function readConsent(): Consent | null {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Consent;
    return parsed.terms && parsed.age ? parsed : null;
  } catch {
    return null;
  }
}

export function clearConsent() {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    /* no-op */
  }
}

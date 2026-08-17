import type { SignupData } from "./types";

/**
 * Front-end-only stand-in for the signup backend.
 *
 * Every call is async, latency-bearing and fallible, so the UI has to deal with
 * spinners, disabled buttons, retries and server-side field errors exactly as
 * it would against a real service.
 */

export type ApiErrorCode =
  | "NETWORK"
  | "SERVER"
  | "EMAIL_TAKEN"
  | "OTP_INVALID"
  | "OTP_EXPIRED"
  | "OTP_LOCKED"
  | "RESEND_TOO_SOON"
  | "PHONE_TAKEN"
  | "NO_ACCOUNT";

export class ApiError extends Error {
  code: ApiErrorCode;
  /** Set when the failure belongs under a specific input. */
  field?: keyof SignupData | "otp";
  /** Whether a plain "try again" has any chance of succeeding. */
  retryable: boolean;

  constructor(
    code: ApiErrorCode,
    message: string,
    opts: { field?: keyof SignupData | "otp"; retryable?: boolean } = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.field = opts.field;
    this.retryable = opts.retryable ?? false;
  }
}

/* --- Demo switches -------------------------------------------------------- */

export type FailureMode = "none" | "network" | "server" | "email-taken";

type DemoConfig = {
  failure: FailureMode;
  slowNetwork: boolean;
};

const demo: DemoConfig = { failure: "none", slowNetwork: false };

export function setDemoConfig(next: Partial<DemoConfig>) {
  Object.assign(demo, next);
}

export function getDemoConfig(): DemoConfig {
  return { ...demo };
}

/** The one code the mock accepts. Surfaced in the UI so the flow is walkable. */
export const DEMO_OTP = "123456";

/** Emails the mock treats as already registered. */
const TAKEN_EMAILS = new Set([
  "taken@extroverts.app",
  "existing@extroverts.app",
  "naman@extroverts.app",
]);

/** Phone numbers the mock treats as already registered. */
const TAKEN_PHONES = new Set(["9876543210"]);

/* --- Plumbing ------------------------------------------------------------- */

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function latency(base: number) {
  const jitter = base * 0.35;
  const ms = base + (Math.random() * 2 - 1) * jitter;
  return demo.slowNetwork ? ms * 3.2 : ms;
}

/** Applies whichever global failure the demo panel has armed. */
function throwArmedFailure() {
  if (demo.failure === "network") {
    throw new ApiError(
      "NETWORK",
      "We couldn't reach Extroverts. Check your connection and try again.",
      { retryable: true },
    );
  }
  if (demo.failure === "server") {
    throw new ApiError(
      "SERVER",
      "Something broke on our side. Give it another shot in a moment.",
      { retryable: true },
    );
  }
}

/* --- OTP state ------------------------------------------------------------ */

const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 30 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const LOCKOUT_MS = 30 * 1000;

type OtpSession = {
  email: string;
  issuedAt: number;
  attempts: number;
  lockedUntil: number;
};

let otpSession: OtpSession | null = null;

export const OTP_LIMITS = {
  resendCooldownSec: RESEND_COOLDOWN_MS / 1000,
  ttlMinutes: OTP_TTL_MS / 60000,
  maxAttempts: MAX_OTP_ATTEMPTS,
  lockoutSec: LOCKOUT_MS / 1000,
} as const;

export function otpAttemptsLeft(): number {
  if (!otpSession) return MAX_OTP_ATTEMPTS;
  return Math.max(0, MAX_OTP_ATTEMPTS - otpSession.attempts);
}

export function resetOtpSession() {
  otpSession = null;
}

/* --- Endpoints ------------------------------------------------------------ */

export type RequestOtpResult = {
  /** Seconds the UI should hold the "Resend code" button for. */
  resendInSec: number;
  expiresInMin: number;
};

/**
 * Step 1 — send a verification code to `email`.
 * Rejects addresses that already have an account so the UI can offer login.
 */
export async function requestOtp(
  email: string,
  opts: { isResend?: boolean } = {},
): Promise<RequestOtpResult> {
  await wait(latency(950));
  throwArmedFailure();

  const normalized = email.trim().toLowerCase();

  if (demo.failure === "email-taken" || TAKEN_EMAILS.has(normalized)) {
    throw new ApiError(
      "EMAIL_TAKEN",
      "An account already uses this email. Log in instead?",
      { field: "email" },
    );
  }

  if (
    opts.isResend &&
    otpSession &&
    otpSession.email === normalized &&
    Date.now() - otpSession.issuedAt < RESEND_COOLDOWN_MS
  ) {
    throw new ApiError(
      "RESEND_TOO_SOON",
      "Hang on a few more seconds before asking for another code.",
    );
  }

  otpSession = {
    email: normalized,
    issuedAt: Date.now(),
    attempts: 0,
    lockedUntil: 0,
  };

  return {
    resendInSec: OTP_LIMITS.resendCooldownSec,
    expiresInMin: OTP_LIMITS.ttlMinutes,
  };
}

/** Step 1 — exchange the emailed code for a verified email. */
export async function verifyOtp(email: string, code: string): Promise<void> {
  await wait(latency(850));
  throwArmedFailure();

  const normalized = email.trim().toLowerCase();

  if (!otpSession || otpSession.email !== normalized) {
    throw new ApiError(
      "OTP_EXPIRED",
      "That code is no longer valid. Send a fresh one.",
      { field: "otp" },
    );
  }

  if (otpSession.lockedUntil > Date.now()) {
    const sec = Math.ceil((otpSession.lockedUntil - Date.now()) / 1000);
    throw new ApiError(
      "OTP_LOCKED",
      `Too many wrong codes. Try again in ${sec}s.`,
      { field: "otp" },
    );
  }

  if (Date.now() - otpSession.issuedAt > OTP_TTL_MS) {
    throw new ApiError(
      "OTP_EXPIRED",
      `That code expired after ${OTP_LIMITS.ttlMinutes} minutes. Send a fresh one.`,
      { field: "otp" },
    );
  }

  if (code !== DEMO_OTP) {
    otpSession.attempts += 1;
    const left = MAX_OTP_ATTEMPTS - otpSession.attempts;

    if (left <= 0) {
      otpSession.lockedUntil = Date.now() + LOCKOUT_MS;
      otpSession.attempts = 0;
      throw new ApiError(
        "OTP_LOCKED",
        `Too many wrong codes. Try again in ${OTP_LIMITS.lockoutSec}s.`,
        { field: "otp" },
      );
    }

    throw new ApiError(
      "OTP_INVALID",
      `That code isn't right. ${left} attempt${left === 1 ? "" : "s"} left.`,
      { field: "otp" },
    );
  }

  otpSession.attempts = 0;
}

/** Step 4 — final submit. */
export async function submitProfile(data: SignupData): Promise<{ id: string }> {
  await wait(latency(1500));
  throwArmedFailure();

  const phone = data.phone.replace(/\D/g, "");
  if (TAKEN_PHONES.has(phone)) {
    throw new ApiError(
      "PHONE_TAKEN",
      "That number is already linked to another account.",
      { field: "phone" },
    );
  }

  return { id: `ext_${Math.random().toString(36).slice(2, 10)}` };
}

/** Login lane — same OTP mechanic, but the email must already exist. */
export async function requestLoginOtp(
  email: string,
): Promise<RequestOtpResult> {
  await wait(latency(950));
  throwArmedFailure();

  const normalized = email.trim().toLowerCase();

  if (!TAKEN_EMAILS.has(normalized)) {
    throw new ApiError(
      "NO_ACCOUNT",
      "No account uses this email yet. Create one instead?",
      { field: "email" },
    );
  }

  otpSession = {
    email: normalized,
    issuedAt: Date.now(),
    attempts: 0,
    lockedUntil: 0,
  };

  return {
    resendInSec: OTP_LIMITS.resendCooldownSec,
    expiresInMin: OTP_LIMITS.ttlMinutes,
  };
}

/** Emails that exist, exposed so the login screen can hint a working value. */
export const DEMO_EXISTING_EMAIL = "naman@extroverts.app";

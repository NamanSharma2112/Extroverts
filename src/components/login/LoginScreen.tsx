"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { OtpInput } from "@/components/ui/OtpInput";
import { PageShell } from "@/components/ui/PageShell";
import { TextField } from "@/components/ui/TextField";
import { useToast } from "@/components/ui/Toaster";
import {
  ApiError,
  DEMO_EXISTING_EMAIL,
  DEMO_OTP,
  OTP_LIMITS,
  otpAttemptsLeft,
  requestLoginOtp,
  resetOtpSession,
  verifyOtp,
} from "@/lib/mockApi";
import { useCountdown } from "@/lib/usePersistedState";
import { LIMITS, maskEmail, validateEmail, validateOtp } from "@/lib/validation";

/**
 * Login lane. Same passwordless mechanic as signup, but the address has to
 * already exist — which gives the wizard a real "wrong lane" error to route
 * users out of, in both directions.
 */
export function LoginScreen() {
  const router = useRouter();
  const { toast } = useToast();

  const [phase, setPhase] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [emailError, setEmailError] = useState<string | undefined>();
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [attemptsLeft, setAttemptsLeft] = useState<number>(
    OTP_LIMITS.maxAttempts,
  );
  const [noAccount, setNoAccount] = useState(false);

  const { secondsLeft, start: startCooldown } = useCountdown(0);
  const emailRef = useRef<HTMLInputElement>(null);
  const inFlight = useRef(false);

  const shownEmailError = touched ? (emailError ?? validateEmail(email)) : emailError;

  async function handleSend() {
    setTouched(true);
    const shapeError = validateEmail(email);
    if (shapeError) {
      setEmailError(shapeError);
      emailRef.current?.focus();
      return;
    }

    setEmailError(undefined);
    setNoAccount(false);
    setSending(true);

    try {
      const result = await requestLoginOtp(email.trim());
      setOtp("");
      setOtpError(null);
      setAttemptsLeft(OTP_LIMITS.maxAttempts);
      setPhase("otp");
      startCooldown(result.resendInSec);
      toast({
        kind: "success",
        title: "Code sent",
        message: `Check ${email.trim()} for your 6-digit code.`,
      });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.code === "NO_ACCOUNT") {
          setEmailError(error.message);
          setNoAccount(true);
        }
        toast({
          kind: "error",
          title: error.retryable ? "Connection problem" : "Couldn't sign you in",
          message: error.message,
        });
      } else {
        toast({ kind: "error", title: "Couldn't sign you in" });
      }
    } finally {
      setSending(false);
    }
  }

  const handleVerify = useCallback(
    async (code: string) => {
      if (inFlight.current) return;

      const shapeError = validateOtp(code);
      if (shapeError) {
        setOtpError(shapeError);
        return;
      }

      inFlight.current = true;
      setVerifying(true);
      setOtpError(null);

      try {
        await verifyOtp(email.trim(), code);
        toast({
          kind: "success",
          title: "Welcome back",
          message: "Signed in — taking you to your feed.",
        });
        router.push("/");
      } catch (error) {
        if (error instanceof ApiError) {
          setOtpError(error.message);
          setAttemptsLeft(otpAttemptsLeft());
          setOtp("");
          toast({ kind: "error", title: "Verification failed", message: error.message });
        } else {
          setOtpError("Something went wrong. Try again.");
        }
      } finally {
        setVerifying(false);
        inFlight.current = false;
      }
    },
    [email, router, toast],
  );

  return (
    <PageShell back={{ label: "Back to home", href: "/" }}>
      <div className="mx-auto w-full max-w-md py-6 sm:py-10">
        {phase === "email" ? (
          <div className="animate-fade-up">
            <h1 className="text-[1.75rem] font-bold leading-tight tracking-[-0.02em] text-cream sm:text-[2.125rem]">
              Welcome back
            </h1>
            <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-cream-muted">
              Enter your email and we&apos;ll send a one-time code. No password
              needed.
            </p>

            <div className="mt-7">
              <TextField
                ref={emailRef}
                id="login-email"
                label="Email address"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="off"
                spellCheck={false}
                maxLength={LIMITS.email}
                placeholder="you@college.edu"
                value={email}
                error={shownEmailError}
                hint="The address you signed up with."
                disabled={sending}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setEmailError(undefined);
                  setNoAccount(false);
                }}
                onBlur={() => {
                  setEmail((prev) => prev.trim());
                  setTouched(true);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    void handleSend();
                  }
                }}
              />

              {noAccount && (
                <div className="mb-4 animate-fade-up rounded-2xl bg-fuchsia/[0.08] p-3.5 ring-1 ring-inset ring-fuchsia/25">
                  <p className="text-[0.875rem] text-cream-dim">
                    No account on that address yet.
                  </p>
                  <Link
                    href="/terms"
                    className="mt-2 inline-flex text-[0.875rem] font-semibold text-fuchsia-soft underline decoration-fuchsia/40 underline-offset-4 transition-colors hover:text-cream"
                  >
                    Create one instead →
                  </Link>
                </div>
              )}

              <Button
                fullWidth
                size="lg"
                loading={sending}
                loadingText="Sending code…"
                onClick={handleSend}
              >
                Send login code
              </Button>

              <p className="mt-4 flex items-start gap-2 rounded-xl bg-gold/[0.09] p-3 text-[0.75rem] leading-relaxed text-gold-soft ring-1 ring-inset ring-gold/25">
                <svg viewBox="0 0 16 16" className="mt-[0.125rem] h-3.5 w-3.5 shrink-0" fill="currentColor" aria-hidden="true">
                  <path d="M8 1.5 9.9 5.6l4.5.55-3.3 3.1.86 4.45L8 11.6l-3.96 2.1.86-4.45-3.3-3.1 4.5-.55L8 1.5Z" />
                </svg>
                <span>
                  Demo build — the only registered address is{" "}
                  <strong className="font-semibold">{DEMO_EXISTING_EMAIL}</strong>,
                  code <strong className="font-semibold tabular-nums">{DEMO_OTP}</strong>.
                </span>
              </p>

              <p className="mt-6 border-t border-line-soft pt-5 text-center text-[0.875rem] text-cream-muted">
                New here?{" "}
                <Link
                  href="/terms"
                  className="font-semibold text-fuchsia-soft underline decoration-fuchsia/40 underline-offset-4 transition-colors hover:text-cream"
                >
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        ) : (
          <div className="animate-slide-in-right">
            <h1 className="text-[1.75rem] font-bold leading-tight tracking-[-0.02em] text-cream sm:text-[2.125rem]">
              Enter your code
            </h1>
            <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-cream-muted">
              Sent to{" "}
              <span className="font-medium text-cream">{maskEmail(email.trim())}</span>.
              Expires in {OTP_LIMITS.ttlMinutes} minutes.
            </p>

            <div className="mt-7 rounded-3xl bg-ink-700/45 p-4 ring-1 ring-inset ring-line sm:p-6">
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <span className="text-[0.8125rem] font-medium text-cream-dim">
                  Login code
                </span>
                {attemptsLeft < OTP_LIMITS.maxAttempts && attemptsLeft > 0 && (
                  <span className="text-[0.6875rem] font-medium text-gold">
                    {attemptsLeft} attempt{attemptsLeft === 1 ? "" : "s"} left
                  </span>
                )}
              </div>

              <OtpInput
                id="login-otp"
                value={otp}
                onChange={(next) => {
                  setOtp(next);
                  if (otpError) setOtpError(null);
                }}
                onComplete={handleVerify}
                disabled={verifying}
                invalid={Boolean(otpError)}
                describedBy={otpError ? "login-otp-error" : undefined}
              />

              <div className="min-h-[1.375rem] pt-2.5">
                {otpError && (
                  <p
                    id="login-otp-error"
                    role="alert"
                    className="text-[0.8125rem] leading-snug text-bad-soft"
                  >
                    {otpError}
                  </p>
                )}
              </div>

              <div className="mt-4">
                <Button
                  fullWidth
                  size="lg"
                  loading={verifying}
                  loadingText="Signing you in…"
                  disabled={otp.length !== LIMITS.otp}
                  onClick={() => handleVerify(otp)}
                >
                  Sign in
                </Button>
              </div>

              <div className="mt-4 flex flex-col items-center gap-3 border-t border-line-soft pt-4 sm:flex-row sm:justify-between">
                {secondsLeft > 0 ? (
                  <p className="text-[0.8125rem] tabular-nums text-cream-faint">
                    Resend available in {secondsLeft}s
                  </p>
                ) : (
                  <button
                    type="button"
                    disabled={verifying}
                    onClick={handleSend}
                    className="text-[0.8125rem] font-semibold text-fuchsia-soft transition-colors hover:text-cream disabled:opacity-55"
                  >
                    Resend code
                  </button>
                )}
                <button
                  type="button"
                  disabled={verifying}
                  onClick={() => {
                    resetOtpSession();
                    setOtp("");
                    setOtpError(null);
                    setPhase("email");
                  }}
                  className="text-[0.8125rem] font-medium text-cream-muted underline decoration-line-bright underline-offset-4 transition-colors hover:text-cream disabled:opacity-55"
                >
                  Use a different email
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageShell>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { OtpInput } from "@/components/ui/OtpInput";
import { TextField, ValidGlyph } from "@/components/ui/TextField";
import { useToast } from "@/components/ui/Toaster";
import { StepShell, WizardFooter } from "./StepShell";
import {
  ApiError,
  DEMO_OTP,
  OTP_LIMITS,
  otpAttemptsLeft,
  requestOtp,
  resetOtpSession,
  verifyOtp,
} from "@/lib/mockApi";
import type { Errors } from "@/lib/types";
import { useCountdown } from "@/lib/usePersistedState";
import type { useSignupForm } from "@/lib/useSignupForm";
import {
  LIMITS,
  maskEmail,
  suggestEmailFix,
  validateEmail,
  validateOtp,
} from "@/lib/validation";

type Props = {
  form: ReturnType<typeof useSignupForm>;
  errors: Errors;
  direction: "forward" | "back";
  onVerified: () => void;
};

export function StepAccount({ form, errors, direction, onVerified }: Props) {
  const { data, setField, markTouched, revealStepErrors, setServerError } = form;
  const { toast } = useToast();

  const [phase, setPhase] = useState<"email" | "otp">("email");
  const [sending, setSending] = useState(false);
  const [resending, setResending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [attemptsLeft, setAttemptsLeft] = useState<number>(
    OTP_LIMITS.maxAttempts,
  );

  const { secondsLeft, start: startCooldown } = useCountdown(0);
  const emailRef = useRef<HTMLInputElement>(null);
  /** Guards the auto-submit from firing twice for one completed code. */
  const inFlight = useRef(false);

  const emailError = errors.email;
  const emailValid = !validateEmail(data.email);
  const typo = suggestEmailFix(data.email.trim());

  /* --- Send the code ------------------------------------------------------ */

  async function handleSendCode() {
    const stepErrors = revealStepErrors(0);
    if (stepErrors.email) {
      emailRef.current?.focus();
      return;
    }

    setSending(true);
    try {
      const result = await requestOtp(data.email.trim());
      setOtp("");
      setOtpError(null);
      setAttemptsLeft(OTP_LIMITS.maxAttempts);
      setPhase("otp");
      startCooldown(result.resendInSec);
      toast({
        kind: "success",
        title: "Code sent",
        message: `We emailed a 6-digit code to ${data.email.trim()}. It expires in ${result.expiresInMin} minutes.`,
      });
    } catch (error) {
      handleApiError(error, "We couldn't send your code");
    } finally {
      setSending(false);
    }
  }

  async function handleResend() {
    setResending(true);
    setOtpError(null);
    try {
      const result = await requestOtp(data.email.trim(), { isResend: true });
      setOtp("");
      setAttemptsLeft(OTP_LIMITS.maxAttempts);
      startCooldown(result.resendInSec);
      toast({
        kind: "success",
        title: "New code sent",
        message: "The previous code no longer works.",
      });
    } catch (error) {
      handleApiError(error, "We couldn't resend your code");
    } finally {
      setResending(false);
    }
  }

  /* --- Verify ------------------------------------------------------------- */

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
        await verifyOtp(data.email.trim(), code);
        setField("emailVerified", true);
        toast({ kind: "success", title: "Email verified" });
        onVerified();
      } catch (error) {
        if (error instanceof ApiError) {
          setOtpError(error.message);
          setAttemptsLeft(otpAttemptsLeft());
          // Wipe the boxes so the next attempt starts clean.
          setOtp("");
          if (!error.retryable) {
            toast({ kind: "error", title: "Verification failed", message: error.message });
          } else {
            toast({
              kind: "error",
              title: "Couldn't check your code",
              message: error.message,
            });
          }
        } else {
          setOtpError("Something went wrong. Try again.");
        }
      } finally {
        setVerifying(false);
        inFlight.current = false;
      }
    },
    [data.email, setField, toast, onVerified],
  );

  function handleApiError(error: unknown, fallbackTitle: string) {
    if (error instanceof ApiError) {
      if (error.field === "email") {
        setServerError("email", error.message);
      }
      toast({
        kind: "error",
        title: error.retryable ? "Connection problem" : fallbackTitle,
        message: error.message,
      });
      return;
    }
    toast({
      kind: "error",
      title: fallbackTitle,
      message: "Unexpected error. Please try again.",
    });
  }

  /* Returning to this step with a verified email needs no re-verification. */
  useEffect(() => {
    if (data.emailVerified) setPhase("email");
  }, [data.emailVerified]);

  /* --- OTP phase ---------------------------------------------------------- */

  if (phase === "otp") {
    return (
      <StepShell
        stepKey="account-otp"
        direction="forward"
        title="Check your inbox"
        description={
          <>
            We sent a 6-digit code to{" "}
            <span className="font-medium text-cream">{maskEmail(data.email.trim())}</span>
            . It expires in {OTP_LIMITS.ttlMinutes} minutes.
          </>
        }
      >
        <div className="rounded-3xl bg-ink-700/45 p-4 ring-1 ring-inset ring-line sm:p-6">
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <span className="text-[0.8125rem] font-medium text-cream-dim">
              Verification code
            </span>
            {attemptsLeft < OTP_LIMITS.maxAttempts && attemptsLeft > 0 && (
              <span className="text-[0.6875rem] font-medium text-gold">
                {attemptsLeft} attempt{attemptsLeft === 1 ? "" : "s"} left
              </span>
            )}
          </div>

          <OtpInput
            value={otp}
            onChange={(next) => {
              setOtp(next);
              if (otpError) setOtpError(null);
            }}
            onComplete={handleVerify}
            disabled={verifying}
            invalid={Boolean(otpError)}
            describedBy={otpError ? "otp-error" : "otp-hint"}
          />

          <div className="min-h-[1.375rem] pt-2.5">
            {otpError ? (
              <p
                id="otp-error"
                role="alert"
                className="text-[0.8125rem] leading-snug text-bad-soft"
              >
                {otpError}
              </p>
            ) : (
              <p id="otp-hint" className="text-[0.8125rem] text-cream-faint">
                Paste the whole code — it&apos;ll fill every box.
              </p>
            )}
          </div>

          {/* The mock has no mail server, so the working code is shown here. */}
          <p className="mt-3 flex items-center gap-2 rounded-xl bg-gold/[0.09] px-3 py-2.5 text-[0.75rem] text-gold-soft ring-1 ring-inset ring-gold/25">
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" fill="currentColor" aria-hidden="true">
              <path d="M8 1.5 9.9 5.6l4.5.55-3.3 3.1.86 4.45L8 11.6l-3.96 2.1.86-4.45-3.3-3.1 4.5-.55L8 1.5Z" />
            </svg>
            <span>
              Demo build — no email is actually sent. Use{" "}
              <strong className="font-semibold tabular-nums">{DEMO_OTP}</strong>.
            </span>
          </p>

          <div className="mt-5">
            <Button
              fullWidth
              size="lg"
              loading={verifying}
              loadingText="Verifying…"
              disabled={otp.length !== LIMITS.otp}
              onClick={() => handleVerify(otp)}
            >
              Verify &amp; continue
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
                onClick={handleResend}
                disabled={resending || verifying}
                className="inline-flex items-center gap-2 text-[0.8125rem] font-semibold text-fuchsia-soft transition-colors hover:text-cream disabled:opacity-55 focus-visible:ring-2 focus-visible:ring-fuchsia"
              >
                {resending && (
                  <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
                    <path d="M21.5 12A9.5 9.5 0 0 0 12 2.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                )}
                {resending ? "Sending…" : "Resend code"}
              </button>
            )}

            <button
              type="button"
              disabled={verifying}
              onClick={() => {
                // Abandoning the code invalidates the session server-side too.
                resetOtpSession();
                setOtp("");
                setOtpError(null);
                setPhase("email");
                markTouched("email");
              }}
              className="text-[0.8125rem] font-medium text-cream-muted underline decoration-line-bright underline-offset-4 transition-colors hover:text-cream disabled:opacity-55 focus-visible:ring-2 focus-visible:ring-fuchsia"
            >
              Use a different email
            </button>
          </div>
        </div>
      </StepShell>
    );
  }

  /* --- Email phase -------------------------------------------------------- */

  return (
    <StepShell
      stepKey="account-email"
      direction={direction}
      title="What's your email?"
      description="We'll send a 6-digit code to confirm it's yours. No password to remember."
    >
      <TextField
        ref={emailRef}
        id="email"
        label="Email address"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="off"
        spellCheck={false}
        maxLength={LIMITS.email}
        placeholder="you@college.edu"
        value={data.email}
        error={emailError}
        hint={
          data.emailVerified
            ? "Verified. Change it and we'll send a fresh code."
            : "Use an address you can open right now."
        }
        disabled={sending}
        // Trim on blur, never mid-typing — otherwise the caret jumps.
        onBlur={() => {
          setField("email", data.email.trim());
          markTouched("email");
        }}
        onChange={(event) => setField("email", event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            if (data.emailVerified) onVerified();
            else void handleSendCode();
          }
        }}
        trailing={
          data.emailVerified && emailValid ? <ValidGlyph /> : undefined
        }
      />

      {/* Typo nudge — offered, never forced. */}
      {typo && !emailError && (
        <button
          type="button"
          onClick={() => setField("email", typo)}
          className="-mt-1 mb-1 inline-flex items-center gap-1.5 rounded-lg px-1 py-1 text-[0.8125rem] text-gold-soft transition-colors hover:text-gold focus-visible:ring-2 focus-visible:ring-fuchsia"
        >
          Did you mean <span className="font-semibold underline underline-offset-4">{typo}</span>?
        </button>
      )}

      {data.emailVerified ? (
        <>
          <p className="mt-2 flex items-center gap-2.5 rounded-2xl bg-good/[0.09] p-3.5 text-[0.875rem] text-good ring-1 ring-inset ring-good/25">
            <ValidGlyph />
            This email is verified — carry on where you left off.
          </p>
          <WizardFooter>
            <Button fullWidth size="lg" onClick={onVerified}>
              Continue
            </Button>
          </WizardFooter>
        </>
      ) : (
        <WizardFooter
          hint="By continuing you agree to the rules you just accepted."
        >
          <Button
            fullWidth
            size="lg"
            loading={sending}
            loadingText="Sending code…"
            onClick={handleSendCode}
          >
            Send verification code
          </Button>
        </WizardFooter>
      )}
    </StepShell>
  );
}

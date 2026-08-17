"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/Button";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Field, controlClasses } from "@/components/ui/Field";
import { TextField, ValidGlyph } from "@/components/ui/TextField";
import { useToast } from "@/components/ui/Toaster";
import { StepShell, WizardFooter } from "./StepShell";
import { INTERESTS, MAX_INTERESTS, MIN_INTERESTS, MONTHS } from "@/lib/data";
import { ApiError, submitProfile } from "@/lib/mockApi";
import type { Errors, SignupData } from "@/lib/types";
import type { useSignupForm } from "@/lib/useSignupForm";
import {
  LIMITS,
  digitsOnly,
  firstErrorField,
  formatPhone,
  validatePhone,
} from "@/lib/validation";

type Props = {
  form: ReturnType<typeof useSignupForm>;
  errors: Errors;
  direction: "forward" | "back";
  submitting: boolean;
  onBack: () => void;
  onSubmitStart: () => void;
  onSubmitEnd: () => void;
  onSuccess: (id: string) => void;
};

export function StepVibe({
  form,
  errors,
  direction,
  submitting,
  onBack,
  onSubmitStart,
  onSubmitEnd,
  onSuccess,
}: Props) {
  const {
    data,
    setField,
    markTouched,
    revealStepErrors,
    setServerError,
    toggleInterest,
  } = form;
  const { toast } = useToast();

  const phoneRef = useRef<HTMLInputElement>(null);
  const interestsRef = useRef<HTMLDivElement>(null);
  const bioRef = useRef<HTMLTextAreaElement>(null);

  const phoneValid = !validatePhone(data.phone);
  const bioLeft = LIMITS.bio - data.bio.length;

  async function handleSubmit() {
    const stepErrors = revealStepErrors(3);
    const bad = firstErrorField(3, stepErrors);

    if (bad) {
      toast({
        kind: "error",
        title: "Almost there",
        message: stepErrors[bad],
      });
      if (bad === "phone") phoneRef.current?.focus();
      else if (bad === "interests")
        interestsRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      else bioRef.current?.focus();
      return;
    }

    onSubmitStart();
    try {
      const result = await submitProfile(data);
      onSuccess(result.id);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.field === "phone") {
          setServerError("phone", error.message);
          phoneRef.current?.focus();
        }
        toast({
          kind: "error",
          title: error.retryable
            ? "Couldn't reach Extroverts"
            : "We couldn't create your profile",
          message: error.retryable
            ? `${error.message} Nothing you typed was lost.`
            : error.message,
        });
      } else {
        toast({
          kind: "error",
          title: "We couldn't create your profile",
          message: "Unexpected error. Your details are still here — try again.",
        });
      }
      onSubmitEnd();
    }
  }

  return (
    <StepShell
      stepKey="vibe"
      direction={direction}
      title="What's your vibe?"
      description="Last step. This is what we match you on, so pick what you'd genuinely turn up for."
    >
      <div className="space-y-1">
        <TextField
          ref={phoneRef}
          id="phone"
          label="Mobile number"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="98765 43210"
          prefix="+91"
          // Value is stored as raw digits; the mask is presentation only.
          value={formatPhone(data.phone)}
          error={errors.phone}
          hint="Only used for event-day changes. Never shown to other members."
          disabled={submitting}
          onChange={(event) =>
            setField("phone", digitsOnly(event.target.value, LIMITS.phone))
          }
          onBlur={() => markTouched("phone")}
          trailing={phoneValid ? <ValidGlyph /> : undefined}
        />

        <div ref={interestsRef}>
          <ChoiceChips
            id="interests"
            legend="Pick your interests"
            options={INTERESTS}
            selected={data.interests}
            onToggle={toggleInterest}
            max={MAX_INTERESTS}
            error={errors.interests}
            hint={`Choose at least ${MIN_INTERESTS}. You can change these later.`}
          />
        </div>

        <Field
          id="bio"
          label="One line about you"
          optional
          error={errors.bio}
          hint="Shows under your name on guest lists."
          counter={`${data.bio.length}/${LIMITS.bio}`}
        >
          <textarea
            ref={bioRef}
            id="bio"
            rows={3}
            maxLength={LIMITS.bio}
            placeholder="Third-year design student. Will always say yes to filter coffee and bad karaoke."
            value={data.bio}
            disabled={submitting}
            aria-invalid={Boolean(errors.bio) || undefined}
            aria-describedby={errors.bio ? "bio-error" : "bio-hint"}
            onChange={(event) => setField("bio", event.target.value)}
            onBlur={() => markTouched("bio")}
            className={controlClasses({
              invalid: Boolean(errors.bio),
              disabled: submitting,
              extra: "resize-none py-3 leading-relaxed",
            })}
          />
        </Field>

        {bioLeft <= 30 && data.bio.length > 0 && (
          <p
            className={`-mt-1 text-[0.75rem] ${bioLeft <= 0 ? "text-bad-soft" : "text-gold"}`}
            aria-live="polite"
          >
            {bioLeft <= 0
              ? "You've hit the limit."
              : `${bioLeft} character${bioLeft === 1 ? "" : "s"} left.`}
          </p>
        )}
      </div>

      <ReviewCard data={data} />

      <WizardFooter
        onBack={submitting ? undefined : onBack}
        backLabel="Back"
        hint="You can edit any of this later from your profile."
      >
        <Button
          fullWidth
          size="lg"
          loading={submitting}
          loadingText="Creating your profile…"
          onClick={handleSubmit}
        >
          Create my profile
        </Button>
      </WizardFooter>
    </StepShell>
  );
}

/** Read-back of everything collected, so the final submit isn't a leap. */
function ReviewCard({ data }: { data: SignupData }) {
  const month = data.dobMonth ? MONTHS[Number(data.dobMonth) - 1] : "";
  const dob =
    data.dobDay && month && data.dobYear
      ? `${data.dobDay} ${month} ${data.dobYear}`
      : "—";

  const rows: { label: string; value: string }[] = [
    { label: "Email", value: data.email || "—" },
    { label: "Name", value: data.fullName || "—" },
    { label: "Born", value: dob },
    { label: "Campus", value: data.college || "—" },
  ];

  return (
    <details className="group mt-5 overflow-hidden rounded-2xl bg-ink-700/45 ring-1 ring-inset ring-line">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-[0.8125rem] font-medium text-cream-dim transition-colors hover:text-cream">
        <span>Review what you&apos;ve entered</span>
        <svg
          viewBox="0 0 20 20"
          className="h-4 w-4 shrink-0 text-cream-muted transition-transform duration-200 group-open:rotate-180"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M5 7.5l5 5 5-5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </summary>
      <dl className="space-y-2.5 border-t border-line-soft px-4 py-3.5">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-4">
            <dt className="shrink-0 text-[0.75rem] text-cream-faint">{row.label}</dt>
            <dd className="truncate text-right text-[0.8125rem] text-cream-dim">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

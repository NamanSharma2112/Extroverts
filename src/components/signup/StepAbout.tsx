"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/Button";
import { RadioChips } from "@/components/ui/RadioChips";
import { SelectField } from "@/components/ui/SelectField";
import { TextField, ValidGlyph } from "@/components/ui/TextField";
import { useToast } from "@/components/ui/Toaster";
import { StepShell, WizardFooter } from "./StepShell";
import { MONTHS, PRONOUN_OPTIONS, birthYears } from "@/lib/data";
import type { Errors, Pronoun } from "@/lib/types";
import type { useSignupForm } from "@/lib/useSignupForm";
import {
  LIMITS,
  MIN_AGE,
  ageFromDob,
  daysUntilEighteen,
  dobIsComplete,
  firstErrorField,
  tidyName,
  validateFullName,
} from "@/lib/validation";

type Props = {
  form: ReturnType<typeof useSignupForm>;
  errors: Errors;
  direction: "forward" | "back";
  onNext: () => void;
  onBack: () => void;
};

const MONTH_OPTIONS = MONTHS.map((month, index) => ({
  value: String(index + 1),
  label: month,
}));

export function StepAbout({ form, errors, direction, onNext, onBack }: Props) {
  const { data, setField, markTouched, revealStepErrors, maxDay } = form;
  const { toast } = useToast();

  const nameRef = useRef<HTMLInputElement>(null);
  const dayRef = useRef<HTMLSelectElement>(null);
  const pronounRef = useRef<HTMLDivElement>(null);

  const age = ageFromDob(data);
  const dobComplete = dobIsComplete(data);
  const underage = age !== null && age < MIN_AGE;
  const nameValid = !validateFullName(data.fullName);

  const dayOptions = Array.from({ length: maxDay }, (_, index) =>
    String(index + 1),
  );

  function handleNext() {
    const stepErrors = revealStepErrors(1);
    const bad = firstErrorField(1, stepErrors);

    if (bad) {
      toast({
        kind: "error",
        title: "A couple of things need fixing",
        message: stepErrors[bad],
      });
      if (bad === "fullName") nameRef.current?.focus();
      else if (bad === "dobDay") dayRef.current?.focus();
      else pronounRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }

    onNext();
  }

  return (
    <StepShell
      stepKey="about"
      direction={direction}
      title="Tell us about you"
      description="This is what other members see on your profile. Keep it real — hosts approve guests off it."
    >
      <div className="space-y-1">
        <TextField
          ref={nameRef}
          id="fullName"
          label="Full name"
          type="text"
          autoComplete="name"
          autoCapitalize="words"
          maxLength={LIMITS.fullName}
          placeholder="Aarav Mehta"
          value={data.fullName}
          error={errors.fullName}
          hint="The name you'd introduce yourself with."
          counter={`${data.fullName.length}/${LIMITS.fullName}`}
          onChange={(event) => setField("fullName", event.target.value)}
          onBlur={() => {
            // Collapse stray double spaces and trim, so " a  b " can't submit.
            setField("fullName", tidyName(data.fullName));
            markTouched("fullName");
          }}
          trailing={nameValid && data.fullName ? <ValidGlyph /> : undefined}
        />

        {/* --- Date of birth --- */}
        <fieldset className="pt-1.5">
          <legend className="mb-2 text-[0.8125rem] font-medium text-cream-dim">
            Date of birth
          </legend>

          <div className="grid grid-cols-[1fr_1.4fr_1fr] gap-2 sm:gap-2.5">
            <BareSelect
              ref={dayRef}
              id="dobDay"
              label="Day"
              placeholder="Day"
              options={dayOptions}
              value={data.dobDay}
              invalid={Boolean(errors.dobDay)}
              onChange={(value) => {
                setField("dobDay", value);
                markTouched("dobDay");
              }}
            />
            <BareSelect
              id="dobMonth"
              label="Month"
              placeholder="Month"
              options={MONTH_OPTIONS}
              value={data.dobMonth}
              invalid={Boolean(errors.dobDay)}
              onChange={(value) => {
                setField("dobMonth", value);
                markTouched("dobDay");
              }}
            />
            <BareSelect
              id="dobYear"
              label="Year"
              placeholder="Year"
              options={birthYears()}
              value={data.dobYear}
              invalid={Boolean(errors.dobDay)}
              onChange={(value) => {
                setField("dobYear", value);
                markTouched("dobDay");
              }}
            />
          </div>

          <div className="min-h-[1.375rem] pt-2">
            {errors.dobDay && !underage ? (
              <p role="alert" className="text-[0.8125rem] text-bad-soft">
                {errors.dobDay}
              </p>
            ) : !dobComplete ? (
              <p className="text-[0.8125rem] text-cream-faint">
                Extroverts is 18+. We never show your birthday to anyone.
              </p>
            ) : age !== null && !underage ? (
              <p className="flex items-center gap-1.5 text-[0.8125rem] text-good">
                <ValidGlyph />
                You&apos;re {age} — all good.
              </p>
            ) : null}
          </div>

          {/* The 18+ block the app never surfaces: explicit, and it explains
              exactly when the person becomes eligible. */}
          {underage && <UnderageNotice dob={data} age={age ?? 0} />}
        </fieldset>

        {/* --- Pronouns --- */}
        <div ref={pronounRef} className="pt-1.5">
          <RadioChips
            id="pronoun"
            legend="Pronouns"
            options={PRONOUN_OPTIONS}
            value={data.pronoun}
            error={errors.pronoun}
            hint="Shown on your profile so nobody has to guess."
            onChange={(value) => {
              setField("pronoun", value as Pronoun);
              markTouched("pronoun");
            }}
          />

          {data.pronoun === "other" && (
            <div className="animate-fade-up">
              <TextField
                id="pronounCustom"
                label="Your pronouns"
                type="text"
                autoCapitalize="none"
                maxLength={LIMITS.pronounCustom}
                placeholder="ze / hir"
                value={data.pronounCustom}
                error={errors.pronounCustom}
                counter={`${data.pronounCustom.length}/${LIMITS.pronounCustom}`}
                onChange={(event) => setField("pronounCustom", event.target.value)}
                onBlur={() => {
                  setField("pronounCustom", data.pronounCustom.trim());
                  markTouched("pronounCustom");
                }}
              />
            </div>
          )}
        </div>
      </div>

      <WizardFooter onBack={onBack} backLabel="Back">
        <Button fullWidth size="lg" onClick={handleNext} disabled={underage}>
          Continue
        </Button>
      </WizardFooter>
    </StepShell>
  );
}

/** Explains the age rule instead of silently refusing to advance. */
function UnderageNotice({
  dob,
  age,
}: {
  dob: { dobDay: string; dobMonth: string; dobYear: string };
  age: number;
}) {
  const days = daysUntilEighteen(dob);

  return (
    <div
      role="alert"
      className="mt-1 animate-fade-up rounded-2xl bg-bad/[0.09] p-4 ring-1 ring-inset ring-bad/35"
    >
      <div className="flex gap-3">
        <svg
          viewBox="0 0 20 20"
          className="mt-[0.125rem] h-5 w-5 shrink-0 text-bad-soft"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M10 1.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Zm0 3.6a1 1 0 0 1 1 1.1l-.24 4.2a.76.76 0 0 1-1.52 0L9 6.2a1 1 0 0 1 1-1.1Zm0 9.5a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Z" />
        </svg>
        <div>
          <p className="text-[0.875rem] font-semibold text-cream">
            You need to be {MIN_AGE} to join
          </p>
          <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-cream-muted">
            You&apos;re {age}. Extroverts lists events at licensed venues and
            private homes, so we can&apos;t create an account yet.
            {days && days > 0 ? (
              <>
                {" "}
                You&apos;ll be eligible in{" "}
                <span className="font-semibold text-cream">
                  {days} day{days === 1 ? "" : "s"}
                </span>
                .
              </>
            ) : null}
          </p>
          <p className="mt-2 text-[0.75rem] text-cream-faint">
            Picked the wrong year? Change the date above and this clears.
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Compact select for grouped controls (the DOB row), where each control has a
 * visually-hidden label and the group shares one error message.
 */
function BareSelect({
  id,
  label,
  placeholder,
  options,
  value,
  onChange,
  invalid,
  ref,
}: {
  id: string;
  label: string;
  placeholder: string;
  options: readonly string[] | readonly { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  ref?: React.Ref<HTMLSelectElement>;
}) {
  const items = options.map((option) =>
    typeof option === "string" ? { value: option, label: option } : option,
  );

  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <select
        ref={ref}
        id={id}
        value={value}
        aria-invalid={invalid || undefined}
        onChange={(event) => onChange(event.target.value)}
        className={`h-12 w-full cursor-pointer appearance-none rounded-xl bg-ink-700/70 px-3.5 pr-9 text-[0.9375rem] ring-1 ring-inset transition-shadow focus:outline-none focus:ring-2 focus:ring-fuchsia focus:shadow-focus-ring ${
          value ? "text-cream" : "text-cream-faint/70"
        } ${invalid ? "ring-bad/70" : "ring-line hover:ring-line-bright/80"}`}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {items.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
      <svg
        viewBox="0 0 20 20"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cream-muted"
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
    </div>
  );
}

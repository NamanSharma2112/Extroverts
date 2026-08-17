"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/SelectField";
import { useToast } from "@/components/ui/Toaster";
import { StepShell, WizardFooter } from "./StepShell";
import { STATES, graduationYears } from "@/lib/data";
import type { Errors } from "@/lib/types";
import type { useSignupForm } from "@/lib/useSignupForm";
import { firstErrorField } from "@/lib/validation";

type Props = {
  form: ReturnType<typeof useSignupForm>;
  errors: Errors;
  direction: "forward" | "back";
  onNext: () => void;
  onBack: () => void;
};

export function StepCampus({ form, errors, direction, onNext, onBack }: Props) {
  const { data, setField, markTouched, revealStepErrors, cityOptions, collegeOptions } =
    form;
  const { toast } = useToast();

  const stateRef = useRef<HTMLSelectElement>(null);
  const cityRef = useRef<HTMLSelectElement>(null);
  const collegeRef = useRef<HTMLSelectElement>(null);
  const gradRef = useRef<HTMLSelectElement>(null);

  /** Remembers the previous college so we can say what got cleared. */
  const lastCollege = useRef(data.college);
  useEffect(() => {
    if (data.college) lastCollege.current = data.college;
  }, [data.college]);

  function handleStateChange(value: string) {
    const lost = data.college || data.city;
    setField("state", value);
    markTouched("state");
    // Cascading a state change wipes city + college; say so rather than
    // letting two fields silently empty themselves.
    if (lost) {
      toast({
        kind: "info",
        title: "City and college cleared",
        message: `Pick them again for ${value}.`,
      });
    }
  }

  function handleNext() {
    const stepErrors = revealStepErrors(2);
    const bad = firstErrorField(2, stepErrors);

    if (bad) {
      toast({
        kind: "error",
        title: "Finish your campus details",
        message: stepErrors[bad],
      });
      const map: Record<string, React.RefObject<HTMLSelectElement | null>> = {
        state: stateRef,
        city: cityRef,
        college: collegeRef,
        gradYear: gradRef,
      };
      map[bad]?.current?.focus();
      return;
    }

    onNext();
  }

  return (
    <StepShell
      stepKey="campus"
      direction={direction}
      title="Where are you based?"
      description="We use this to show events you can actually get to, and people you'll run into again."
    >
      <div className="space-y-1">
        <SelectField
          ref={stateRef}
          id="state"
          label="State"
          placeholder="Select your state"
          options={STATES.map((state) => state.name)}
          value={data.state}
          error={errors.state}
          hint="Start here — it narrows everything below."
          onChange={(event) => handleStateChange(event.target.value)}
        />

        <SelectField
          ref={cityRef}
          id="city"
          label="City"
          placeholder={data.state ? "Select your city" : "Pick a state first"}
          options={cityOptions}
          value={data.city}
          error={errors.city}
          disabled={!data.state}
          hint={
            data.state
              ? `${cityOptions.length} ${cityOptions.length === 1 ? "city" : "cities"} in ${data.state}.`
              : undefined
          }
          onChange={(event) => {
            setField("city", event.target.value);
            markTouched("city");
          }}
        />

        <SelectField
          ref={collegeRef}
          id="college"
          label="College"
          placeholder={data.city ? "Select your college" : "Pick a city first"}
          options={collegeOptions}
          value={data.college}
          error={errors.college}
          disabled={!data.city}
          hint={
            data.city
              ? `${collegeOptions.length} listed in ${data.city}. Can't see yours? You can add it after signup.`
              : undefined
          }
          onChange={(event) => {
            setField("college", event.target.value);
            markTouched("college");
          }}
        />

        <SelectField
          ref={gradRef}
          id="gradYear"
          label="Graduation year"
          placeholder="Select year"
          options={graduationYears()}
          value={data.gradYear}
          error={errors.gradYear}
          hint="Helps us keep first-years and final-years in the right rooms."
          onChange={(event) => {
            setField("gradYear", event.target.value);
            markTouched("gradYear");
          }}
        />
      </div>

      {/* Live summary — confirms the cascade landed where the user expected. */}
      {data.college && (
        <p className="mt-1 flex items-start gap-2.5 rounded-2xl bg-fuchsia/[0.08] p-3.5 text-[0.8125rem] leading-relaxed text-cream-dim ring-1 ring-inset ring-fuchsia/25">
          <svg
            viewBox="0 0 20 20"
            className="mt-[0.125rem] h-4 w-4 shrink-0 text-fuchsia-soft"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M10 1.8 2.5 5.6v1.5h15V5.6L10 1.8ZM4.3 8.6v6.1H3v1.5h14v-1.5h-1.3V8.6h-1.9v6.1h-1.9V8.6H8.1v6.1H6.2V8.6H4.3Z" />
          </svg>
          <span>
            You&apos;ll see events near{" "}
            <span className="font-semibold text-cream">{data.college}</span>
            {data.city ? `, ${data.city}` : ""}.
          </span>
        </p>
      )}

      <WizardFooter onBack={onBack} backLabel="Back">
        <Button fullWidth size="lg" onClick={handleNext}>
          Continue
        </Button>
      </WizardFooter>
    </StepShell>
  );
}

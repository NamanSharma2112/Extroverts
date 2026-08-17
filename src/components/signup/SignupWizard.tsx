"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { PageShell } from "@/components/ui/PageShell";
import { ProgressSteps, type StepMeta } from "@/components/ui/ProgressSteps";
import { useToast } from "@/components/ui/Toaster";
import { StepAbout } from "./StepAbout";
import { StepAccount } from "./StepAccount";
import { StepCampus } from "./StepCampus";
import { StepVibe } from "./StepVibe";
import { SuccessScreen } from "./SuccessScreen";
import { clearConsent, readConsent } from "@/lib/consent";
import { resetOtpSession } from "@/lib/mockApi";
import type { StepIndex } from "@/lib/validation";
import { useSignupForm } from "@/lib/useSignupForm";

const STEPS: StepMeta[] = [
  { title: "Account", short: "account" },
  { title: "About you", short: "about" },
  { title: "Campus", short: "campus" },
  { title: "Your vibe", short: "vibe" },
];

export function SignupWizard() {
  const router = useRouter();
  const { toast } = useToast();
  const form = useSignupForm();

  const [step, setStep] = useState<StepIndex>(0);
  const [furthest, setFurthest] = useState<StepIndex>(0);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [submitting, setSubmitting] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null);
  const [consentChecked, setConsentChecked] = useState(false);

  const topRef = useRef<HTMLDivElement>(null);

  /* --- Gate: terms must be accepted before the wizard renders ------------- */
  useEffect(() => {
    if (readConsent()) {
      setConsentChecked(true);
      return;
    }
    toast({
      kind: "info",
      title: "Accept the rules first",
      message: "Signup opens once you've agreed to the terms.",
    });
    router.replace("/terms");
  }, [router, toast]);

  /* --- Warn before an accidental refresh mid-wizard ----------------------- */
  useEffect(() => {
    if (profileId) return;
    const dirty = Boolean(form.data.email || form.data.fullName);
    if (!dirty) return;

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      // Browsers show their own copy; the assignment is what arms the prompt.
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [form.data.email, form.data.fullName, profileId]);

  const goTo = useCallback(
    (next: StepIndex, dir: "forward" | "back") => {
      setDirection(dir);
      setStep(next);
      setFurthest((prev) => (next > prev ? next : prev));
      topRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    },
    [],
  );

  const advance = useCallback(() => {
    goTo(Math.min(3, step + 1) as StepIndex, "forward");
  }, [goTo, step]);

  const retreat = useCallback(() => {
    if (step === 0) {
      router.push("/terms");
      return;
    }
    goTo(Math.max(0, step - 1) as StepIndex, "back");
  }, [goTo, router, step]);

  /* Browser/OS back gesture should walk the wizard, not leave the page. */
  useEffect(() => {
    if (profileId) return;
    window.history.pushState({ wizardStep: step }, "");
    const onPopState = () => {
      if (step > 0) goTo((step - 1) as StepIndex, "back");
      else router.push("/terms");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [step, profileId, goTo, router]);

  function handleStartOver() {
    form.reset();
    clearConsent();
    resetOtpSession();
    setProfileId(null);
    setStep(0);
    setFurthest(0);
    router.push("/");
  }

  /* Hold rendering until consent and persisted data have both resolved, so a
     half-hydrated form never flashes on screen. */
  if (!consentChecked || !form.hydrated) {
    return (
      <PageShell>
        <div className="flex flex-1 items-center justify-center py-20">
          <span className="sr-only">Loading signup</span>
          <span
            aria-hidden="true"
            className="h-8 w-8 animate-spin rounded-full border-2 border-line-bright border-t-fuchsia"
          />
        </div>
      </PageShell>
    );
  }

  if (profileId) {
    return (
      <PageShell>
        <SuccessScreen
          data={form.data}
          profileId={profileId}
          onStartOver={handleStartOver}
        />
      </PageShell>
    );
  }

  const errors = form.visibleErrors(step);

  return (
    <PageShell
      back={{ label: "Go back", onClick: retreat }}
      right={
        <span className="shrink-0 text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-cream-faint">
          Join
        </span>
      }
    >
      <div ref={topRef} className="scroll-mt-24">
        <div className="rounded-3xl bg-ink-800/50 p-4 ring-1 ring-inset ring-line-soft sm:p-5">
          <ProgressSteps
            steps={STEPS}
            current={step}
            furthest={furthest}
            disabled={submitting}
            onJump={(index) =>
              goTo(index as StepIndex, index < step ? "back" : "forward")
            }
          />
        </div>
      </div>

      <div className="mt-7">
        {step === 0 && (
          <StepAccount
            form={form}
            errors={errors}
            direction={direction}
            onVerified={advance}
          />
        )}

        {step === 1 && (
          <StepAbout
            form={form}
            errors={errors}
            direction={direction}
            onNext={advance}
            onBack={retreat}
          />
        )}

        {step === 2 && (
          <StepCampus
            form={form}
            errors={errors}
            direction={direction}
            onNext={advance}
            onBack={retreat}
          />
        )}

        {step === 3 && (
          <StepVibe
            form={form}
            errors={errors}
            direction={direction}
            submitting={submitting}
            onBack={retreat}
            onSubmitStart={() => setSubmitting(true)}
            onSubmitEnd={() => setSubmitting(false)}
            onSuccess={(id) => {
              setSubmitting(false);
              setProfileId(id);
            }}
          />
        )}
      </div>

      {/* Step changes announced without stealing focus from the field. */}
      <div aria-live="polite" className="sr-only">
        Step {step + 1} of {STEPS.length}: {STEPS[step].title}
      </div>
    </PageShell>
  );
}

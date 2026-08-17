"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

/**
 * Per-step frame. Moves focus to the step heading on entry so screen-reader
 * and keyboard users land at the top of the new content instead of wherever
 * the previous step's button used to be.
 */
export function StepShell({
  title,
  description,
  direction,
  children,
  stepKey,
}: {
  title: string;
  description: ReactNode;
  /** Slide direction, so going back doesn't animate like going forward. */
  direction: "forward" | "back";
  children: ReactNode;
  stepKey: string;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
  }, [stepKey]);

  return (
    <div
      key={stepKey}
      className={
        direction === "forward" ? "animate-slide-in-right" : "animate-slide-in-left"
      }
    >
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="text-[1.5rem] font-bold leading-tight tracking-[-0.02em] text-cream outline-none sm:text-[1.75rem]"
      >
        {title}
      </h2>
      <p className="mt-2 text-[0.9375rem] leading-relaxed text-cream-muted">
        {description}
      </p>
      <div className="mt-6">{children}</div>
    </div>
  );
}

/** Shared Back / Continue row for the steps that use the standard pattern. */
export function WizardFooter({
  onBack,
  backLabel = "Back",
  children,
  hint,
}: {
  onBack?: () => void;
  backLabel?: string;
  children: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <div className="mt-8">
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-11 items-center justify-center gap-2 self-center rounded-full px-4 text-[0.9375rem] font-medium text-cream-muted transition-colors hover:bg-white/[0.07] hover:text-cream focus-visible:ring-2 focus-visible:ring-fuchsia sm:self-auto"
          >
            <svg
              viewBox="0 0 20 20"
              className="h-4 w-4"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M16 10H5m0 0 4.2-4.2M5 10l4.2 4.2"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {backLabel}
          </button>
        ) : (
          <span className="hidden sm:block" />
        )}

        <div className="sm:min-w-[13rem]">{children}</div>
      </div>

      {hint && (
        <p className="mt-4 text-center text-[0.75rem] leading-relaxed text-cream-faint sm:text-right">
          {hint}
        </p>
      )}
    </div>
  );
}

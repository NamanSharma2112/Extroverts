"use client";

export type StepMeta = { title: string; short: string };

/**
 * Wizard progress. Desktop gets the full rail with labels; mobile gets a
 * segmented bar plus "Step n of 4", which stays legible at 360px wide.
 * Completed steps are real buttons so users can jump back without losing data.
 */
export function ProgressSteps({
  steps,
  current,
  furthest,
  onJump,
  disabled,
}: {
  steps: StepMeta[];
  current: number;
  /** Highest step reached, so only visited steps are navigable. */
  furthest: number;
  onJump: (index: number) => void;
  disabled?: boolean;
}) {
  const percent = ((current + 1) / steps.length) * 100;

  return (
    <div>
      {/* --- Mobile --- */}
      <div className="sm:hidden">
        <div className="mb-2.5 flex items-baseline justify-between">
          <p className="text-[0.8125rem] font-semibold text-cream">
            {steps[current].title}
          </p>
          <p className="text-[0.6875rem] font-medium tabular-nums text-cream-muted">
            Step {current + 1} of {steps.length}
          </p>
        </div>
        <div className="flex gap-1.5" aria-hidden="true">
          {steps.map((step, index) => (
            <span
              key={step.short}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                index <= current ? "bg-brand-grad" : "bg-ink-500"
              }`}
            />
          ))}
        </div>
      </div>

      {/* --- Tablet / desktop --- */}
      <div className="hidden sm:block">
        <div className="relative">
          {/* Rail sits behind the markers, inset so it meets circle centres. */}
          <div
            aria-hidden="true"
            className="absolute left-0 right-0 top-[0.9375rem] mx-[10%] h-[2px] rounded-full bg-ink-500"
          >
            <div
              className="h-full rounded-full bg-brand-grad transition-[width] duration-500 ease-out"
              style={{
                width: `${(current / (steps.length - 1)) * 100}%`,
              }}
            />
          </div>

          <ol className="relative flex justify-between">
            {steps.map((step, index) => {
              const isDone = index < current;
              const isCurrent = index === current;
              const canJump = index <= furthest && index !== current && !disabled;

              return (
                <li
                  key={step.short}
                  className="flex w-1/4 flex-col items-center gap-2"
                >
                  <button
                    type="button"
                    disabled={!canJump}
                    onClick={() => canJump && onJump(index)}
                    aria-current={isCurrent ? "step" : undefined}
                    aria-label={`Step ${index + 1}: ${step.title}${
                      isDone ? " (completed)" : ""
                    }`}
                    className={`grid h-[1.875rem] w-[1.875rem] place-items-center rounded-full text-[0.75rem] font-bold transition-all duration-300 ${
                      isCurrent
                        ? "bg-brand-grad text-white shadow-glow ring-4 ring-fuchsia/20"
                        : isDone
                          ? "bg-brand-grad text-white"
                          : "bg-ink-600 text-cream-faint ring-1 ring-inset ring-line"
                    } ${canJump ? "cursor-pointer hover:scale-110" : "cursor-default"}`}
                  >
                    {isDone ? (
                      <svg
                        viewBox="0 0 16 16"
                        className="h-3.5 w-3.5"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M3.4 8.3l3 2.9 6.2-6.4"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      index + 1
                    )}
                  </button>

                  <span
                    className={`text-center text-[0.75rem] font-medium leading-tight transition-colors duration-300 ${
                      isCurrent
                        ? "text-cream"
                        : isDone
                          ? "text-cream-muted"
                          : "text-cream-faint"
                    }`}
                  >
                    {step.title}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Progress for assistive tech, independent of the visual treatment. */}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        aria-label="Signup progress"
        className="sr-only"
      />
    </div>
  );
}

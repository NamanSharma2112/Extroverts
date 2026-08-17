"use client";

import { useEffect, useState } from "react";
import {
  DEMO_EXISTING_EMAIL,
  DEMO_OTP,
  type FailureMode,
  getDemoConfig,
  setDemoConfig,
} from "@/lib/mockApi";

/**
 * Reviewer console.
 *
 * There is no backend to break on purpose, so every failure path — dropped
 * connection, 500, duplicate email, slow link — is armed from here. Without
 * this, half the error handling in the wizard would be unreachable.
 */

const MODES: { value: FailureMode; label: string; note: string }[] = [
  { value: "none", label: "Healthy", note: "Everything succeeds" },
  { value: "network", label: "Offline", note: "Connection failures, retryable" },
  { value: "server", label: "Server 500", note: "Backend errors, retryable" },
  {
    value: "email-taken",
    label: "Email taken",
    note: "Any email reports a duplicate",
  },
];

export function DemoPanel() {
  const [open, setOpen] = useState(false);
  const [failure, setFailure] = useState<FailureMode>("none");
  const [slow, setSlow] = useState(false);

  // Mirror module state on mount so the panel survives client navigation.
  useEffect(() => {
    const config = getDemoConfig();
    setFailure(config.failure);
    setSlow(config.slowNetwork);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function pickFailure(mode: FailureMode) {
    setFailure(mode);
    setDemoConfig({ failure: mode });
  }

  function toggleSlow() {
    const next = !slow;
    setSlow(next);
    setDemoConfig({ slowNetwork: next });
  }

  const armed = failure !== "none" || slow;

  return (
    <div className="fixed bottom-4 right-4 z-50 print:hidden">
      {open && (
        <div className="mb-2.5 w-[19rem] animate-fade-up rounded-2xl bg-ink-700/97 p-4 ring-1 ring-inset ring-line-bright/70 shadow-card backdrop-blur-xl">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[0.8125rem] font-semibold text-cream">
              Demo controls
            </h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close demo controls"
              className="rounded-lg p-1 text-cream-faint transition-colors hover:bg-white/[0.08] hover:text-cream"
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none">
                <path
                  d="M4 4l8 8M12 4l-8 8"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          <p className="mb-3 text-[0.75rem] leading-relaxed text-cream-faint">
            No backend here — arm a failure to exercise the error paths.
          </p>

          <div
            role="radiogroup"
            aria-label="Simulated API behaviour"
            className="space-y-1.5"
          >
            {MODES.map((mode) => {
              const active = failure === mode.value;
              return (
                <button
                  key={mode.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => pickFailure(mode.value)}
                  className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2 text-left transition-colors ${
                    active
                      ? "bg-fuchsia/[0.14] ring-1 ring-inset ring-fuchsia/45"
                      : "bg-ink-600/60 ring-1 ring-inset ring-line hover:ring-line-bright"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-[0.3125rem] h-2 w-2 shrink-0 rounded-full ${
                      active ? "bg-fuchsia" : "bg-line-bright"
                    }`}
                  />
                  <span>
                    <span className="block text-[0.8125rem] font-medium text-cream">
                      {mode.label}
                    </span>
                    <span className="block text-[0.6875rem] text-cream-faint">
                      {mode.note}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <label className="mt-3 flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-ink-600/60 px-3 py-2.5 ring-1 ring-inset ring-line">
            <span className="text-[0.8125rem] text-cream-dim">
              Slow connection
              <span className="block text-[0.6875rem] text-cream-faint">
                3× latency, to inspect spinners
              </span>
            </span>
            <span className="relative shrink-0">
              <input
                type="checkbox"
                checked={slow}
                onChange={toggleSlow}
                className="peer sr-only"
              />
              <span className="block h-5 w-9 rounded-full bg-ink-400 transition-colors peer-checked:bg-fuchsia peer-focus-visible:ring-2 peer-focus-visible:ring-fuchsia peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-ink-700" />
              <span className="pointer-events-none absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-4" />
            </span>
          </label>

          <dl className="mt-3 space-y-1.5 border-t border-line-soft pt-3 text-[0.6875rem]">
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-cream-faint">Valid OTP</dt>
              <dd className="font-semibold tabular-nums text-gold">
                {DEMO_OTP}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <dt className="shrink-0 text-cream-faint">Existing account</dt>
              <dd className="truncate font-medium text-cream-dim">
                {DEMO_EXISTING_EMAIL}
              </dd>
            </div>
          </dl>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`flex items-center gap-2 rounded-full px-3.5 py-2.5 text-[0.75rem] font-semibold ring-1 ring-inset backdrop-blur-xl transition-colors ${
          armed
            ? "bg-bad/20 text-bad-soft ring-bad/50"
            : "bg-ink-700/90 text-cream-muted ring-line-bright/70 hover:text-cream"
        }`}
      >
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor">
          <path d="M6.6 1.5a1 1 0 0 0-1 .86l-.16 1.2a5.3 5.3 0 0 0-.9.52l-1.12-.46a1 1 0 0 0-1.2.4l-.7 1.2a1 1 0 0 0 .22 1.25l.94.77a5.4 5.4 0 0 0 0 1.04l-.94.77a1 1 0 0 0-.22 1.25l.7 1.2a1 1 0 0 0 1.2.4l1.12-.46c.28.2.58.37.9.52l.16 1.2a1 1 0 0 0 1 .86h2.8a1 1 0 0 0 1-.86l.16-1.2c.32-.15.62-.32.9-.52l1.12.46a1 1 0 0 0 1.2-.4l.7-1.2a1 1 0 0 0-.22-1.25l-.94-.77a5.4 5.4 0 0 0 0-1.04l.94-.77a1 1 0 0 0 .22-1.25l-.7-1.2a1 1 0 0 0-1.2-.4l-1.12.46a5.3 5.3 0 0 0-.9-.52l-.16-1.2a1 1 0 0 0-1-.86H6.6ZM8 10.2a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4Z" />
        </svg>
        {armed ? "Failure armed" : "Demo controls"}
      </button>
    </div>
  );
}

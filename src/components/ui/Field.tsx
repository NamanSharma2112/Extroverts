"use client";

import type { ReactNode } from "react";

/** Shared chrome for every labelled control: label, hint, counter, error. */
export function Field({
  id,
  label,
  hint,
  error,
  optional,
  counter,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  counter?: string;
  children: ReactNode;
}) {
  return (
    <div className="w-full">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label
          htmlFor={id}
          className="text-[0.8125rem] font-medium text-cream-dim"
        >
          {label}
          {optional && (
            <span className="ml-1.5 font-normal text-cream-faint">
              (optional)
            </span>
          )}
        </label>
        {counter && (
          <span
            className="shrink-0 text-[0.6875rem] tabular-nums text-cream-faint"
            aria-hidden="true"
          >
            {counter}
          </span>
        )}
      </div>

      {children}

      {/* Reserve the message row so validating doesn't shift the layout. */}
      <div className="min-h-[1.375rem] pt-1.5">
        {error ? (
          <p
            id={`${id}-error`}
            role="alert"
            className="flex items-start gap-1.5 text-[0.8125rem] leading-snug text-bad-soft"
          >
            <AlertGlyph />
            <span>{error}</span>
          </p>
        ) : hint ? (
          <p
            id={`${id}-hint`}
            className="text-[0.8125rem] leading-snug text-cream-faint"
          >
            {hint}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function AlertGlyph() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="mt-[0.1875rem] h-3.5 w-3.5 shrink-0"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm0 3a.85.85 0 0 1 .85.9l-.2 3.2a.65.65 0 0 1-1.3 0l-.2-3.2A.85.85 0 0 1 8 4.5Zm0 7.25a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Z" />
    </svg>
  );
}

/** Input/select surface styling, shared so every control matches exactly. */
export function controlClasses(opts: {
  invalid?: boolean;
  disabled?: boolean;
  extra?: string;
}) {
  const { invalid, disabled, extra = "" } = opts;
  return [
    "w-full rounded-xl bg-ink-700/70 px-4 text-[0.9375rem] text-cream",
    "ring-1 ring-inset transition-[box-shadow,background-color,color] duration-150",
    "placeholder:text-cream-faint/70",
    invalid
      ? "ring-bad/70 focus:ring-bad focus:shadow-focus-ring-bad"
      : "ring-line hover:ring-line-bright/80 focus:ring-fuchsia/80 focus:shadow-focus-ring",
    "focus:outline-none",
    disabled ? "cursor-not-allowed opacity-55 hover:ring-line" : "",
    extra,
  ].join(" ");
}

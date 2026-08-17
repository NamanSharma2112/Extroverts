"use client";

import type { ReactNode } from "react";

export function Checkbox({
  id,
  checked,
  onChange,
  disabled,
  error,
  children,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className={`flex cursor-pointer items-start gap-3 rounded-2xl p-3.5 ring-1 ring-inset transition-colors duration-150 ${
          error
            ? "bg-bad/[0.07] ring-bad/45"
            : checked
              ? "bg-fuchsia/[0.08] ring-fuchsia/45"
              : "bg-ink-700/50 ring-line hover:ring-line-bright/80"
        } ${disabled ? "cursor-not-allowed opacity-55" : ""}`}
      >
        <span className="relative mt-[0.0625rem] flex h-5 w-5 shrink-0 items-center justify-center">
          <input
            id={id}
            type="checkbox"
            checked={checked}
            disabled={disabled}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(event) => onChange(event.target.checked)}
            className="peer absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-md bg-ink-800 ring-1 ring-inset ring-line-bright checked:bg-brand-grad checked:ring-0 focus-visible:ring-2 focus-visible:ring-fuchsia focus-visible:ring-offset-2 focus-visible:ring-offset-ink-900 disabled:cursor-not-allowed"
          />
          <svg
            viewBox="0 0 16 16"
            className="pointer-events-none relative h-3.5 w-3.5 scale-50 text-white opacity-0 transition duration-150 peer-checked:scale-100 peer-checked:opacity-100"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3.2 8.4l3 2.9 6.6-6.6"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span className="text-[0.875rem] leading-relaxed text-cream-dim">
          {children}
        </span>
      </label>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-2 pl-1 text-[0.8125rem] text-bad-soft"
        >
          {error}
        </p>
      )}
    </div>
  );
}

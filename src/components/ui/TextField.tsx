"use client";

import { forwardRef } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { Field, controlClasses } from "./Field";

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  counter?: string;
  /** Fixed content shown inside the control, e.g. a +91 dial code. */
  prefix?: ReactNode;
  trailing?: ReactNode;
};

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  function TextField(
    {
      id,
      label,
      hint,
      error,
      optional,
      counter,
      prefix,
      trailing,
      className = "",
      ...rest
    },
    ref,
  ) {
    const invalid = Boolean(error);

    return (
      <Field
        id={id}
        label={label}
        hint={hint}
        error={error}
        optional={optional}
        counter={counter}
      >
        <div className="relative flex items-stretch">
          {prefix && (
            <span
              className={`pointer-events-none absolute left-4 top-0 flex h-12 items-center text-[0.9375rem] ${
                invalid ? "text-bad-soft/80" : "text-cream-muted"
              }`}
            >
              {prefix}
            </span>
          )}
          <input
            ref={ref}
            id={id}
            aria-invalid={invalid || undefined}
            aria-describedby={
              error ? `${id}-error` : hint ? `${id}-hint` : undefined
            }
            className={controlClasses({
              invalid,
              disabled: rest.disabled,
              extra: `h-12 ${prefix ? "pl-[3.25rem]" : ""} ${
                trailing ? "pr-11" : ""
              } ${className}`,
            })}
            {...rest}
          />
          {trailing && (
            <span className="absolute right-3.5 top-0 flex h-12 items-center">
              {trailing}
            </span>
          )}
        </div>
      </Field>
    );
  },
);

/** Green check that fades in once a field is valid and non-empty. */
export function ValidGlyph() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="h-[1.125rem] w-[1.125rem] animate-pop-in text-good"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="9" fill="currentColor" fillOpacity="0.16" />
      <path
        d="M5.9 10.3l2.7 2.6 5.5-5.6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

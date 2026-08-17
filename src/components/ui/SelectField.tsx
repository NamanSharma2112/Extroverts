"use client";

import { forwardRef } from "react";
import type { SelectHTMLAttributes } from "react";
import { Field, controlClasses } from "./Field";

type Option = { value: string; label: string };

type SelectFieldProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "id"> & {
  id: string;
  label: string;
  options: readonly Option[] | readonly string[];
  placeholder: string;
  hint?: string;
  error?: string;
  optional?: boolean;
};

function normalize(
  options: readonly Option[] | readonly string[],
): readonly Option[] {
  return options.map((option) =>
    typeof option === "string" ? { value: option, label: option } : option,
  );
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(
  function SelectField(
    {
      id,
      label,
      options,
      placeholder,
      hint,
      error,
      optional,
      className = "",
      value,
      ...rest
    },
    ref,
  ) {
    const invalid = Boolean(error);
    const items = normalize(options);
    const isPlaceholder = !value;

    return (
      <Field
        id={id}
        label={label}
        hint={hint}
        error={error}
        optional={optional}
      >
        <div className="relative">
          <select
            ref={ref}
            id={id}
            value={value}
            aria-invalid={invalid || undefined}
            aria-describedby={
              error ? `${id}-error` : hint ? `${id}-hint` : undefined
            }
            className={controlClasses({
              invalid,
              disabled: rest.disabled,
              extra: `h-12 cursor-pointer appearance-none pr-11 ${
                isPlaceholder ? "text-cream-faint/70" : ""
              } ${className}`,
            })}
            {...rest}
          >
            <option value="" disabled>
              {placeholder}
            </option>
            {items.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <Chevron invalid={invalid} disabled={rest.disabled} />
        </div>
      </Field>
    );
  },
);

function Chevron({
  invalid,
  disabled,
}: {
  invalid?: boolean;
  disabled?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={`pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 ${
        disabled ? "text-cream-faint/50" : invalid ? "text-bad-soft" : "text-cream-muted"
      }`}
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
  );
}

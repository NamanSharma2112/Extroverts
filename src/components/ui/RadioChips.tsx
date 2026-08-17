"use client";

/**
 * Single-select chip group backed by real radio inputs, so arrow keys move
 * between options and the group reads as one control to assistive tech.
 */
export function RadioChips({
  id,
  legend,
  options,
  value,
  onChange,
  error,
  hint,
  columns = false,
}: {
  id: string;
  legend: string;
  options: readonly { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  /** Stack as a 2-up grid instead of a wrapping row. */
  columns?: boolean;
}) {
  return (
    <fieldset aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}>
      <legend className="mb-2.5 text-[0.8125rem] font-medium text-cream-dim">
        {legend}
      </legend>

      <div
        className={
          columns
            ? "grid grid-cols-2 gap-2"
            : "flex flex-wrap gap-2"
        }
      >
        {options.map((option) => {
          const active = value === option.value;
          return (
            <label
              key={option.value}
              className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[0.875rem] font-medium ring-1 ring-inset transition-all duration-150 ${
                active
                  ? "bg-brand-grad text-white ring-0 shadow-[0_6px_20px_-10px_rgba(217,70,239,0.9)]"
                  : error
                    ? "bg-ink-700/60 text-cream-dim ring-bad/45 hover:ring-bad/70"
                    : "bg-ink-700/70 text-cream-dim ring-line hover:bg-ink-600/80 hover:text-cream hover:ring-line-bright"
              }`}
            >
              <input
                type="radio"
                name={id}
                value={option.value}
                checked={active}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          );
        })}
      </div>

      <div className="min-h-[1.375rem] pt-2">
        {error ? (
          <p id={`${id}-error`} role="alert" className="text-[0.8125rem] text-bad-soft">
            {error}
          </p>
        ) : hint ? (
          <p id={`${id}-hint`} className="text-[0.8125rem] text-cream-faint">
            {hint}
          </p>
        ) : null}
      </div>
    </fieldset>
  );
}

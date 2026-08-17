"use client";

/**
 * Multi-select chip group. Rendered as a real fieldset of checkboxes so the
 * group is announced correctly and reachable with Tab/Space alone.
 */
export function ChoiceChips({
  legend,
  options,
  selected,
  onToggle,
  max,
  error,
  hint,
  id,
}: {
  legend: string;
  options: readonly string[];
  selected: string[];
  onToggle: (value: string) => void;
  max: number;
  error?: string;
  hint?: string;
  id: string;
}) {
  const atMax = selected.length >= max;

  return (
    <fieldset aria-describedby={error ? `${id}-error` : `${id}-hint`}>
      <div className="mb-2.5 flex items-baseline justify-between gap-3">
        <legend className="text-[0.8125rem] font-medium text-cream-dim">
          {legend}
        </legend>
        <span
          className={`shrink-0 text-[0.6875rem] tabular-nums ${
            atMax ? "text-gold" : "text-cream-faint"
          }`}
        >
          {selected.length}/{max}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isOn = selected.includes(option);
          // Unselected chips go dead once the cap is reached — the cap is
          // communicated by state, not by an error after the fact.
          const blocked = !isOn && atMax;

          return (
            <label
              key={option}
              className={`group inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-[0.8125rem] font-medium ring-1 ring-inset transition-all duration-150 ${
                isOn
                  ? "bg-brand-grad text-white ring-0 shadow-[0_6px_20px_-10px_rgba(217,70,239,0.9)]"
                  : blocked
                    ? "cursor-not-allowed bg-ink-700/40 text-cream-faint/60 ring-line-soft"
                    : "bg-ink-700/70 text-cream-dim ring-line hover:bg-ink-600/80 hover:text-cream hover:ring-line-bright"
              }`}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={isOn}
                disabled={blocked}
                onChange={() => onToggle(option)}
              />
              <span
                aria-hidden="true"
                className={`grid h-3.5 w-3.5 place-items-center transition-transform duration-150 ${
                  isOn ? "scale-100" : "scale-0"
                }`}
              >
                <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none">
                  <path
                    d="M2.4 6.3l2.2 2.2L9.6 3.5"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className={isOn ? "" : "-ml-1.5"}>{option}</span>
            </label>
          );
        })}
      </div>

      <div className="min-h-[1.375rem] pt-2">
        {error ? (
          <p
            id={`${id}-error`}
            role="alert"
            className="text-[0.8125rem] text-bad-soft"
          >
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

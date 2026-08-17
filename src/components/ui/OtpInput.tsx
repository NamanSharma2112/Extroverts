"use client";

import { useEffect, useRef } from "react";
import type { ClipboardEvent, KeyboardEvent } from "react";

/**
 * Six-box one-time-code input.
 *
 * The app ships a single cramped text field for this; splitting it into boxes
 * with real keyboard handling is the main UX upgrade on this screen. It
 * supports: type-to-advance, backspace-to-retreat, arrow navigation, pasting a
 * whole code into any box, and SMS/email autofill via `one-time-code`.
 */
export function OtpInput({
  value,
  onChange,
  onComplete,
  length = 6,
  disabled,
  invalid,
  id = "otp",
  describedBy,
}: {
  value: string;
  onChange: (next: string) => void;
  /** Fired once the final digit lands, so the user needn't press a button. */
  onComplete?: (code: string) => void;
  length?: number;
  disabled?: boolean;
  invalid?: boolean;
  id?: string;
  describedBy?: string;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = value.split("").slice(0, length);

  /* Autofocus the first empty box when the screen mounts. */
  useEffect(() => {
    const target = Math.min(value.length, length - 1);
    refs.current[target]?.focus();
    // Intentionally mount-only: refocusing on every keystroke fights the user.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function focusBox(index: number) {
    const clamped = Math.max(0, Math.min(length - 1, index));
    const node = refs.current[clamped];
    node?.focus();
    node?.select();
  }

  function commit(next: string, caret: number) {
    const trimmed = next.slice(0, length);
    onChange(trimmed);
    if (trimmed.length === length) {
      // Blur so the mobile keyboard drops before the spinner appears.
      refs.current[length - 1]?.blur();
      onComplete?.(trimmed);
    } else {
      focusBox(caret);
    }
  }

  function handleInput(index: number, raw: string) {
    const incoming = raw.replace(/\D/g, "");
    if (!incoming) return;

    const chars = digits.slice();

    if (incoming.length > 1) {
      // Autofill or a fast paste landing as input: spread from here.
      for (let i = 0; i < incoming.length && index + i < length; i += 1) {
        chars[index + i] = incoming[i];
      }
      const next = chars.join("").slice(0, length);
      commit(next, Math.min(index + incoming.length, length - 1));
      return;
    }

    chars[index] = incoming;
    // Keep the string dense so `value.length` always means "digits entered".
    const next = chars.join("").replace(/\s/g, "");
    commit(next, index + 1);
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace") {
      event.preventDefault();
      const chars = digits.slice();
      if (chars[index]) {
        chars[index] = "";
        onChange(chars.join("").trimEnd());
        focusBox(index);
      } else if (index > 0) {
        chars[index - 1] = "";
        onChange(chars.slice(0, index - 1).join(""));
        focusBox(index - 1);
      }
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusBox(index - 1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      focusBox(index + 1);
    }
    if (event.key === "Delete") {
      event.preventDefault();
      onChange(digits.slice(0, index).join(""));
      focusBox(index);
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, length);
    if (!pasted) return;
    commit(pasted, Math.min(pasted.length, length - 1));
  }

  return (
    <div
      className={`flex justify-between gap-2 sm:gap-2.5 ${
        invalid ? "animate-shake" : ""
      }`}
    >
      {Array.from({ length }, (_, index) => {
        const digit = digits[index] ?? "";
        const isNext = index === value.length && !disabled;

        return (
          <input
            key={index}
            ref={(node) => {
              refs.current[index] = node;
            }}
            id={index === 0 ? id : `${id}-${index}`}
            // A single logical field: only the first box is labelled/described.
            aria-label={index === 0 ? "Verification code" : `Digit ${index + 1}`}
            aria-invalid={invalid || undefined}
            aria-describedby={index === 0 ? describedBy : undefined}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            pattern="[0-9]*"
            maxLength={length}
            value={digit}
            disabled={disabled}
            onChange={(event) => handleInput(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={handlePaste}
            onFocus={(event) => event.target.select()}
            className={`h-[3.25rem] w-full min-w-0 rounded-xl bg-ink-700/70 text-center text-[1.375rem] font-semibold tabular-nums text-cream ring-1 ring-inset transition-all duration-150 focus:outline-none disabled:opacity-55 sm:h-[3.75rem] sm:text-2xl ${
              invalid
                ? "ring-bad/70 focus:ring-bad focus:shadow-focus-ring-bad"
                : digit
                  ? "ring-fuchsia/55"
                  : isNext
                    ? "ring-line-bright"
                    : "ring-line"
            } focus:ring-2 focus:ring-fuchsia focus:shadow-focus-ring`}
          />
        );
      })}
    </div>
  );
}

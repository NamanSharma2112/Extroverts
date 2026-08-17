"use client";

import { forwardRef } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Spinner } from "./Spinner";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "md" | "lg";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  /** Replaces the label while `loading` is true. */
  loadingText?: string;
  fullWidth?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
};

const base =
  "relative inline-flex items-center justify-center gap-2.5 rounded-full font-semibold tracking-[-0.01em] " +
  "transition-[transform,box-shadow,background-color,opacity] duration-200 ease-out select-none " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia focus-visible:ring-offset-2 " +
  "focus-visible:ring-offset-ink-900 disabled:cursor-not-allowed";

const variants: Record<Variant, string> = {
  primary:
    "bg-brand-grad text-white shadow-glow hover:shadow-glow-lg hover:brightness-[1.07] " +
    "active:scale-[0.985] disabled:opacity-40 disabled:saturate-[0.45] disabled:shadow-none " +
    "disabled:hover:brightness-100",
  secondary:
    "bg-ink-600/80 text-cream ring-1 ring-inset ring-line-bright/70 backdrop-blur-sm " +
    "hover:bg-ink-500/85 hover:ring-line-bright active:scale-[0.985] disabled:opacity-50",
  ghost:
    "bg-transparent text-cream-dim hover:bg-white/[0.07] hover:text-cream " +
    "active:scale-[0.985] disabled:opacity-45",
  danger:
    "bg-bad text-white shadow-[0_10px_34px_-14px_rgba(255,84,112,0.8)] hover:brightness-110 " +
    "active:scale-[0.985] disabled:opacity-55",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-[0.9375rem]",
  lg: "h-[3.25rem] px-7 text-base",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      loading = false,
      loadingText,
      fullWidth = false,
      leadingIcon,
      trailingIcon,
      className = "",
      children,
      disabled,
      type = "button",
      ...rest
    },
    ref,
  ) {
    // `loading` implies disabled — that is what stops double submits.
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={`${base} ${variants[variant]} ${sizes[size]} ${
          fullWidth ? "w-full" : ""
        } ${className}`}
        {...rest}
      >
        {loading ? (
          <>
            <Spinner className="h-[1.15rem] w-[1.15rem]" />
            <span>{loadingText ?? children}</span>
          </>
        ) : (
          <>
            {leadingIcon}
            {children}
            {trailingIcon}
          </>
        )}
      </button>
    );
  },
);

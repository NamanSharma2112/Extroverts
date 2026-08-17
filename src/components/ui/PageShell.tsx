"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";

/**
 * Frame for the interior screens (terms, signup, login): quiet ambient wash,
 * wordmark that returns home, and an optional back affordance on the left.
 */
export function PageShell({
  children,
  back,
  right,
  wide = false,
}: {
  children: ReactNode;
  back?: { label: string; onClick: () => void } | { label: string; href: string };
  right?: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="flex min-h-screen-safe flex-col">
      <header className="sticky top-0 z-30 border-b border-line-soft/70 bg-ink-900/80 backdrop-blur-xl">
        <div
          className={`mx-auto flex h-16 items-center justify-between gap-3 px-4 sm:h-[4.5rem] sm:px-6 ${
            wide ? "max-w-6xl" : "max-w-3xl"
          }`}
        >
          <div className="flex min-w-0 items-center gap-1">
            {back &&
              ("href" in back ? (
                <Link
                  href={back.href}
                  aria-label={back.label}
                  className="-ml-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-cream-muted transition-colors hover:bg-white/[0.08] hover:text-cream focus-visible:ring-2 focus-visible:ring-fuchsia"
                >
                  <BackGlyph />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={back.onClick}
                  aria-label={back.label}
                  className="-ml-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-cream-muted transition-colors hover:bg-white/[0.08] hover:text-cream focus-visible:ring-2 focus-visible:ring-fuchsia"
                >
                  <BackGlyph />
                </button>
              ))}
            <Link
              href="/"
              className="min-w-0 rounded-lg px-1 py-1 focus-visible:ring-2 focus-visible:ring-fuchsia"
              aria-label="Extroverts home"
            >
              <Logo size="sm" />
            </Link>
          </div>
          {right}
        </div>
      </header>

      <main
        id="main"
        className={`mx-auto flex w-full flex-1 flex-col px-4 pb-10 pt-6 sm:px-6 sm:pt-8 ${
          wide ? "max-w-6xl" : "max-w-3xl"
        }`}
      >
        {children}
      </main>
    </div>
  );
}

function BackGlyph() {
  return (
    <svg viewBox="0 0 20 20" className="h-[1.125rem] w-[1.125rem]" fill="none" aria-hidden="true">
      <path
        d="M16 10H5m0 0 4.2-4.2M5 10l4.2 4.2"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

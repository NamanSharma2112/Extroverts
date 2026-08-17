"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { HeroScene, SCENES } from "@/components/brand/HeroScene";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { usePrefersReducedMotion } from "@/lib/usePersistedState";

const SLIDE_MS = 5200;

/**
 * Landing screen.
 *
 * Mirrors the app's opener: a full-bleed slideshow of night scenes that
 * auto-advances, with the wordmark pinned top-left and the two entry CTAs
 * pinned to the bottom. Advancing pauses on hover/focus, on tab-away, and
 * whenever the OS asks for reduced motion.
 */
export function LandingScreen() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  const touchStartX = useRef<number | null>(null);

  const goTo = useCallback((next: number) => {
    setIndex(((next % SCENES.length) + SCENES.length) % SCENES.length);
  }, []);

  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  /* Auto-advance */
  useEffect(() => {
    if (paused || reducedMotion) return;
    const timer = setTimeout(next, SLIDE_MS);
    return () => clearTimeout(timer);
  }, [index, paused, reducedMotion, next]);

  /* Don't burn slides while the tab is in the background. */
  useEffect(() => {
    const onVisibility = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  /* Arrow-key navigation for the slideshow. */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const scene = SCENES[index];

  return (
    <main
      id="main"
      className="relative flex min-h-screen-safe flex-col overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0].clientX;
      }}
      onTouchEnd={(event) => {
        const start = touchStartX.current;
        if (start === null) return;
        const delta = event.changedTouches[0].clientX - start;
        if (Math.abs(delta) > 45) (delta < 0 ? next : prev)();
        touchStartX.current = null;
      }}
    >
      {/* --- Cross-fading art stack --- */}
      <div className="absolute inset-0">
        {SCENES.map((item, i) => (
          <div
            key={item.id}
            className="absolute inset-0 transition-opacity duration-[900ms] ease-in-out"
            style={{ opacity: i === index ? 1 : 0 }}
          >
            <HeroScene palette={item} />
          </div>
        ))}
      </div>

      {/* --- Header --- */}
      <header className="relative z-10 flex items-center justify-between px-5 pt-6 sm:px-8 sm:pt-7 lg:px-14">
        <Logo size="md" />
        <Link
          href="/login"
          className="rounded-full px-4 py-2 text-[0.875rem] font-medium text-cream-dim transition-colors hover:bg-white/[0.08] hover:text-cream focus-visible:ring-2 focus-visible:ring-fuchsia"
        >
          Log in
        </Link>
      </header>

      {/* --- Slide copy --- */}
      <div className="relative z-10 flex flex-1 flex-col justify-end px-5 pb-7 pt-16 sm:px-8 sm:pb-9 lg:px-14 lg:pb-12">
        <div className="mx-auto w-full max-w-2xl lg:mx-0 lg:max-w-3xl">
          {/* key= restarts the entry animation on every slide change */}
          <div key={scene.id} className="animate-fade-up">
            <p className="mb-3.5 inline-flex items-center gap-2 rounded-full bg-white/[0.09] px-3 py-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.13em] text-cream-dim ring-1 ring-inset ring-white/15 backdrop-blur-sm">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-hot opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-hot" />
              </span>
              {scene.kicker}
            </p>

            <h1 className="whitespace-pre-line text-[2.125rem] font-bold leading-[1.08] tracking-[-0.025em] text-cream sm:text-[3rem] lg:text-[3.75rem]">
              {scene.headline}
            </h1>

            <p className="mt-4 max-w-xl text-[0.9375rem] leading-relaxed text-cream-dim sm:text-base">
              {scene.sub}
            </p>
          </div>

          {/* --- Dots --- */}
          <div className="mt-7 flex items-center gap-2.5" role="tablist" aria-label="Highlights">
            {SCENES.map((item, i) => {
              const active = i === index;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Slide ${i + 1} of ${SCENES.length}`}
                  onClick={() => goTo(i)}
                  className="group py-2 focus-visible:ring-2 focus-visible:ring-fuchsia focus-visible:ring-offset-2 focus-visible:ring-offset-ink-900"
                >
                  <span
                    className={`relative block h-1.5 overflow-hidden rounded-full transition-all duration-300 ${
                      active
                        ? "w-9 bg-white/25"
                        : "w-1.5 bg-white/30 group-hover:bg-white/55"
                    }`}
                  >
                    {active && (
                      <span
                        key={`${item.id}-fill`}
                        className="absolute inset-y-0 left-0 rounded-full bg-brand-grad"
                        style={{
                          animation:
                            paused || reducedMotion
                              ? "none"
                              : `fill-bar ${SLIDE_MS}ms linear forwards`,
                          width: paused || reducedMotion ? "100%" : undefined,
                        }}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* --- CTAs --- */}
          <div className="mt-8 flex flex-col gap-3 sm:max-w-md sm:flex-row sm:items-center">
            <Button
              size="lg"
              fullWidth
              className="sm:flex-1"
              onClick={() => router.push("/terms")}
              trailingIcon={
                <svg
                  viewBox="0 0 20 20"
                  className="h-4 w-4"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 10h11m0 0-4.2-4.2M15 10l-4.2 4.2"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              }
            >
              Get started
            </Button>

            <Link
              href="/login"
              className="inline-flex h-[3.25rem] items-center justify-center rounded-full bg-white/[0.08] px-7 text-base font-semibold text-cream ring-1 ring-inset ring-white/15 backdrop-blur-sm transition-colors hover:bg-white/[0.14] focus-visible:ring-2 focus-visible:ring-fuchsia sm:flex-1"
            >
              I have an account
            </Link>
          </div>

          {/* Width-capped on mobile so it can't run under the demo pill. */}
          <p className="mt-5 max-w-[17rem] text-[0.75rem] leading-relaxed text-cream-faint sm:max-w-none">
            18+ only. Free to join — we verify your email, never post on your
            behalf.
          </p>
        </div>
      </div>

      {/* Announce slide changes without moving focus. */}
      <div aria-live="polite" className="sr-only">
        {scene.kicker}
      </div>

      <style>{`
        @keyframes fill-bar {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </main>
  );
}

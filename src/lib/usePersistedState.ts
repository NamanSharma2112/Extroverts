"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * State mirrored into sessionStorage so a refresh mid-wizard doesn't wipe the
 * form. Reads happen after mount to keep server and first client render
 * identical (otherwise React logs a hydration mismatch).
 */
export function usePersistedState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(key);
      if (raw !== null) setValue(JSON.parse(raw) as T);
    } catch {
      /* private mode, quota, or corrupt JSON — fall back to `initial`. */
    }
    setHydrated(true);
  }, [key]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* Persistence is a convenience, never a requirement. */
    }
  }, [key, value, hydrated]);

  const clear = useCallback(() => {
    try {
      window.sessionStorage.removeItem(key);
    } catch {
      /* no-op */
    }
  }, [key]);

  return { value, setValue, hydrated, clear } as const;
}

/** Counts down to zero once per second; used for OTP resend cooldowns. */
export function useCountdown(initialSec = 0) {
  const [secondsLeft, setSecondsLeft] = useState(initialSec);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (timer.current) {
      clearInterval(timer.current);
      timer.current = null;
    }
  }, []);

  const start = useCallback(
    (sec: number) => {
      stop();
      setSecondsLeft(sec);
      timer.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            stop();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    },
    [stop],
  );

  useEffect(() => stop, [stop]);

  return { secondsLeft, start, stop } as const;
}

/** True once the user has asked the OS to cut animation. */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { Toast, ToastKind } from "@/lib/types";

type ToastInput = { kind: ToastKind; title: string; message?: string };

type ToastApi = {
  toast: (input: ToastInput) => void;
  dismiss: (id: number) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

const AUTO_DISMISS_MS: Record<ToastKind, number> = {
  success: 4500,
  info: 4500,
  // Errors linger — the user may need to read them while fixing a field.
  error: 7000,
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (input: ToastInput) => {
      const id = nextId.current++;
      setToasts((prev) => {
        // Collapse an identical repeat (e.g. mashing a failing button) and cap
        // the stack so a burst of errors can't bury the form.
        const deduped = prev.filter(
          (item) => !(item.title === input.title && item.kind === input.kind),
        );
        return [...deduped.slice(-2), { id, ...input }];
      });
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), AUTO_DISMISS_MS[input.kind]),
      );
    },
    [dismiss],
  );

  const api = useMemo<ToastApi>(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside <ToastProvider>");
  return context;
}

function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: Toast[];
  onDismiss: (id: number) => void;
}) {
  return (
    <div
      // Assertive so a submit failure interrupts rather than waiting its turn.
      role="region"
      aria-live="assertive"
      aria-label="Notifications"
      /* Offset below the sticky header at every width so a toast never covers
         the wordmark: centered on mobile, right-aligned from `sm` up. */
      className="pointer-events-none fixed inset-x-0 top-[4.25rem] z-[60] flex flex-col items-center gap-2.5 px-4 sm:inset-x-auto sm:right-4 sm:top-[5rem] sm:items-end"
    >
      {toasts.map((item) => (
        <ToastCard key={item.id} toast={item} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

const kindStyles: Record<ToastKind, { ring: string; icon: string }> = {
  error: { ring: "ring-bad/45", icon: "text-bad-soft" },
  success: { ring: "ring-good/45", icon: "text-good" },
  info: { ring: "ring-fuchsia/45", icon: "text-fuchsia-soft" },
};

function ToastCard({
  toast,
  onDismiss,
}: {
  toast: Toast;
  onDismiss: (id: number) => void;
}) {
  const style = kindStyles[toast.kind];

  return (
    <div
      className={`pointer-events-auto flex w-full max-w-md animate-toast-in items-start gap-3 rounded-2xl bg-ink-700/95 p-3.5 pr-2.5 ring-1 ring-inset shadow-card backdrop-blur-xl ${style.ring}`}
    >
      <span className={`mt-[0.0625rem] shrink-0 ${style.icon}`}>
        <ToastIcon kind={toast.kind} />
      </span>

      <div className="min-w-0 flex-1 pt-[0.0625rem]">
        <p className="text-[0.875rem] font-semibold leading-snug text-cream">
          {toast.title}
        </p>
        {toast.message && (
          <p className="mt-1 text-[0.8125rem] leading-snug text-cream-muted">
            {toast.message}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="-mt-0.5 shrink-0 rounded-lg p-1.5 text-cream-faint transition-colors hover:bg-white/[0.08] hover:text-cream focus-visible:ring-2 focus-visible:ring-fuchsia"
      >
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none">
          <path
            d="M4 4l8 8M12 4l-8 8"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
}

function ToastIcon({ kind }: { kind: ToastKind }) {
  if (kind === "success") {
    return (
      <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor">
        <path d="M10 1.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Zm4.3 6.4-5.1 5.2a.9.9 0 0 1-1.3 0L5.7 11a.9.9 0 0 1 1.3-1.3l1.6 1.6 4.4-4.5a.9.9 0 0 1 1.3 1.3Z" />
      </svg>
    );
  }
  if (kind === "error") {
    return (
      <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor">
        <path d="M10 1.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Zm0 3.6a1 1 0 0 1 1 1.1l-.24 4.2a.76.76 0 0 1-1.52 0L9 6.2a1 1 0 0 1 1-1.1Zm0 9.5a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor">
      <path d="M10 1.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Zm0 3.4a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3Zm1.5 9.7h-3a.85.85 0 0 1 0-1.7h.65V9.6H8.6a.85.85 0 0 1 0-1.7h1.4c.47 0 .85.38.85.85v4.15h.65a.85.85 0 0 1 0 1.7Z" />
    </svg>
  );
}

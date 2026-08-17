"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { PageShell } from "@/components/ui/PageShell";
import { useToast } from "@/components/ui/Toaster";
import { saveConsent } from "@/lib/consent";
import { TERMS_SECTIONS } from "./content";

export function TermsScreen() {
  const router = useRouter();
  const { toast } = useToast();

  const [agreedTerms, setAgreedTerms] = useState(false);
  const [agreedAge, setAgreedAge] = useState(false);
  const [marketing, setMarketing] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [readProgress, setReadProgress] = useState(0);
  const [atEnd, setAtEnd] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const consentRef = useRef<HTMLDivElement>(null);

  /** Tracks how much of the document has actually been scrolled past. */
  const measure = useCallback(() => {
    const node = scrollRef.current;
    if (!node) return;
    const scrollable = node.scrollHeight - node.clientHeight;
    if (scrollable <= 8) {
      // Short viewport-independent case: nothing to scroll, count it as read.
      setReadProgress(1);
      setAtEnd(true);
      return;
    }
    const ratio = Math.min(1, node.scrollTop / scrollable);
    setReadProgress(ratio);
    setAtEnd(ratio > 0.985);
  }, []);

  useEffect(() => {
    measure();
    const node = scrollRef.current;
    if (!node) return;
    node.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      node.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  /* Clear the error as soon as the user satisfies it. */
  useEffect(() => {
    if (agreedTerms && agreedAge) setError(null);
  }, [agreedTerms, agreedAge]);

  function jumpToEnd() {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
  }

  async function handleAccept() {
    if (!agreedTerms || !agreedAge) {
      const message = !agreedTerms
        ? "Accept the Terms and Privacy Policy to continue."
        : "Confirm you're 18 or older to continue.";
      setError(message);
      toast({
        kind: "error",
        title: "One box still needs ticking",
        message,
      });
      consentRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }

    setSubmitting(true);
    // Brief hold so the transition reads as a deliberate step, not a jump.
    await new Promise((resolve) => setTimeout(resolve, 450));
    saveConsent({ terms: agreedTerms, age: agreedAge, marketing });
    router.push("/signup");
  }

  return (
    <PageShell back={{ label: "Back to home", href: "/" }}>
      <div className="animate-fade-up">
        <p className="mb-2 text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-fuchsia-soft">
          Before you join
        </p>
        <h1 className="text-[1.75rem] font-bold leading-tight tracking-[-0.02em] text-cream sm:text-[2.125rem]">
          Terms &amp; community rules
        </h1>
        <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-cream-muted">
          Extroverts puts strangers in the same room. These rules are what keep
          that safe and worth doing.
        </p>
      </div>

      {/* Sample-copy disclosure — this build is an assessment replica. */}
      <p className="mt-5 flex items-start gap-2.5 rounded-xl bg-gold/[0.09] p-3.5 text-[0.75rem] leading-relaxed text-gold-soft ring-1 ring-inset ring-gold/25">
        <svg
          viewBox="0 0 16 16"
          className="mt-[0.125rem] h-3.5 w-3.5 shrink-0"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm0 2.9a.95.95 0 1 1 0 1.9.95.95 0 0 1 0-1.9Zm1.25 8h-2.5a.7.7 0 0 1 0-1.4h.55V8.3h-.4a.7.7 0 0 1 0-1.4h1.1c.39 0 .7.31.7.7v3.4h.55a.7.7 0 0 1 0 1.4Z" />
        </svg>
        <span>
          Sample copy for a front-end assessment build. This is not the live
          Extroverts legal agreement.
        </span>
      </p>

      {/* --- Scrollable document --- */}
      <section
        aria-label="Terms and community rules"
        className="mt-5 overflow-hidden rounded-3xl bg-ink-700/55 ring-1 ring-inset ring-line shadow-card"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line-soft px-4 py-3 sm:px-5">
          <p className="text-[0.75rem] font-medium text-cream-muted">
            Version 3.1 · Updated 4 August 2026
          </p>
          <p
            className="shrink-0 text-[0.6875rem] font-semibold tabular-nums text-cream-faint"
            aria-live="polite"
          >
            {Math.round(readProgress * 100)}% read
          </p>
        </div>

        {/* Reading progress */}
        <div className="h-[3px] bg-ink-500" aria-hidden="true">
          <div
            className="h-full bg-brand-grad transition-[width] duration-150 ease-out"
            style={{ width: `${readProgress * 100}%` }}
          />
        </div>

        <div className="relative">
          <div
            ref={scrollRef}
            tabIndex={0}
            role="region"
            aria-label="Terms document, scrollable"
            className="scrollbar-slim h-[clamp(17rem,42vh,26rem)] overflow-y-auto overscroll-contain px-4 py-5 sm:px-6"
          >
            {TERMS_SECTIONS.map((section, index) => (
              <article key={section.heading} className={index > 0 ? "mt-6" : ""}>
                <h2 className="text-[0.9375rem] font-semibold text-cream">
                  <span className="mr-2 text-fuchsia-soft">{index + 1}.</span>
                  {section.heading}
                </h2>
                {section.body.map((paragraph, i) => (
                  <p
                    key={i}
                    className="mt-2 text-[0.875rem] leading-relaxed text-cream-muted"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="mt-2.5 space-y-1.5">
                    {section.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex gap-2.5 text-[0.875rem] leading-relaxed text-cream-muted"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-[0.5rem] h-1 w-1 shrink-0 rounded-full bg-fuchsia"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}

            <p className="mt-7 border-t border-line-soft pt-4 text-[0.8125rem] text-cream-faint">
              That&apos;s everything. Questions before you join? Write to{" "}
              <span className="text-cream-dim">hello@extroverts.app</span>.
            </p>
          </div>

          {/* Fade + jump affordance while there's more to read */}
          {!atEnd && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink-800 to-transparent"
              />
              <button
                type="button"
                onClick={jumpToEnd}
                className="absolute bottom-3.5 left-1/2 -translate-x-1/2 animate-fade-in rounded-full bg-ink-600/95 px-3.5 py-2 text-[0.75rem] font-semibold text-cream ring-1 ring-inset ring-line-bright backdrop-blur-sm transition-colors hover:bg-ink-500 focus-visible:ring-2 focus-visible:ring-fuchsia"
              >
                Skip to the end
                <svg
                  viewBox="0 0 16 16"
                  className="ml-1.5 inline h-3 w-3"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M8 3v10m0 0 4-4m-4 4-4-4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </>
          )}
        </div>
      </section>

      {/* --- Consent --- */}
      <div ref={consentRef} className="mt-6 space-y-2.5">
        <Checkbox
          id="agree-terms"
          checked={agreedTerms}
          onChange={setAgreedTerms}
          disabled={submitting}
          error={error && !agreedTerms ? error : undefined}
        >
          I&apos;ve read and agree to the{" "}
          <span className="font-medium text-cream">Terms of Service</span> and{" "}
          <span className="font-medium text-cream">Privacy Policy</span>.
        </Checkbox>

        <Checkbox
          id="agree-age"
          checked={agreedAge}
          onChange={setAgreedAge}
          disabled={submitting}
          error={error && agreedTerms && !agreedAge ? error : undefined}
        >
          I&apos;m <span className="font-medium text-cream">18 or older</span>.
          Extroverts lists events at licensed venues and private homes.
        </Checkbox>

        <Checkbox
          id="agree-marketing"
          checked={marketing}
          onChange={setMarketing}
          disabled={submitting}
        >
          Email me events near my campus. Optional — you can turn this off any
          time.
        </Checkbox>
      </div>

      {/* --- Actions --- */}
      <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        <Button
          variant="ghost"
          size="lg"
          disabled={submitting}
          onClick={() => router.push("/")}
          className="sm:w-auto"
        >
          Not right now
        </Button>
        <Button
          size="lg"
          loading={submitting}
          loadingText="Just a sec…"
          onClick={handleAccept}
          className="sm:min-w-[16rem]"
          fullWidth
        >
          Agree &amp; continue
        </Button>
      </div>

      <p className="mt-4 text-center text-[0.75rem] text-cream-faint sm:text-right">
        Next: verify your email — takes about a minute.
      </p>
    </PageShell>
  );
}

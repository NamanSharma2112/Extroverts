"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { MONTHS } from "@/lib/data";
import type { SignupData } from "@/lib/types";
import { PRONOUN_OPTIONS } from "@/lib/data";

/**
 * Terminal success state. Confirms what was created, states what happens next,
 * and gives reviewers a one-click way back to the top of the flow.
 */
export function SuccessScreen({
  data,
  profileId,
  onStartOver,
}: {
  data: SignupData;
  profileId: string;
  onStartOver: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Land focus on the outcome so it is announced, not just painted.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  const firstName = data.fullName.trim().split(" ")[0] || "there";
  const pronounLabel =
    data.pronoun === "other"
      ? data.pronounCustom
      : PRONOUN_OPTIONS.find((option) => option.value === data.pronoun)?.label ??
        "—";
  const month = data.dobMonth ? MONTHS[Number(data.dobMonth) - 1] : "";

  return (
    <div className="animate-fade-up py-4">
      {/* --- Celebration --- */}
      <div className="relative mx-auto mb-7 flex h-24 w-24 items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inset-0 animate-pop-in rounded-full bg-brand-grad opacity-25 blur-xl"
        />
        <span className="relative grid h-20 w-20 animate-pop-in place-items-center rounded-full bg-brand-grad shadow-glow-lg">
          <svg viewBox="0 0 32 32" className="h-9 w-9 text-white" fill="none" aria-hidden="true">
            <path
              d="M8 16.8l5.4 5.2L24 10.4"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <Sparks />
      </div>

      <div className="text-center">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-[1.75rem] font-bold leading-tight tracking-[-0.02em] text-cream outline-none sm:text-[2.25rem]"
        >
          You&apos;re in, {firstName}.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-[0.9375rem] leading-relaxed text-cream-muted">
          Your profile is live. We&apos;ve started matching you with parties,
          gigs and hangouts around{" "}
          <span className="font-medium text-cream-dim">{data.city}</span>.
        </p>
      </div>

      {/* --- Profile card --- */}
      <div className="mt-8 overflow-hidden rounded-3xl bg-ink-700/55 ring-1 ring-inset ring-line shadow-card">
        <div className="relative h-20 bg-brand-grad">
          <div className="grain absolute inset-0 opacity-40" />
        </div>

        {/* `relative` is load-bearing: the gradient banner above is positioned,
            so a static sibling would paint under it and clip the avatar. */}
        <div className="relative px-5 pb-5 sm:px-6">
          <div className="-mt-9 mb-4 flex items-end gap-4">
            <span className="grid h-[4.5rem] w-[4.5rem] shrink-0 place-items-center rounded-2xl bg-ink-600 text-[1.5rem] font-bold text-cream ring-4 ring-ink-700">
              {initials(data.fullName)}
            </span>
            <div className="min-w-0 pb-1">
              <p className="truncate text-[1.0625rem] font-semibold text-cream">
                {data.fullName}
              </p>
              <p className="truncate text-[0.8125rem] text-cream-muted">
                {pronounLabel} · Class of {data.gradYear}
              </p>
            </div>
          </div>

          {data.bio && (
            <p className="mb-4 text-[0.875rem] leading-relaxed text-cream-dim">
              {data.bio}
            </p>
          )}

          <dl className="grid gap-3 border-t border-line-soft pt-4 sm:grid-cols-2">
            <Row label="Email" value={data.email} verified />
            <Row label="Mobile" value={`+91 ${data.phone.replace(/(\d{5})(\d{5})/, "$1 $2")}`} />
            <Row label="College" value={data.college} />
            <Row
              label="Born"
              value={
                data.dobDay && month ? `${data.dobDay} ${month} ${data.dobYear}` : "—"
              }
            />
          </dl>

          <div className="mt-4 border-t border-line-soft pt-4">
            <p className="mb-2.5 text-[0.75rem] font-medium text-cream-faint">
              Matching on
            </p>
            <div className="flex flex-wrap gap-1.5">
              {data.interests.map((interest) => (
                <span
                  key={interest}
                  className="rounded-full bg-fuchsia/[0.13] px-2.5 py-1 text-[0.75rem] font-medium text-fuchsia-soft ring-1 ring-inset ring-fuchsia/25"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* --- Next steps --- */}
      <ol className="mt-6 space-y-2.5">
        {[
          "Three events near your campus are already waiting on your feed.",
          "Hosts see your college and interests when they approve guests.",
          "Turn on event-day texts so you never miss a venue change.",
        ].map((item, index) => (
          <li
            key={item}
            className="flex items-start gap-3 rounded-2xl bg-ink-700/40 p-3.5 text-[0.875rem] leading-relaxed text-cream-dim ring-1 ring-inset ring-line-soft"
          >
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-grad text-[0.6875rem] font-bold text-white">
              {index + 1}
            </span>
            {item}
          </li>
        ))}
      </ol>

      {/* --- Actions --- */}
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/"
          className="inline-flex h-[3.25rem] flex-1 items-center justify-center rounded-full bg-brand-grad px-7 text-base font-semibold text-white shadow-glow transition-[filter,box-shadow] hover:shadow-glow-lg hover:brightness-[1.07] focus-visible:ring-2 focus-visible:ring-fuchsia focus-visible:ring-offset-2 focus-visible:ring-offset-ink-900"
        >
          Explore tonight&apos;s events
        </Link>
        <Button variant="secondary" size="lg" onClick={onStartOver} className="sm:w-auto">
          Run the flow again
        </Button>
      </div>

      <p className="mt-5 text-center text-[0.75rem] text-cream-faint">
        Profile reference{" "}
        <span className="font-medium tabular-nums text-cream-muted">{profileId}</span>
        {" · "}
        Front-end demo — nothing was sent to a server.
      </p>
    </div>
  );
}

function Row({
  label,
  value,
  verified,
}: {
  label: string;
  value: string;
  verified?: boolean;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-[0.6875rem] uppercase tracking-[0.1em] text-cream-faint">
        {label}
      </dt>
      <dd className="mt-1 flex items-center gap-1.5">
        <span className="truncate text-[0.875rem] text-cream-dim">{value}</span>
        {verified && (
          <svg
            viewBox="0 0 16 16"
            className="h-3.5 w-3.5 shrink-0 text-good"
            fill="currentColor"
            aria-label="Verified"
            role="img"
          >
            <path d="M8 1.2 9.9 3l2.5-.2.5 2.4 2.1 1.4-1.2 2.2 1.2 2.2-2.1 1.4-.5 2.4-2.5-.2L8 16.4 6.1 14.6l-2.5.2-.5-2.4L1 11l1.2-2.2L1 6.6l2.1-1.4.5-2.4L6.1 3 8 1.2Zm-.7 9.9 3.9-3.9-1.1-1.1-2.8 2.8-1.4-1.4-1.1 1.1 2.5 2.5Z" />
          </svg>
        )}
      </dd>
    </div>
  );
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "EX";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Static confetti burst — deterministic positions, no layout thrash. */
function Sparks() {
  const specks = [
    { x: -34, y: -22, c: "#FFC24B", s: 6 },
    { x: 32, y: -28, c: "#FF3D8B", s: 5 },
    { x: 40, y: 14, c: "#D946EF", s: 7 },
    { x: -40, y: 18, c: "#7C3AED", s: 5 },
    { x: 6, y: -40, c: "#34D399", s: 5 },
    { x: -14, y: 40, c: "#FFC24B", s: 6 },
  ];

  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0">
      {specks.map((speck, index) => (
        <span
          key={index}
          className="absolute left-1/2 top-1/2 animate-pop-in rounded-full"
          style={{
            width: speck.s,
            height: speck.s,
            backgroundColor: speck.c,
            transform: `translate(${speck.x * 1.6}px, ${speck.y * 1.6}px)`,
            animationDelay: `${140 + index * 55}ms`,
          }}
        />
      ))}
    </span>
  );
}

# Extroverts — Signup Wizard (web replication)

A responsive web replication of the landing page, terms screen and **4-step
signup wizard** from the Android app
[**Extroverts – Party • Hangout • Vibe**](https://play.google.com/store/apps/details?id=com.pro.nubpack)
(`com.pro.nubpack`) — *"Random people. Real parties."*

Front-end only. There is no backend: every network call is a latency-bearing,
fallible mock so the UI has to handle spinners, retries, server-side field
errors and duplicate-submit protection exactly as it would in production.

---

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
```

```bash
npm run build        # production build
npm run lint         # eslint
npm run typecheck    # tsc --noEmit
```

**Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 3 ·
Poppins via `next/font` (self-hosted, no external request at runtime).

---

## The flow

```
/                 Landing — auto-advancing 4-slide hero, Get started / Log in
   ↓
/terms            Terms & community rules — reading progress, 2 required consents
   ↓
/signup           The wizard (gated: no consent ⇒ redirected back to /terms)
   │
   ├─ Step 1  Account    email → 6-digit OTP → verified
   ├─ Step 2  About you  full name, date of birth (18+ gate), pronouns
   ├─ Step 3  Campus     state → city → college → graduation year
   ├─ Step 4  Your vibe  mobile, interests, one-line bio → submit
   ↓
                  Success — live profile card, reference id, run-again
/login            Passwordless login lane (same OTP mechanic)
```

Progressive disclosure is real: nothing past step 1 is reachable until the email
is verified, and the terms gate can't be skipped by typing `/signup` directly.

---

## Reaching every state

There is no mail server and no API to break, so the reachable-state problem is
solved explicitly:

- **OTP code:** `123456` (shown on the OTP screen).
- **Already-registered email:** `taken@extroverts.app`, `existing@extroverts.app`,
  `naman@extroverts.app`.
- **Already-registered phone:** `9876543210` → server-side field error on submit.
- **Demo controls** (bottom-right on every page) arm the rest:

  | Mode | What it does |
  | --- | --- |
  | Healthy | Everything succeeds |
  | Offline | Retryable connection failures on every call |
  | Server 500 | Retryable backend errors |
  | Email taken | Any address reports a duplicate |
  | Slow connection | 3× latency, to inspect loading states |

The panel turns red while a failure is armed so it's never ambiguous why
something is failing.

---

## Validation

Errors appear on blur (or on change once a field has been touched), never
before the user has had a go at the field. Messages are derived from current
state rather than stored, so a field can't display a message its value has
already fixed. A failed step submit reveals every message for that step, moves
focus to the first offending control, and raises a toast.

| Field | Rules |
| --- | --- |
| Email | Required · format · ≤254 chars · trimmed on blur · typo nudge (`gmial.com` → `gmail.com`) · duplicate-account check server-side |
| OTP | 6 digits · 10-minute expiry · 5 attempts then a 30s lockout · 30s resend cooldown |
| Full name | Required · 2–40 chars · letters/spaces/hyphens/apostrophes · no digits · whitespace-only rejected · internal double spaces collapsed on blur |
| Date of birth | Complete date · calendar-valid (31 Feb rejected) · **18+ enforced** · >100 flagged |
| Pronouns | Required · free-text variant required when "self-describe" is chosen (≤24 chars) |
| State / City / College | Required · each gated on its parent · a mismatched pair is rejected even if forced |
| Graduation year | Required |
| Mobile | Required · numeric-only input · exactly 10 digits · must start 6–9 · repeated-digit numbers rejected · displayed as `98765 43210`, stored raw |
| Interests | 3–8 selections · unselected chips go inert at the cap |
| Bio | Optional · ≤160 chars · whitespace-only rejected · countdown from 30 remaining |

**Cross-field cascades.** Changing state clears city *and* college (with a toast
saying so, rather than two fields silently emptying); changing city clears
college; shortening a month or year clears an out-of-range birth day; changing a
verified email drops the verified flag and requires a fresh code.

---

## Improvements over the app

The brief asked for these to be identified and fixed rather than replicated.

1. **The 18+ rule is actually enforced.** The app collects an age and never
   checks it. Here the wizard collects a date of birth, derives the exact age,
   blocks under-18s with an explanation of *why*, tells them how many days until
   they're eligible, and disables Continue while the block stands.
2. **A real OTP screen.** Six boxes instead of one cramped field: type-to-advance,
   backspace-to-retreat, arrow-key navigation, paste-anywhere-fills-everything,
   `one-time-code` autofill, auto-submit on the sixth digit, a masked email so
   you can confirm where the code went, a live resend countdown, a visible
   attempts-remaining counter, and a lockout after five wrong tries.
3. **Date of birth instead of a raw age number**, so the value is verifiable and
   can't drift as time passes.
4. **Nothing is lost, ever.** Progress survives a refresh (sessionStorage), a
   failed submit, and any amount of stepping backwards. Completed steps in the
   progress rail are clickable. The browser back gesture walks the wizard
   instead of dropping out of it, and a refresh mid-flow warns first.
5. **Cascade changes are announced** rather than silently wiping two fields.
6. **Read-back before commit** — step 4 has a collapsible review of everything
   entered, so the final submit isn't a leap of faith.
7. **Typo nudges** on common email-domain misspellings, offered as a one-tap fix
   rather than a blocking error.
8. **Reading progress on the terms**, with a skip-to-end affordance — the
   consent boxes stay enabled throughout, because gating them on scroll position
   is hostile to keyboard and screen-reader users.
9. **Distinct loading and disabled states.** Every async button shows a spinner
   with changed label text and goes disabled, so duplicate submissions are
   impossible; disabled primaries also desaturate so they don't read as active.
10. **Sample terms copy is labelled as sample copy**, so the page can't be
    mistaken for the real company's legal agreement.

---

## Accessibility & responsiveness

- Verified at **390 / 834 / 1440** px — the progress rail switches from a
  labelled desktop rail to a segmented mobile bar; every action row goes
  full-width and reverses order on small screens.
- Focus moves to the new step's heading on navigation, and to the outcome on
  success. Focus rings are keyboard-only.
- Errors are `role="alert"`; step changes and toasts announce via live regions;
  chip groups are real radio/checkbox fieldsets, so arrow keys and Space work.
- The message row under each field is height-reserved, so validating never
  shifts the layout.
- `prefers-reduced-motion` stops the hero slideshow and cuts every animation.
- Pinch-zoom is left enabled (`maximumScale: 5`).
- Toasts sit clear of the sticky header at every width, dedupe identical
  repeats, and cap at three so a burst can't bury the form.

---

## Artwork

Backgrounds are authored in-repo — layered gradient light pools, an SVG crowd
silhouette and a noise overlay, composed like a gig poster (stage glow behind,
crowd in front, copy over a bottom scrim). No stock photography, so there are no
licence questions, no external requests, and each slide re-tints from a single
palette object. Poppins is the only third-party asset, self-hosted at build time.

---

## QA

`scripts/qa-walkthrough.mjs` drives a real browser through the whole flow at
three viewports and then exercises the error paths — 30 assertions covering the
consent gate, every validation rule above, the state→city→college cascade reset,
back-navigation persistence, the wrong-OTP path, a failed submit and the
successful retry. It also fails on any uncaught console error.

```bash
npm run build && npx next start -p 3210 &
npm run qa -- http://127.0.0.1:3210 ./screenshots
```

Requires a local Chromium; set `CHROMIUM_PATH` if Playwright's bundled build
isn't present.

---

## Layout

```
src/
├── app/                      routes: /, /terms, /signup, /login
├── components/
│   ├── brand/                Logo, HeroScene (the authored artwork)
│   ├── landing/              LandingScreen — slideshow + CTAs
│   ├── terms/                TermsScreen + sample copy
│   ├── login/                LoginScreen — passwordless lane
│   ├── signup/               SignupWizard, the 4 steps, SuccessScreen
│   ├── ui/                   Button, TextField, SelectField, OtpInput,
│   │                         Checkbox, chips, Toaster, ProgressSteps, PageShell
│   └── DemoPanel.tsx         reviewer console for failure modes
└── lib/
    ├── validation.ts         all rules, age maths, input masks
    ├── mockApi.ts            fallible async endpoints + demo switches
    ├── useSignupForm.ts      form engine: derived errors, touched, cascades
    ├── data.ts               state → city → college hierarchy
    ├── consent.ts            terms gate
    └── types.ts
```

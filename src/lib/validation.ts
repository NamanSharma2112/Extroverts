import {
  MAX_INTERESTS,
  MIN_INTERESTS,
  citiesForState,
  collegesFor,
  daysInMonth,
} from "./data";
import type { Errors, FieldName, SignupData } from "./types";

export const LIMITS = {
  email: 254,
  fullName: 40,
  pronounCustom: 24,
  bio: 160,
  phone: 10,
  otp: 6,
} as const;

export const MIN_AGE = 18;
export const MAX_AGE = 100;

/**
 * Pragmatic email shape check: one @, a dot-bearing domain, no whitespace and
 * no doubled dots. Deliberately not RFC 5322 — over-strict patterns reject
 * real addresses, and the OTP round-trip is the real proof of ownership.
 */
const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

/** Letters (incl. accents/Devanagari), spaces, hyphens, apostrophes, periods. */
const NAME_RE = /^[\p{L}][\p{L}\s'.-]*$/u;

/** Common domain typos worth a gentle nudge rather than a hard rejection. */
const DOMAIN_SUGGESTIONS: Record<string, string> = {
  "gmail.co": "gmail.com",
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gmail.con": "gmail.com",
  "gnail.com": "gmail.com",
  "yahho.com": "yahoo.com",
  "yaho.com": "yahoo.com",
  "hotmial.com": "hotmail.com",
  "outlok.com": "outlook.com",
  "iclod.com": "icloud.com",
};

export function suggestEmailFix(email: string): string | null {
  const at = email.lastIndexOf("@");
  if (at < 0) return null;
  const domain = email.slice(at + 1).toLowerCase();
  const fixed = DOMAIN_SUGGESTIONS[domain];
  return fixed ? `${email.slice(0, at)}@${fixed}` : null;
}

/* --- Age ------------------------------------------------------------------ */

export type Dob = Pick<SignupData, "dobDay" | "dobMonth" | "dobYear">;

export function dobIsComplete(dob: Dob): boolean {
  return Boolean(dob.dobDay && dob.dobMonth && dob.dobYear);
}

/** Calendar-correct age in whole years, or null when the DOB is unusable. */
export function ageFromDob(dob: Dob): number | null {
  if (!dobIsComplete(dob)) return null;
  const day = Number(dob.dobDay);
  const month = Number(dob.dobMonth);
  const year = Number(dob.dobYear);
  if (!day || !month || !year) return null;
  if (day > daysInMonth(dob.dobMonth, dob.dobYear)) return null;

  const birth = new Date(year, month - 1, day);
  if (
    birth.getFullYear() !== year ||
    birth.getMonth() !== month - 1 ||
    birth.getDate() !== day
  ) {
    return null;
  }

  const today = new Date();
  if (birth > today) return null;

  let age = today.getFullYear() - year;
  const hadBirthday =
    today.getMonth() > month - 1 ||
    (today.getMonth() === month - 1 && today.getDate() >= day);
  if (!hadBirthday) age -= 1;
  return age;
}

/** Days until an under-18 user becomes eligible — used in the 18+ message. */
export function daysUntilEighteen(dob: Dob): number | null {
  if (!dobIsComplete(dob)) return null;
  const day = Number(dob.dobDay);
  const month = Number(dob.dobMonth);
  const year = Number(dob.dobYear);
  if (!day || !month || !year) return null;

  const eligible = new Date(year + MIN_AGE, month - 1, day);
  const today = new Date();
  const ms = eligible.getTime() - today.getTime();
  if (ms <= 0) return 0;
  return Math.ceil(ms / 86_400_000);
}

/* --- Field-level validators ---------------------------------------------- */

export function validateEmail(raw: string): string | undefined {
  const value = raw.trim();
  if (!value) return "Email is required.";
  if (value.length > LIMITS.email) return "That email is too long.";
  if (!EMAIL_RE.test(value)) return "Enter a valid email, like you@college.edu.";
  return undefined;
}

export function validateFullName(raw: string): string | undefined {
  const value = raw.trim();
  if (!value) return "Your name is required.";
  if (value.length < 2) return "That looks too short — use at least 2 letters.";
  if (value.length > LIMITS.fullName)
    return `Keep it under ${LIMITS.fullName} characters.`;
  if (/\d/.test(value)) return "Names can't contain numbers.";
  if (!NAME_RE.test(value))
    return "Letters, spaces, hyphens and apostrophes only.";
  return undefined;
}

export function validateDob(dob: Dob): string | undefined {
  if (!dob.dobDay || !dob.dobMonth || !dob.dobYear)
    return "Pick your full date of birth.";
  const age = ageFromDob(dob);
  if (age === null) return "That date doesn't exist — check the day.";
  if (age < MIN_AGE) {
    const days = daysUntilEighteen(dob);
    return days && days > 0
      ? `You need to be ${MIN_AGE} to join Extroverts. You're eligible in ${days} day${days === 1 ? "" : "s"}.`
      : `You need to be ${MIN_AGE} or older to join Extroverts.`;
  }
  if (age > MAX_AGE) return "Please double-check your year of birth.";
  return undefined;
}

export function validatePronoun(
  pronoun: string,
  custom: string,
): string | undefined {
  if (!pronoun) return "Pick how you'd like to be referred to.";
  if (pronoun !== "other") return undefined;
  const value = custom.trim();
  if (!value) return "Tell us your pronouns.";
  if (value.length > LIMITS.pronounCustom)
    return `Keep it under ${LIMITS.pronounCustom} characters.`;
  if (!/^[\p{L}][\p{L}\s/-]*$/u.test(value))
    return "Letters and slashes only, like ze/hir.";
  return undefined;
}

export function validatePhone(raw: string): string | undefined {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "Phone number is required.";
  if (digits.length !== LIMITS.phone)
    return `Enter all ${LIMITS.phone} digits (${digits.length}/${LIMITS.phone}).`;
  if (!/^[6-9]/.test(digits))
    return "Indian mobile numbers start with 6, 7, 8 or 9.";
  if (/^(\d)\1{9}$/.test(digits)) return "That doesn't look like a real number.";
  return undefined;
}

export function validateBio(raw: string): string | undefined {
  if (!raw) return undefined;
  if (!raw.trim()) return "Add a few words, or leave this empty.";
  if (raw.length > LIMITS.bio) return `Keep it under ${LIMITS.bio} characters.`;
  return undefined;
}

export function validateOtp(raw: string): string | undefined {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "Enter the 6-digit code we emailed you.";
  if (digits.length !== LIMITS.otp) return "The code is 6 digits long.";
  return undefined;
}

/* --- Step-level validation ------------------------------------------------ */

export type StepIndex = 0 | 1 | 2 | 3;

/**
 * Fields that belong to each wizard step, in DOM order. Used both to validate
 * a step and to move focus to the first offending field on a failed submit.
 */
export const STEP_FIELDS: Record<StepIndex, FieldName[]> = {
  0: ["email"],
  1: ["fullName", "dobDay", "pronoun", "pronounCustom"],
  2: ["state", "city", "college", "gradYear"],
  3: ["phone", "interests", "bio"],
};

export function validateStep(step: StepIndex, data: SignupData): Errors {
  const errors: Errors = {};

  if (step === 0) {
    const email = validateEmail(data.email);
    if (email) errors.email = email;
  }

  if (step === 1) {
    const name = validateFullName(data.fullName);
    if (name) errors.fullName = name;

    const dob = validateDob(data);
    // Anchored on the first DOB control so the message sits under the group.
    if (dob) errors.dobDay = dob;

    const pronoun = validatePronoun(data.pronoun, data.pronounCustom);
    if (pronoun) {
      if (!data.pronoun) errors.pronoun = pronoun;
      else errors.pronounCustom = pronoun;
    }
  }

  if (step === 2) {
    if (!data.state) errors.state = "Pick your state.";
    if (!data.city) {
      errors.city = data.state
        ? "Pick your city."
        : "Pick a state first, then your city.";
    } else if (!citiesForState(data.state).some((c) => c.name === data.city)) {
      errors.city = "That city isn't in the selected state.";
    }
    if (!data.college) {
      errors.college = data.city
        ? "Pick your college."
        : "Pick a city first, then your college.";
    } else if (!collegesFor(data.state, data.city).includes(data.college)) {
      errors.college = "That college isn't in the selected city.";
    }
    if (!data.gradYear) errors.gradYear = "Pick your graduation year.";
  }

  if (step === 3) {
    const phone = validatePhone(data.phone);
    if (phone) errors.phone = phone;

    if (data.interests.length < MIN_INTERESTS) {
      const left = MIN_INTERESTS - data.interests.length;
      errors.interests = `Pick ${left} more interest${left === 1 ? "" : "s"} so we can match your vibe.`;
    } else if (data.interests.length > MAX_INTERESTS) {
      errors.interests = `Pick at most ${MAX_INTERESTS} interests.`;
    }

    const bio = validateBio(data.bio);
    if (bio) errors.bio = bio;
  }

  return errors;
}

export function firstErrorField(
  step: StepIndex,
  errors: Errors,
): FieldName | undefined {
  return STEP_FIELDS[step].find((field) => errors[field]);
}

export function hasErrors(errors: Errors): boolean {
  return Object.values(errors).some(Boolean);
}

/* --- Input masks ---------------------------------------------------------- */

export function digitsOnly(value: string, max: number): string {
  return value.replace(/\D/g, "").slice(0, max);
}

/** 98765 43210 — grouped for readability while storing raw digits. */
export function formatPhone(digits: string): string {
  const d = digitsOnly(digits, LIMITS.phone);
  return d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5)}` : d;
}

/** Collapse internal runs of whitespace; used on blur, never mid-typing. */
export function tidyName(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

export function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!domain) return email;
  if (user.length <= 2) return `${user[0] ?? ""}***@${domain}`;
  return `${user.slice(0, 2)}${"*".repeat(Math.min(user.length - 2, 5))}@${domain}`;
}

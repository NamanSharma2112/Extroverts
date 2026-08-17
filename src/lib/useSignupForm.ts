"use client";

import { useCallback, useMemo, useState } from "react";
import { citiesForState, collegesFor, daysInMonth } from "./data";
import { emptySignup } from "./types";
import type { Errors, FieldName, SignupData } from "./types";
import { STEP_FIELDS, type StepIndex, validateStep } from "./validation";
import { usePersistedState } from "./usePersistedState";

const STORAGE_KEY = "ext_signup_v1";

/**
 * Form engine for the wizard.
 *
 * Errors are derived from the current data on every render rather than stored,
 * so a field can never display a message that its value has already fixed.
 * Visibility is gated on `touched` so nothing shouts at the user before they
 * have had a go at the field.
 */
export function useSignupForm() {
  const { value: data, setValue: setData, hydrated, clear } =
    usePersistedState<SignupData>(STORAGE_KEY, emptySignup);

  const [touched, setTouched] = useState<Set<string>>(new Set());
  /** Field errors returned by the API; cleared when the field is edited. */
  const [serverErrors, setServerErrors] = useState<Errors>({});

  const setField = useCallback(
    <K extends keyof SignupData>(field: K, value: SignupData[K]) => {
      setData((prev) => {
        const next = { ...prev, [field]: value };

        /* --- Cross-field cascades --- */

        if (field === "state") {
          // A stale city/college from another state must not survive.
          next.city = "";
          next.college = "";
        }

        if (field === "city") {
          next.college = "";
        }

        // Keep the day valid when the month or year shortens it (e.g. 31 → Feb).
        if (field === "dobMonth" || field === "dobYear") {
          const max = daysInMonth(next.dobMonth, next.dobYear);
          if (next.dobDay && Number(next.dobDay) > max) next.dobDay = "";
        }

        // Switching away from self-describe drops the free-text value.
        if (field === "pronoun" && value !== "other") {
          next.pronounCustom = "";
        }

        // Re-verification is required if the email changes after verifying.
        if (field === "email" && prev.emailVerified && value !== prev.email) {
          next.emailVerified = false;
        }

        return next;
      });

      // Editing a field invalidates whatever the server last said about it.
      setServerErrors((prev) => {
        if (!(field in prev)) return prev;
        const next = { ...prev };
        delete next[field as FieldName];
        return next;
      });
    },
    [setData],
  );

  const markTouched = useCallback((...fields: string[]) => {
    setTouched((prev) => {
      const next = new Set(prev);
      fields.forEach((field) => next.add(field));
      return next;
    });
  }, []);

  const isTouched = useCallback(
    (field: string) => touched.has(field),
    [touched],
  );

  /** All validation failures for a step, regardless of touched state. */
  const rawErrors = useCallback(
    (step: StepIndex) => validateStep(step, data),
    [data],
  );

  /** Only the messages the user should currently see. */
  const visibleErrors = useCallback(
    (step: StepIndex): Errors => {
      const all = validateStep(step, data);
      const shown: Errors = {};
      (Object.keys(all) as FieldName[]).forEach((field) => {
        if (touched.has(field)) shown[field] = all[field];
      });
      return { ...shown, ...serverErrors };
    },
    [data, touched, serverErrors],
  );

  /**
   * Called on a step's primary action: reveals every message for the step and
   * reports whether it is safe to advance.
   */
  const revealStepErrors = useCallback(
    (step: StepIndex): Errors => {
      markTouched(...STEP_FIELDS[step]);
      return validateStep(step, data);
    },
    [data, markTouched],
  );

  const setServerError = useCallback(
    (field: FieldName | "otp", message: string) => {
      setServerErrors((prev) => ({ ...prev, [field]: message }));
      markTouched(field);
    },
    [markTouched],
  );

  const clearServerError = useCallback((field: FieldName | "otp") => {
    setServerErrors((prev) => {
      if (!(field in prev)) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setData(emptySignup);
    setTouched(new Set());
    setServerErrors({});
    clear();
  }, [setData, clear]);

  /* Dependent option lists, recomputed only when their input changes. */
  const cityOptions = useMemo(
    () => citiesForState(data.state).map((city) => city.name),
    [data.state],
  );

  const collegeOptions = useMemo(
    () => collegesFor(data.state, data.city),
    [data.state, data.city],
  );

  const maxDay = useMemo(
    () => daysInMonth(data.dobMonth, data.dobYear),
    [data.dobMonth, data.dobYear],
  );

  const toggleInterest = useCallback(
    (interest: string) => {
      setData((prev) => ({
        ...prev,
        interests: prev.interests.includes(interest)
          ? prev.interests.filter((item) => item !== interest)
          : [...prev.interests, interest],
      }));
      markTouched("interests");
    },
    [setData, markTouched],
  );

  return {
    data,
    hydrated,
    setField,
    setData,
    touched,
    isTouched,
    markTouched,
    rawErrors,
    visibleErrors,
    revealStepErrors,
    setServerError,
    clearServerError,
    reset,
    cityOptions,
    collegeOptions,
    maxDay,
    toggleInterest,
  } as const;
}

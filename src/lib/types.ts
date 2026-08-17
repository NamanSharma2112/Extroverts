export type Pronoun = "he/him" | "she/her" | "they/them" | "other";

export type SignupData = {
  /* Step 1 — account */
  email: string;
  emailVerified: boolean;

  /* Step 2 — about you */
  fullName: string;
  dobDay: string;
  dobMonth: string;
  dobYear: string;
  pronoun: Pronoun | "";
  pronounCustom: string;

  /* Step 3 — campus */
  state: string;
  city: string;
  college: string;
  gradYear: string;

  /* Step 4 — your vibe */
  phone: string;
  interests: string[];
  bio: string;
};

export const emptySignup: SignupData = {
  email: "",
  emailVerified: false,
  fullName: "",
  dobDay: "",
  dobMonth: "",
  dobYear: "",
  pronoun: "",
  pronounCustom: "",
  state: "",
  city: "",
  college: "",
  gradYear: "",
  phone: "",
  interests: [],
  bio: "",
};

/** Every field name that can carry an inline error message. */
export type FieldName = keyof Omit<SignupData, "emailVerified">;

export type Errors = Partial<Record<FieldName | "otp", string>>;

export type ToastKind = "error" | "success" | "info";

export type Toast = {
  id: number;
  kind: ToastKind;
  title: string;
  message?: string;
};

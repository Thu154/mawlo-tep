// Shared by the browser (quick feedback) and the server (the real check).
export type Mode = "login" | "signup" | "forgot" | "reset";
export type Field = "name" | "email" | "password";
export type FieldError = "nameMissing" | "emailInvalid" | "passwordMissing" | "passwordShort" | "passwordLong" | "samePassword";
export type FormError = "wrongLogin" | "notConfirmed" | "tooMany" | "sessionOld" | "unknown";
export type AuthState = { fields?: Partial<Record<Field, FieldError>>; form?: FormError; sent?: boolean };

export const FIELDS: Record<Mode, Field[]> = {
  login: ["email", "password"],
  signup: ["name", "email", "password"],
  forgot: ["email"],
  reset: ["password"],
};

export const PASSWORD_MIN = 8;

export function validate(mode: Mode, data: FormData) {
  const get = (field: Field) => String(data.get(field) ?? "");
  const errors: NonNullable<AuthState["fields"]> = {};
  for (const field of FIELDS[mode]) {
    if (field === "name" && !get("name").trim()) errors.name = "nameMissing";
    if (field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(get("email").trim())) errors.email = "emailInvalid";
    if (field === "password") {
      const password = get("password");
      if (!password) errors.password = "passwordMissing";
      else if (mode !== "login" && password.length < PASSWORD_MIN) errors.password = "passwordShort";
      // The login service reads only the first 72 bytes.
      else if (mode !== "login" && new TextEncoder().encode(password).length > 72) errors.password = "passwordLong";
    }
  }
  return errors;
}

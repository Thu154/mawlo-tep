"use client";

import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { PeekingCats, type CatMood } from "./peeking-cats";

const field =
  "h-12 w-full rounded-2xl border-2 border-line bg-white px-4 text-base outline-none focus:border-teal aria-[invalid=true]:border-alert";

export function LoginForm() {
  const t = useTranslations("login");
  const [focus, setFocus] = useState<"email" | "password" | null>(null);
  const [shown, setShown] = useState(false);
  const [errors, setErrors] = useState<{ email?: boolean; password?: boolean }>({});
  const [notice, setNotice] = useState(false);
  const email = useRef<HTMLInputElement>(null);
  const password = useRef<HTMLInputElement>(null);

  const hasError = errors.email || errors.password;
  const mood: CatMood =
    focus === "password" ? (shown ? "peek" : "password") : hasError ? "error" : focus === "email" ? "email" : "idle";

  // The browser checks only the format. Real login is added after this design is approved.
  function submit(event: React.FormEvent) {
    event.preventDefault();
    const next = { email: !email.current?.validity.valid, password: !password.current?.value };
    setErrors(next);
    setNotice(!next.email && !next.password);
    if (next.email) email.current?.focus();
    else if (next.password) password.current?.focus();
  }

  return (
    <>
      <PeekingCats mood={mood} />
      <div className="rounded-[2rem] bg-white px-6 pt-9 pb-7 shadow-[0_12px_40px_-12px_rgb(59_42_42/0.2)] sm:px-9">
        <h1 className="text-center font-cute text-3xl font-semibold text-balance">{t("title")}</h1>
        <p className="mt-1 text-center text-soft">{t("subtitle")}</p>

        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block font-semibold">{t("email")}</label>
            <input
              ref={email} id="email" name="email" type="email" required autoComplete="email" className={field}
              aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined}
              onFocus={() => setFocus("email")} onBlur={() => setFocus(null)}
              onChange={() => setErrors((e) => ({ ...e, email: false }))}
            />
            {errors.email && <p id="email-error" className="mt-1 text-sm text-alert">{t("emailInvalid")}</p>}
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block font-semibold">{t("password")}</label>
            <div className="relative">
              <input
                ref={password} id="password" name="password" type={shown ? "text" : "password"} required
                autoComplete="current-password" className={`${field} pr-14`}
                aria-invalid={!!errors.password} aria-describedby={errors.password ? "password-error" : undefined}
                onFocus={() => setFocus("password")} onBlur={() => setFocus(null)}
                onChange={() => setErrors((e) => ({ ...e, password: false }))}
              />
              <button
                type="button" aria-label={t(shown ? "hidePassword" : "showPassword")}
                onMouseDown={(e) => e.preventDefault()} onClick={() => setShown(!shown)}
                className="absolute inset-y-0.5 right-1 grid w-11 place-items-center rounded-xl text-soft hover:text-ink"
              >
                <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
                  <circle cx="12" cy="12" r="3" />
                  {!shown && <path d="M4 20 20 4" />}
                </svg>
              </button>
            </div>
            {errors.password && <p id="password-error" className="mt-1 text-sm text-alert">{t("passwordMissing")}</p>}
            <p className="mt-2 text-right text-sm">
              <Link href="/forgot-password" prefetch={false} className="text-teal underline underline-offset-4 hover:text-teal-dark">{t("forgot")}</Link>
            </p>
          </div>

          <button type="submit" className="min-h-13 w-full rounded-2xl bg-teal px-4 py-2 font-cute text-lg font-semibold text-white hover:bg-teal-dark">
            {t("submit")}
          </button>
          {notice && <p role="status" className="rounded-xl bg-mint px-4 py-2 text-center text-sm">{t("notConnected")}</p>}
        </form>

        <p className="mt-6 text-center">
          {t("noAccount")}{" "}
          <Link href="/signup" prefetch={false} className="font-semibold text-teal underline underline-offset-4 hover:text-teal-dark">{t("signUp")}</Link>
        </p>
      </div>
    </>
  );
}

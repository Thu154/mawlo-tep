"use client";

import { useTranslations } from "next-intl";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { authAction } from "@/app/actions/auth";
import { Link } from "@/i18n/navigation";
import { FIELDS, validate, type AuthState, type Field, type Mode } from "@/lib/auth-form";
import { PeekingCats, type CatMood } from "./peeking-cats";
import { button, card, field as fieldStyle, link } from "./ui";

export function AuthForm({ mode }: { mode: Mode }) {
  const t = useTranslations("auth");
  const [state, action, pending] = useActionState<AuthState, FormData>(authAction.bind(null, mode), {});
  // Errors found in the browser replace the last server reply until the next submit.
  const [local, setLocal] = useState<AuthState | null>(null);
  const [focus, setFocus] = useState<Field | null>(null);
  const [shown, setShown] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const sentTitle = useRef<HTMLHeadingElement>(null);

  const { fields = {}, form: formError } = local ?? state;
  const firstError = FIELDS[mode].find((name) => fields[name]);
  const sent = state.sent && (mode === "signup" || mode === "forgot");

  useEffect(() => {
    if (sent) sentTitle.current?.focus();
    else if (firstError) form.current?.querySelector<HTMLInputElement>(`[name=${firstError}]`)?.focus();
  }, [sent, firstError, state, local]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const errors = validate(mode, data);
    if (Object.keys(errors).length) return setLocal({ fields: errors });
    setLocal(null);
    startTransition(() => action(data));
  }

  const mood: CatMood = sent ? "sent"
    : focus === "password" ? (shown ? "peek" : "password")
    : firstError || formError ? "error"
    : focus ? "email" : "idle";

  if (sent) {
    return (
      <>
        <PeekingCats mood={mood} />
        <div className={`${card} px-6 pt-9 pb-7 text-center sm:px-9`}>
          <h1 ref={sentTitle} tabIndex={-1} className="font-cute text-3xl font-semibold text-balance outline-none">
            {t(`${mode}.sentTitle`)}
          </h1>
          <p className="mt-3">{t(`${mode}.sentText`)}</p>
          <p className="mt-6"><Link href="/login" className={link}>{t("login.submit")}</Link></p>
        </div>
      </>
    );
  }

  const input = (name: Field) => {
    const error = fields[name];
    const password = name === "password";
    const hint = password && mode !== "login" && !error;
    return (
      <div key={name}>
        <label htmlFor={name} className="mb-1 block font-semibold">
          {t(`fields.${mode === "reset" ? "newPassword" : name}`)}
        </label>
        <div className="relative">
          <input
            id={name} name={name} required className={`${fieldStyle} ${password ? "pr-14" : ""}`}
            type={password ? (shown ? "text" : "password") : name === "email" ? "email" : "text"}
            autoComplete={password ? (mode === "login" ? "current-password" : "new-password") : name === "name" ? "nickname" : "email"}
            maxLength={name === "name" ? 40 : undefined}
            aria-invalid={!!error} aria-describedby={error || hint ? `${name}-note` : undefined}
            onFocus={() => setFocus(name)} onBlur={() => setFocus(null)}
            onChange={() => error && setLocal({ fields: { ...fields, [name]: undefined } })}
          />
          {password && (
            <button
              type="button" aria-label={t(shown ? "fields.hide" : "fields.show")}
              onMouseDown={(e) => e.preventDefault()} onClick={() => setShown(!shown)}
              className="absolute inset-y-0.5 right-1 grid w-11 place-items-center rounded-xl text-soft hover:text-ink"
            >
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
                <circle cx="12" cy="12" r="3" />
                {!shown && <path d="M4 20 20 4" />}
              </svg>
            </button>
          )}
        </div>
        {error && <p id={`${name}-note`} className="mt-1 text-sm text-alert">{t(`errors.${error}`)}</p>}
        {hint && <p id={`${name}-note`} className="mt-1 text-sm text-soft">{t("fields.passwordHint")}</p>}
      </div>
    );
  };

  return (
    <>
      <PeekingCats mood={mood} />
      <div className={`${card} px-6 pt-9 pb-7 sm:px-9`}>
        <h1 className="text-center font-cute text-3xl font-semibold text-balance">{t(`${mode}.title`)}</h1>
        <p className="mt-1 text-center text-soft">{t(`${mode}.subtitle`)}</p>

        <form ref={form} action={action} onSubmit={submit} noValidate className="mt-6 space-y-4">
          {FIELDS[mode].map(input)}
          {mode === "login" && (
            <p className="-mt-2 text-right text-sm">
              <Link href="/forgot-password" className="text-teal underline underline-offset-4 hover:text-teal-dark">{t("login.forgot")}</Link>
            </p>
          )}
          {formError && (
            <p role="alert" className="rounded-xl bg-alert/10 px-4 py-2 text-center text-sm text-alert">
              {t(`errors.${formError}`)}{" "}
              {formError === "sessionOld" && <Link href="/forgot-password" className="underline">{t("confirm.newLink")}</Link>}
            </p>
          )}
          <button type="submit" disabled={pending} className={`${button} w-full`}>{t(`${mode}.submit`)}</button>
        </form>

        {mode !== "reset" && (
          <p className="mt-6 text-center">
            {t(`${mode}.question`)}{" "}
            <Link href={mode === "login" ? "/signup" : "/login"} className={link}>{t(`${mode}.link`)}</Link>
          </p>
        )}
      </div>
    </>
  );
}

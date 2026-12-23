"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { startTransition, useActionState } from "react";
import { saveSettings } from "@/app/actions/profile";
import type { Profile } from "@/lib/supabase";
import { button, field } from "./ui";

export function SettingsForm({ profile }: { profile: Profile }) {
  const t = useTranslations("settings");
  const [{ status }, action, pending] = useActionState(saveSettings, {});
  const nameError = status === "nameMissing";
  const dateError = status === "dateInvalid";
  return (
    <form
      action={action} noValidate className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <div>
        <label htmlFor="name" className="mb-1 block font-semibold">{t("name")}</label>
        <input id="name" name="name" defaultValue={profile.display_name} maxLength={40} autoComplete="nickname" className={field}
          aria-invalid={nameError} aria-describedby={nameError ? "name-note" : undefined} />
        {nameError && <p id="name-note" role="alert" className="mt-1 text-sm text-alert">{t("nameMissing")}</p>}
      </div>

      <fieldset>
        <legend className="mb-1 font-semibold">{t("buddy")}</legend>
        <div className="grid grid-cols-2 gap-3">
          {(["max", "milo"] as const).map((buddy) => (
            <label key={buddy} className="flex cursor-pointer flex-col items-center rounded-3xl border-4 border-transparent bg-mint/60 p-3 has-checked:border-teal has-checked:bg-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal">
              <input type="radio" name="buddy" value={buddy} defaultChecked={profile.study_buddy === buddy} className="sr-only" />
              <Image src={`/brand/${buddy}-head.svg`} alt="" width={110} height={87} />
              <span className="font-cute text-xl font-semibold">{buddy === "max" ? "Max" : "Milo"}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="examDate" className="mb-1 block font-semibold">{t("examDate")}</label>
        <input id="examDate" name="examDate" type="date" defaultValue={profile.exam_date ?? ""} className={field}
          aria-invalid={dateError} aria-describedby="date-note" />
        <p id="date-note" className={`mt-1 text-sm ${dateError ? "text-alert" : "text-soft"}`}>{t(dateError ? "dateInvalid" : "examDateHint")}</p>
      </div>

      <button type="submit" disabled={pending} className={`${button} w-full`}>{t("save")}</button>
      <p role="status" className={`min-h-6 text-center font-semibold ${status === "failed" ? "text-alert" : "text-teal"}`}>
        {!pending && status === "saved" && t("saved")}
        {!pending && status === "failed" && t("failed")}
      </p>
    </form>
  );
}

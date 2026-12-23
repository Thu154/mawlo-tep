"use client";

import { useTranslations } from "next-intl";
import { button } from "@/components/ui";

export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useTranslations("site");
  return (
    <main className="mx-auto grid min-h-dvh max-w-md place-content-center px-4 text-center">
      <h1 className="font-cute text-3xl font-semibold text-balance">{t("errorTitle")}</h1>
      <p className="mt-2">{t("errorText")}</p>
      <button type="button" onClick={reset} className={`${button} mt-6`}>{t("tryAgain")}</button>
    </main>
  );
}

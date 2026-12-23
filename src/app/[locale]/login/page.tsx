import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { LoginForm } from "@/components/login-form";
import { SiteHeader } from "@/components/site-header";

export default function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale(use(params).locale);
  const t = useTranslations("site");
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-md flex-1 px-4 pt-4 pb-8 sm:pt-8">
        <LoginForm />
      </main>
      <p className="mx-auto max-w-xl px-6 pb-6 text-center text-xs text-soft">{t("disclaimer")}</p>
    </div>
  );
}

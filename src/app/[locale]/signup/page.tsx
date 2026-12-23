import { setRequestLocale } from "next-intl/server";
import { AuthForm } from "@/components/auth-form";
import { PageShell } from "@/components/page-shell";
import { redirect } from "@/i18n/navigation";
import { getProfile } from "@/lib/supabase";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (await getProfile()) redirect({ href: "/", locale });
  return <PageShell width="form"><AuthForm mode="signup" /></PageShell>;
}

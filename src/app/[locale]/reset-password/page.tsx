import { setRequestLocale } from "next-intl/server";
import { AuthForm } from "@/components/auth-form";
import { PageShell } from "@/components/page-shell";
import { requireProfile } from "@/lib/supabase";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireProfile(locale);
  return <PageShell width="form" loggedIn><AuthForm mode="reset" /></PageShell>;
}

import { setRequestLocale } from "next-intl/server";
import { AuthForm } from "@/components/auth-form";
import { PageShell } from "@/components/page-shell";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  return <PageShell width="form"><AuthForm mode="forgot" /></PageShell>;
}

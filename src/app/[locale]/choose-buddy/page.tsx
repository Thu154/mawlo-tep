import { setRequestLocale } from "next-intl/server";
import { BuddyChooser } from "@/components/buddy-chooser";
import { PageShell } from "@/components/page-shell";
import { requireProfile } from "@/lib/supabase";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireProfile(locale);
  return <PageShell loggedIn><BuddyChooser /></PageShell>;
}

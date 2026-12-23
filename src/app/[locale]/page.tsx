import { setRequestLocale } from "next-intl/server";
import { Intro } from "@/components/intro";
import { PageShell } from "@/components/page-shell";
import { StudentHome } from "@/components/student-home";
import { redirect } from "@/i18n/navigation";
import { getProfile } from "@/lib/supabase";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const profile = await getProfile();
  if (!profile) return <PageShell width="wide"><Intro /></PageShell>;
  const buddy = profile.study_buddy ?? redirect({ href: "/choose-buddy", locale });
  return (
    <PageShell width="wide" loggedIn>
      <StudentHome name={profile.display_name} buddy={buddy} examDate={profile.exam_date} />
    </PageShell>
  );
}

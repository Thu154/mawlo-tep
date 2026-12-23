import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/page-shell";
import { SettingsForm } from "@/components/settings-form";
import { card, link } from "@/components/ui";
import { Link, redirect } from "@/i18n/navigation";
import { requireProfile } from "@/lib/supabase";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const profile = await requireProfile(locale);
  const buddy = profile.study_buddy ?? redirect({ href: "/choose-buddy", locale });
  const t = await getTranslations("settings");
  const say = await getTranslations("buddy");
  return (
    <PageShell width="form" loggedIn>
      <h1 className="font-cute text-3xl font-semibold">{t("title")}</h1>
      <div className="mt-3 flex items-center gap-3">
        <Image src={`/brand/${buddy}-head.svg`} alt="" width={84} height={66} className="shrink-0" />
        <p><strong className="mr-1.5 font-cute font-semibold">{say(buddy)}</strong>{say(`settings.${buddy}`)}</p>
      </div>
      <div className={`${card} mt-4 px-6 py-7 sm:px-9`}>
        <SettingsForm profile={profile} />
        <hr className="my-5 border-line" />
        <h2 className="font-semibold">{t("passwordTitle")}</h2>
        <p><Link href="/forgot-password" className={link}>{t("passwordLink")}</Link></p>
        <p className="mt-4 text-sm text-soft">{t("language")}</p>
      </div>
    </PageShell>
  );
}

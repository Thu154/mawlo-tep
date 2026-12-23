import Image from "next/image";
import { useTranslations } from "next-intl";
import { PageShell } from "@/components/page-shell";
import { button } from "@/components/ui";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("site");
  const say = useTranslations("buddy");
  return (
    <PageShell width="form">
      <div className="text-center">
        <Image src="/brand/max.svg" alt="" width={220} height={218} className="mx-auto" />
        <p><strong className="mr-1.5 font-cute font-semibold">Max</strong>{say("lost")}</p>
        <h1 className="mt-5 font-cute text-3xl font-semibold text-balance">{t("notFoundTitle")}</h1>
        <p className="mt-2">{t("notFoundText")}</p>
        <Link href="/" className={`${button} mt-6 w-full`}>{t("backHome")}</Link>
      </div>
    </PageShell>
  );
}

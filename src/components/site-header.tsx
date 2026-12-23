import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "./language-switcher";

export function SiteHeader() {
  const t = useTranslations("site");
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
      <Link href="/" aria-label={t("name")} className="flex items-center gap-2 rounded-xl">
        <Image src="/brand/logo-cats.svg" alt="" width={92} height={56} priority className="h-12 w-auto sm:h-14" />
        <span className="font-cute text-2xl leading-none font-semibold max-[350px]:hidden sm:text-3xl">Mawlo</span>
        <span className="rounded-full bg-teal px-2.5 py-1 font-cute text-xs leading-none font-semibold tracking-widest text-white max-[430px]:hidden">
          TEP
        </span>
      </Link>
      <LanguageSwitcher />
    </header>
  );
}

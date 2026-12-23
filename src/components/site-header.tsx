import Image from "next/image";
import { useTranslations } from "next-intl";
import { logOut } from "@/app/actions/auth";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "./language-switcher";

const item = "flex min-h-11 items-center rounded-full px-4 text-sm font-semibold hover:bg-white/80";

export function SiteHeader({ loggedIn = false }: { loggedIn?: boolean }) {
  const t = useTranslations("site");
  return (
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-3 px-4 py-3 sm:px-8">
      <Link href="/" aria-label={t("name")} className="flex items-center gap-2 rounded-xl">
        <Image src="/brand/logo-cats.svg" alt="" width={92} height={56} priority className="h-12 w-auto sm:h-14" />
        <span className="font-cute text-2xl leading-none font-semibold max-[350px]:hidden sm:text-3xl">Mawlo</span>
        <span className="rounded-full bg-teal px-2.5 py-1 font-cute text-xs leading-none font-semibold tracking-widest text-white max-[430px]:hidden">
          TEP
        </span>
      </Link>
      {loggedIn && (
        <nav aria-label={t("menu")} className="flex justify-center max-lg:order-last max-lg:mt-1 max-lg:w-full lg:ml-auto">
          <Link href="/" className={item}>{t("home")}</Link>
          <Link href="/settings" className={item}>{t("settings")}</Link>
          <form action={logOut}><button type="submit" className={`${item} text-soft`}>{t("logout")}</button></form>
        </nav>
      )}
      <LanguageSwitcher />
    </header>
  );
}

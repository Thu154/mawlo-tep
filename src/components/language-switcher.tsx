"use client";

import { useLocale, useTranslations } from "next-intl";
import { saveLocale } from "@/app/actions/profile";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

// Each language is written in its own script so everyone can find theirs.
const NAMES = { en: "English", th: "ไทย", my: "မြန်မာ" };

export function LanguageSwitcher() {
  const t = useTranslations("site");
  const current = useLocale();
  const pathname = usePathname();
  return (
    <nav aria-label={t("language")} className="flex rounded-full bg-white/80 p-1 text-sm">
      {routing.locales.map((locale) => (
        <Link
          key={locale}
          href={pathname}
          locale={locale}
          lang={locale}
          scroll={false}
          onClick={() => void saveLocale(locale)}
          aria-current={locale === current ? "true" : undefined}
          className="flex h-9 items-center rounded-full px-3 text-soft hover:text-ink aria-[current]:bg-ink aria-[current]:text-white sm:px-4"
        >
          {locale === "en" ? (
            <><span className="sm:hidden" aria-label="English">EN</span><span className="max-sm:hidden">English</span></>
          ) : NAMES[locale]}
        </Link>
      ))}
    </nav>
  );
}

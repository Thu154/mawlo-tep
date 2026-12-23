import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Fredoka, Noto_Sans, Noto_Sans_Myanmar, Noto_Sans_Thai } from "next/font/google";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import "../globals.css";

const fredoka = Fredoka({ subsets: ["latin"], variable: "--font-fredoka" });
const noto = Noto_Sans({ subsets: ["latin"], variable: "--font-noto" });
const thai = Noto_Sans_Thai({ subsets: ["thai"], variable: "--font-thai" });
const myanmar = Noto_Sans_Myanmar({
  subsets: ["myanmar"], weight: ["400", "600", "700"], variable: "--font-myanmar",
});

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "site" });
  return { title: t("name"), description: t("description") };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <html lang={locale} className={[fredoka, noto, thai, myanmar].map((f) => f.variable).join(" ")}>
      <body>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}

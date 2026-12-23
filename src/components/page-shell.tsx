import { useTranslations } from "next-intl";
import { SiteHeader } from "./site-header";

const WIDTH = { form: "max-w-md", normal: "max-w-2xl", wide: "max-w-5xl" };

export function PageShell({ children, width = "normal", loggedIn }: {
  children: React.ReactNode; width?: keyof typeof WIDTH; loggedIn?: boolean;
}) {
  const t = useTranslations("site");
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader loggedIn={loggedIn} />
      <main className={`mx-auto w-full flex-1 px-4 pt-4 pb-10 ${WIDTH[width]}`}>{children}</main>
      <footer className="mx-auto max-w-xl px-6 pb-6 text-center text-xs text-soft">
        <p>{t("disclaimer")}</p>
      </footer>
    </div>
  );
}

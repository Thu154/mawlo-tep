import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { button, buttonLight } from "./ui";

/** The home page for visitors. */
export function Intro() {
  const t = useTranslations("intro");
  return (
    <>
      <section className="grid items-center gap-8 py-4 md:grid-cols-2 md:py-10">
        <div className="max-md:text-center">
          <h1 className="font-cute text-4xl leading-tight font-semibold text-balance sm:text-5xl">{t("title")}</h1>
          <p className="mt-4 text-lg text-soft">{t("text")}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row max-md:justify-center">
            <Link href="/signup" className={button}>{t("start")}</Link>
            <Link href="/login" className={buttonLight}>{t("login")}</Link>
          </div>
        </div>
        <div className="flex justify-center max-md:order-first">
          <Image src="/brand/max.svg" alt="" width={260} height={258} priority className="w-1/2 max-w-[260px]" />
          <Image src="/brand/milo.svg" alt="" width={260} height={258} priority className="w-1/2 max-w-[260px]" />
        </div>
      </section>

      <section className="mt-6">
        <h2 className="text-center font-cute text-2xl font-semibold">{t("howTitle")}</h2>
        <ol className="mt-5 grid gap-4 md:grid-cols-3">
          {([1, 2, 3] as const).map((step) => (
            <li key={step} className="rounded-3xl bg-white/80 p-6">
              <span aria-hidden className="grid size-10 place-items-center rounded-full bg-max font-cute text-xl font-semibold">{step}</span>
              <h3 className="mt-3 font-cute text-xl font-semibold">{t(`step${step}Title`)}</h3>
              <p className="mt-1 text-soft">{t(`step${step}Text`)}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

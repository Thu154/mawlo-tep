import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { daysUntil } from "@/lib/days";
import type { Buddy } from "./speech-bubble";
import { card, link } from "./ui";

/** The home page after login. */
export function StudentHome({ name, buddy, examDate }: { name: string; buddy: Buddy; examDate: string | null }) {
  const t = useTranslations("home");
  const say = useTranslations("buddy");
  const other: Buddy = buddy === "max" ? "milo" : "max";
  const days = examDate ? daysUntil(examDate) : null;
  return (
    <>
      <section className="grid items-center gap-x-6 md:grid-cols-[260px_1fr]">
        <Image src={`/brand/${buddy}.svg`} alt="" width={260} height={258} priority className="mx-auto w-44 max-md:order-last md:w-full" />
        <div>
          <h1 className="font-cute text-3xl font-semibold break-words sm:text-4xl">{t("hello", { name })}</h1>
          <p className="relative mt-3 mb-3 rounded-3xl bg-white px-5 py-4 text-lg shadow-sm">
            <strong className="mr-1.5 font-cute font-semibold">{say(buddy)}</strong>
            {say(`home.${buddy}`)}
            <span aria-hidden className="absolute size-4 rotate-45 rounded-sm bg-white max-md:-bottom-1.5 max-md:left-1/2 md:top-1/2 md:-left-1.5" />
          </p>
        </div>
      </section>

      <section className={`${card} mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-6 py-5`}>
        <p className="font-cute text-xl font-semibold">
          {days === null ? t("examNone") : days < 0 ? t("examPast") : t("countdown", { days, count: String(days) })}
        </p>
        <Link href="/settings" className={link}>{t(days === null ? "setDate" : "changeDate")}</Link>
      </section>

      <section className="mt-8">
        <h2 className="font-cute text-2xl font-semibold">{t("planTitle")}</h2>
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {(["learn", "practice", "progress"] as const).map((part) => (
            <li key={part} className="rounded-3xl bg-white/70 p-6">
              <span className="rounded-full bg-mint px-3 py-1 text-sm">{t("soon")}</span>
              <h3 className="mt-3 font-cute text-xl font-semibold">{t(`${part}Title`)}</h3>
              <p className="mt-1 text-soft">{t(`${part}Text`)}</p>
            </li>
          ))}
        </ul>
        <p className="mt-5 flex items-center justify-center gap-3">
          <Image src={`/brand/${other}-head.svg`} alt="" width={64} height={51} className="shrink-0" />
          <span><strong className="mr-1.5 font-cute font-semibold">{say(other)}</strong>{say(`soon.${other}`)}</span>
        </p>
      </section>
    </>
  );
}

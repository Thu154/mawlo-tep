"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useTransition } from "react";
import { saveBuddy } from "@/app/actions/profile";
import { Link } from "@/i18n/navigation";
import { SpeechBubble, type Buddy } from "./speech-bubble";

const BUDDIES: Buddy[] = ["max", "milo"];

export function BuddyChooser() {
  const t = useTranslations("choose");
  const say = useTranslations("buddy");
  const [met, setMet] = useState<Buddy | null>(null);
  const [chosen, setChosen] = useState<Buddy | null>(null);
  const [failed, setFailed] = useState(false);
  const [saving, startSaving] = useTransition();
  const title = useRef<HTMLHeadingElement>(null);
  const other: Buddy = chosen === "max" ? "milo" : "max";

  const choose = (buddy: Buddy) =>
    startSaving(async () => {
      const saved = await saveBuddy(buddy).catch(() => false);
      setFailed(!saved);
      if (saved) setChosen(buddy);
    });

  // The button that was pressed disappears, so move focus to the new title.
  useEffect(() => {
    if (chosen) title.current?.focus();
  }, [chosen]);

  return (
    <>
      <h1 ref={title} tabIndex={-1} className="text-center font-cute text-3xl font-semibold text-balance outline-none sm:text-4xl">
        {chosen ? t(`${chosen}Done`) : t("title")}
      </h1>

      <div aria-live="polite" className="mt-3 flex min-h-36 items-end lang-my:min-h-48 sm:min-h-24 sm:lang-my:min-h-28">
        {met ? (
          <SpeechBubble speaker={met} wide>{say(`${chosen ? "chosen" : "intro"}.${met}`)}</SpeechBubble>
        ) : (
          <p className="mb-3 w-full text-center text-lg text-soft">{t("hint")}</p>
        )}
      </div>

      <div role="group" aria-label={t("group")} className="grid grid-cols-2 gap-3 sm:gap-6">
        {BUDDIES.map((buddy) => {
          const active = met === buddy;
          return (
            <button
              key={buddy} type="button" disabled={!!chosen || saving} aria-pressed={active} onClick={() => setMet(buddy)}
              className="group relative flex flex-col justify-start rounded-[2rem] border-4 border-transparent bg-white/60 px-2 pt-4 pb-5 enabled:cursor-pointer enabled:hover:bg-white aria-pressed:border-teal aria-pressed:bg-white sm:px-5"
            >
              {chosen === buddy && (
                <svg viewBox="-28 -28 56 54" className="heart absolute top-3 right-4 z-10 size-9 sm:size-12" aria-hidden>
                  <path d="M0 24C-10 14-27 5-27-10C-27-21-19-27-12-27C-6-27-2-24 0-19C2-24 6-27 12-27C19-27 27-21 27-10C27 5 10 14 0 24Z" fill="var(--color-heart)" />
                </svg>
              )}
              <Image
                src={`/brand/${buddy}.svg`} alt="" width={260} height={258} priority
                className={`cat mx-auto w-full max-w-[260px] origin-bottom ${active ? "scale-105" : met ? "scale-90" : "group-hover:scale-105"}`}
              />
              <span className="mt-2 block font-cute text-2xl leading-tight font-semibold">{say(buddy)}</span>
              <span className="block text-sm text-soft">{t(`${buddy}Age`)}</span>
              <span className="mt-2 flex flex-wrap justify-center gap-1.5 text-sm">
                {t(`${buddy}Traits`).split(" · ").map((trait) => (
                  <span key={trait} className="rounded-full bg-mint px-2.5 py-0.5 whitespace-nowrap">{trait}</span>
                ))}
              </span>
            </button>
          );
        })}
      </div>

      {chosen ? (
        <div className="mt-5 text-center">
          <p><strong className="mr-1.5 font-cute font-semibold">{say(other)}</strong>{say(`other.${other}`)}</p>
          <Link href="/" className="mx-auto mt-4 grid min-h-13 w-full max-w-sm place-items-center rounded-2xl bg-teal px-4 py-2 font-cute text-lg font-semibold text-white hover:bg-teal-dark">
            {t("goHome")}
          </Link>
          <button type="button" onClick={() => setChosen(null)} className="mt-3 min-h-11 px-4 font-semibold text-teal underline underline-offset-4 hover:text-teal-dark">
            {t("change")}
          </button>
        </div>
      ) : (
        <div className="mx-auto mt-5 max-w-sm text-center">
          <button
            type="button" disabled={!met || saving} onClick={() => met && choose(met)}
            className="min-h-13 w-full rounded-2xl bg-teal px-4 py-2 font-cute text-lg font-semibold text-white enabled:hover:bg-teal-dark disabled:bg-line disabled:text-soft"
          >
            {met ? t(`${met}Pick`) : t("pickFirst")}
          </button>
          {failed && <p role="alert" className="mt-3 text-sm text-alert">{t("failed")}</p>}
          <p className="mt-3 text-sm text-soft">{t("changeLater")}</p>
        </div>
      )}
    </>
  );
}

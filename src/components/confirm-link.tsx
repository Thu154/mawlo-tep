"use client";

import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { confirmLink } from "@/app/actions/auth";
import { Link } from "@/i18n/navigation";
import { PeekingCats } from "./peeking-cats";
import { button, card, link } from "./ui";

/** Asks for one press, because some email apps open links to scan them and would use the link up. */
export function ConfirmLink({ tokenHash, type }: { tokenHash: string; type: string }) {
  const t = useTranslations("auth.confirm");
  const [failed, setFailed] = useState(!tokenHash);
  const [pending, start] = useTransition();
  return (
    <>
      <PeekingCats mood={failed ? "error" : "idle"} />
      <div className={`${card} px-6 pt-9 pb-7 text-center sm:px-9`}>
        <h1 className="font-cute text-3xl font-semibold text-balance">{t(failed ? "failedTitle" : "title")}</h1>
        <p role="status" className="mt-3">{t(failed ? "failedText" : "text")}</p>
        {failed ? (
          <>
            <Link href="/login" className={`${button} mt-6 w-full`}>{t("login")}</Link>
            <p className="mt-5"><Link href="/forgot-password" className={link}>{t("newLink")}</Link></p>
          </>
        ) : (
          <button
            type="button" disabled={pending} className={`${button} mt-6 w-full`}
            onClick={() => start(async () => { if ((await confirmLink(tokenHash, type))?.failed) setFailed(true); })}
          >
            {t("button")}
          </button>
        )}
      </div>
    </>
  );
}

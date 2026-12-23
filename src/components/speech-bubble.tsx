import { useTranslations } from "next-intl";

export type Buddy = "max" | "milo";

/** A bubble above the two cats. Max is always on the left and Milo on the right. */
export function SpeechBubble({ speaker, children, wide = false }: {
  speaker: Buddy; children: React.ReactNode; wide?: boolean;
}) {
  const t = useTranslations("buddy");
  const milo = speaker === "milo";
  return (
    <p
      className={`relative mb-3 rounded-3xl bg-white px-5 py-3 text-[15px] shadow-sm ${wide ? "w-full" : "max-w-[85%]"} ${milo ? "ml-auto" : "mr-auto"}`}
    >
      <strong className="mr-1.5 font-cute font-semibold">{t(speaker)}</strong>
      {children}
      <span
        aria-hidden
        className={`absolute -bottom-1.5 size-4 rotate-45 rounded-sm bg-white ${wide ? (milo ? "right-[24%]" : "left-[24%]") : milo ? "right-20" : "left-20"}`}
      />
    </p>
  );
}

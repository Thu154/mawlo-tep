import Image from "next/image";
import { useTranslations } from "next-intl";

export type CatMood = "idle" | "email" | "password" | "peek" | "error";

const SPEAKER = { idle: "milo", email: "max", password: "milo", peek: "milo", error: "max" } as const;

function Paw({ side, up, cat }: { side: "left" | "right"; up: boolean; cat: "max" | "milo" }) {
  const marked = cat === "milo" && side === "left";
  return (
    <span
      className="paw absolute bottom-[-14px] h-[38px] w-[36px]"
      style={{
        [side]: "calc(31% - 18px)",
        transform: up ? "translateY(-41px) scale(1.42)" : undefined,
      }}
    >
      <svg viewBox="0 0 36 38" className="size-full" aria-hidden>
        <rect x="1.5" y="1.5" width="33" height="35" rx="16.5"
          fill={cat === "max" ? "#f9bd78" : "#fffdf9"} stroke={cat === "max" ? "#cc7429" : "#cdbfb6"} strokeWidth="2.5" />
        {marked && <path d="M3 20Q10 13 17 17Q19 27 16 35Q4 33 3 20Z" fill="#38323a" />}
        <path d="M13 26v7M23 26v7" stroke={cat === "max" ? "#cc7429" : "#cdbfb6"} strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </span>
  );
}

/** Max and Milo hold the top edge of a card. They hide their eyes while a password is typed. */
export function PeekingCats({ mood }: { mood: CatMood }) {
  const t = useTranslations("buddy");
  const speaker = SPEAKER[mood];
  const hiding = mood === "password" || mood === "peek";
  const cats = ["max", "milo"] as const;
  return (
    <div>
      <div className="flex min-h-20 items-end">
        <p
          aria-live="polite"
          className={`relative mb-3 max-w-[85%] rounded-3xl bg-white px-5 py-3 text-[15px] shadow-sm ${speaker === "milo" ? "ml-auto" : "mr-auto"}`}
        >
          <strong className="mr-1.5 font-cute font-semibold">{t(speaker)}</strong>
          {t(`login.${mood}`)}
          <span aria-hidden className={`absolute -bottom-1.5 size-4 rotate-45 rounded-sm bg-white ${speaker === "milo" ? "right-20" : "left-20"}`} />
        </p>
      </div>
      <div className="relative z-10 flex justify-center gap-1">
        {cats.map((cat) => (
          <div key={cat} className="cat relative w-[176px]" style={{ transform: speaker === cat ? "translateY(-5px)" : undefined }}>
            <Image src={`/brand/${cat}-head.svg`} alt="" width={176} height={139} priority className="-mb-2 w-full" />
            <Paw cat={cat} side="left" up={hiding} />
            {/* Milo cannot resist looking when the password is shown. Max stays polite. */}
            <Paw cat={cat} side="right" up={hiding && !(mood === "peek" && cat === "milo")} />
          </div>
        ))}
      </div>
    </div>
  );
}

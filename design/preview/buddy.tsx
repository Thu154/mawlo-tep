import { useEffect } from "react";
import { useSaved } from "./fake/progress";

export type Buddy = "max" | "milo";
export type Slot = "hat" | "bed" | "toy";
const LINE = `stroke="#3b2a2a" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"`;

/** Things to buy. The drawings use the same 640 x 636 space as the cats. */
export const ITEMS: { id: string; slot: Slot; price: number; name: Record<"en" | "th" | "my", string>; art: string }[] = [
  { id: "bow", slot: "hat", price: 20, name: { en: "Pink bow", th: "โบว์สีชมพู", my: "ပန်းရောင် ဖဲပြား" },
    art: `<g fill="#ff7f8e" ${LINE}><path d="M320 100L236 58Q222 100 236 142Z"/><path d="M320 100L404 58Q418 100 404 142Z"/><circle cx="320" cy="100" r="22"/></g>` },
  { id: "party", slot: "hat", price: 40, name: { en: "Party hat", th: "หมวกปาร์ตี้", my: "ပါတီဦးထုပ်" },
    art: `<path d="M320 -40L250 116Q320 140 390 116Z" fill="#7cc4d8" ${LINE}/><path d="M291 26L364 58M271 72L384 104" stroke="#fff" stroke-width="13"/><circle cx="320" cy="-42" r="21" fill="#ffd166" ${LINE}/>` },
  { id: "straw", slot: "hat", price: 60, name: { en: "Straw hat", th: "หมวกฟาง", my: "ကောက်ရိုးဦးထုပ်" },
    art: `<ellipse cx="320" cy="116" rx="180" ry="34" fill="#f1cf86" ${LINE}/><path d="M222 106Q226 -8 320 -8Q414 -8 418 106Q320 138 222 106Z" fill="#f7dda0" ${LINE}/><path d="M221 78Q320 110 419 78L418 106Q320 138 222 106Z" fill="#ff7f8e" ${LINE}/>` },
  { id: "cushion", slot: "bed", price: 50, name: { en: "Soft cushion", th: "เบาะนุ่ม", my: "ကူရှင်အိစက်စက်" },
    art: `<rect x="80" y="560" width="480" height="84" rx="42" fill="#f4a9b3" ${LINE}/><path d="M130 602H510" stroke="#fff" stroke-width="7" stroke-dasharray="16 18"/>` },
  { id: "basket", slot: "bed", price: 80, name: { en: "Cosy basket", th: "ตะกร้าอุ่น ๆ", my: "ခြင်းတောင်းလေး" },
    art: `<path d="M62 548H578L540 650H100Z" fill="#d9a066" ${LINE}/><path d="M80 582H560M92 616H548M180 552L196 646M320 552V646M460 552L444 646" stroke="#a8703c" stroke-width="7"/><rect x="50" y="532" width="540" height="30" rx="15" fill="#e8b57c" ${LINE}/>` },
  { id: "yarn", slot: "toy", price: 30, name: { en: "Ball of yarn", th: "ก้อนไหมพรม", my: "သိုးမွှေးလုံး" },
    art: `<g transform="translate(88 590)"><path d="M40 34Q70 60 104 44" fill="none" ${LINE}/><circle r="52" fill="#9ad0b4" ${LINE}/><path d="M-44 -18Q0 -46 40 -26M-50 8Q0 -20 50 4M-38 32Q0 6 42 30" fill="none" stroke="#237566" stroke-width="6"/></g>` },
  { id: "fish", slot: "toy", price: 40, name: { en: "Toy fish", th: "ปลาของเล่น", my: "ငါးရုပ်ကလေး" },
    art: `<g transform="translate(94 596)" fill="#f7b267" ${LINE}><path d="M34 0L82 -36Q70 0 82 36Z"/><path d="M-62 0C-48 -50 26 -50 46 0C26 50 -48 50 -62 0Z"/><circle cx="-30" cy="-8" r="7" fill="#3b2a2a" stroke="none"/><path d="M-4 -26Q12 0 -4 26" fill="none"/></g>` },
];

/** The buddy with the things it is wearing. */
export function BuddyPic({ buddy, wearing, className }: { buddy: Buddy; wearing?: Record<string, string>; className?: string }) {
  const [progress] = useSaved("mawlo-progress");
  const on = wearing ?? progress.wearing;
  const art = (slot: Slot) => <g dangerouslySetInnerHTML={{ __html: ITEMS.find((item) => item.id === on[slot])?.art ?? "" }} />;
  return (
    <svg aria-hidden viewBox="0 -70 640 726" className={className}>
      <image href={`./brand/${buddy}.svg`} width="640" height="636" />
      {art("bed")}{art("hat")}{art("toy")}
    </svg>
  );
}

const PIECES = Array.from({ length: 36 }, (_, i) => ({ left: (i * 37) % 100, delay: ((i * 13) % 12) / 10, color: ["#ff7f8e", "#ffd166", "#7cc4d8", "#9ad0b4"][i % 4] }));
const YAY = {
  en: { title: "A new crown!", text: (p: string) => `Your ${p} cat is now Purr-fect.`, close: "Hooray!" },
  th: { title: "ได้มงกุฎใหม่!", text: (p: string) => `แมว ${p} ของคุณถึงระดับเพอร์เฟกต์แล้ว`, close: "เย้!" },
  my: { title: "သရဖူအသစ် ရပြီ!", text: (p: string) => `သင့်ရဲ့ ${p} ကြောင်လေး ပြီးပြည့်စုံအဆင့် ရောက်ပါပြီ။`, close: "ဟေး!" },
};
/** A small party when a cat gets its crown. The confetti stays still for people who turn motion off. */
export function Celebration({ buddy, pattern, locale, close }: { buddy: Buddy; pattern: string; locale: "en" | "th" | "my"; close: () => void }) {
  const words = YAY[locale];
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [close]);
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="yay" className="fixed inset-0 z-10 grid place-items-center overflow-hidden bg-ink/60 p-4">
      <style>{"@keyframes fall{from{transform:translateY(-10vh)}to{transform:translateY(110vh) rotate(540deg)}}@media(prefers-reduced-motion:no-preference){.bit{animation:fall 2.8s linear both}}"}</style>
      {PIECES.map((p, i) => <span key={i} aria-hidden className="bit absolute top-0 h-4 w-2.5 rounded-sm" style={{ left: `${p.left}%`, background: p.color, animationDelay: `${p.delay}s` }} />)}
      <div className="relative w-full max-w-sm rounded-3xl bg-white p-6 text-center">
        <svg aria-hidden viewBox="0 -70 640 726" className="mx-auto w-48">
          <image href={`./brand/${buddy}.svg`} width="640" height="636" />
          <path d="M226 106L206 -20L270 32L320 -48L370 32L434 -20L414 106Q320 82 226 106Z" fill="#ffd166" stroke="#3b2a2a" strokeWidth="8" strokeLinejoin="round" />
          <circle cx="320" cy="54" r="15" fill="#ff7f8e" />
        </svg>
        <h2 id="yay" className="mt-2 font-cute text-3xl font-semibold">{words.title}</h2>
        <p className="mt-1 text-lg">{words.text(pattern)}</p>
        <button type="button" autoFocus onClick={close} className="mt-4 min-h-12 w-full rounded-2xl bg-teal px-6 font-cute text-lg font-semibold text-white">{words.close}</button>
      </div>
    </div>
  );
}

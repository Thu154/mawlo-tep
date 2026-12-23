import { useState } from "react";
import { fishEarned } from "@/lib/progress";
import { button, buttonLight } from "../../src/components/ui";
import { BuddyPic, ITEMS } from "./buddy";
import { useSaved } from "./fake/progress";
import { useStore } from "./fake/store";

/** So the shop can be tried before any test is marked. */
export const GIFT = 60;
const WORDS = {
  en: { title: "Fish shop", have: (n: number) => `${n} fish to spend`, gift: `Includes ${GIFT} fish as a welcome gift. Answer questions to earn more: 1 for each answer, and 1 more if it is right.`, try: "Try it on", trying: (n: string) => `Trying on: ${n}`, slots: { outfit: "Outfits", hat: "Hats", bed: "Beds", toy: "Toys" }, buy: (n: number) => `Buy: ${n} fish`, need: (n: number) => `Needs ${n} more fish`, use: "Use", off: "Take off", bought: (n: string) => `${n} is yours!`, keep: "Shopping never lowers the total on your dashboard." },
  th: { title: "ร้านปลา", have: (n: number) => `มีปลาให้ใช้ ${n} ตัว`, gift: `รวมปลาต้อนรับ ${GIFT} ตัว ตอบคำถามเพื่อรับเพิ่ม: ข้อละ 1 ตัว ถ้าถูกได้เพิ่มอีก 1 ตัว`, try: "ลองใส่", trying: (n: string) => `กำลังลอง: ${n}`, slots: { outfit: "ชุด", hat: "หมวก", bed: "ที่นอน", toy: "ของเล่น" }, buy: (n: number) => `ซื้อ: ${n} ตัว`, need: (n: number) => `ขาดอีก ${n} ตัว`, use: "ใช้", off: "ถอดออก", bought: (n: string) => `${n} เป็นของคุณแล้ว!`, keep: "การซื้อของไม่ทำให้ยอดรวมในหน้าความก้าวหน้าลดลง" },
  my: { title: "ငါးဆိုင်လေး", have: (n: number) => `သုံးလို့ရတဲ့ ငါး ${n} ကောင်`, gift: `ကြိုဆိုလက်ဆောင် ငါး ${GIFT} ကောင် ပါပါတယ်။ မေးခွန်းဖြေရင် ထပ်ရမယ်: တစ်ခုဖြေရင် 1 ကောင်၊ မှန်ရင် နောက်ထပ် 1 ကောင်။`, try: "စမ်းဝတ်မယ်", trying: (n: string) => `စမ်းဝတ်နေတာ: ${n}`, slots: { outfit: "ဝတ်စုံများ", hat: "ဦးထုပ်များ", bed: "အိပ်ရာများ", toy: "ကစားစရာများ" }, buy: (n: number) => `ဝယ်မယ်: ${n} ကောင်`, need: (n: number) => `ငါး ${n} ကောင် လိုသေးတယ်`, use: "သုံးမယ်", off: "ဖြုတ်မယ်", bought: (n: string) => `${n} ရပြီ!`, keep: "ဝယ်လိုက်လို့ တိုးတက်မှုစာမျက်နှာက ငါးစုစုပေါင်း မလျော့ပါဘူး။" },
};

export function Shop() {
  const { locale, profile } = useStore();
  const [progress, setProgress] = useSaved("mawlo-progress");
  const [news, setNews] = useState("");
  const [trying, setTrying] = useState<Record<string, string>>({});
  const words = WORDS[locale], buddy = profile?.study_buddy ?? "milo";
  const spent = ITEMS.filter((item) => progress.bought.includes(item.id)).reduce((sum, item) => sum + item.price, 0);
  const fish = GIFT + fishEarned(progress.marks) - spent;
  const wear = (slot: string, id?: string) => {
    const wearing = { ...progress.wearing };
    if (id) wearing[slot] = id; else delete wearing[slot];
    return wearing;
  };
  return (
    <>
      <h1 className="font-cute text-3xl font-semibold">{words.title}</h1>
      <section className="mt-3 grid items-center gap-4 rounded-3xl bg-white p-6 sm:grid-cols-[14rem_1fr]">
        <BuddyPic buddy={buddy} wearing={{ ...progress.wearing, ...trying }} className="mx-auto w-52" />
        <div>
          <p className="font-cute text-2xl font-semibold">{words.have(fish)}</p>
          <p className="mt-2 text-soft">{words.gift}</p>
          <p className="mt-2 text-soft">{words.keep}</p>
          <p role="status" className="mt-2 font-semibold text-teal-dark">{news}</p>
        </div>
      </section>
      {(["outfit", "hat", "bed", "toy"] as const).map((slot) => (
        <section key={slot} className="mt-6">
          <h2 className="font-cute text-2xl font-semibold">{words.slots[slot]}</h2>
          <ul className="mt-2 grid gap-3 sm:grid-cols-3">
            {ITEMS.filter((item) => item.slot === slot).map((item) => {
              const mine = progress.bought.includes(item.id), on = progress.wearing[slot] === item.id;
              const name = item.name[locale];
              return (
                <li key={item.id} className="rounded-3xl bg-white p-4 text-center">
                  <BuddyPic buddy={buddy} wearing={{ [slot]: item.id }} className="mx-auto w-full max-w-44" />
                  <h3 className="font-cute text-lg font-semibold">{name}</h3>
                  {!mine && <button type="button" aria-label={`${words.try}: ${name}`} aria-pressed={trying[slot] === item.id} className="min-h-11 rounded-xl px-3 font-semibold text-teal underline underline-offset-4 aria-pressed:bg-mint" onClick={() => {
                    const next = { ...trying };
                    if (next[slot] === item.id) delete next[slot]; else next[slot] = item.id;
                    setTrying(next);
                    setNews(Object.keys(next).length ? words.trying(ITEMS.filter((i) => next[i.slot] === i.id).map((i) => i.name[locale]).join(", ")) : "");
                    scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
                  }}>{words.try}</button>}
                  {mine
                    ? <button type="button" aria-label={`${on ? words.off : words.use}: ${name}`} className={`${buttonLight} mt-2 w-full`} onClick={() => setProgress({ ...progress, wearing: wear(slot, on ? undefined : item.id) })}>{on ? words.off : words.use}</button>
                    : fish < item.price
                      ? <p className="mt-2 flex min-h-12 items-center justify-center text-soft">{words.need(item.price - fish)}</p>
                      : <button type="button" className={`${button} mt-2 w-full px-3!`} onClick={() => { setProgress({ ...progress, bought: [...progress.bought, item.id], wearing: wear(slot, item.id) }); setNews(words.bought(name)); setTrying(({ [slot]: _, ...rest }) => rest); }}>{words.buy(item.price)}</button>}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}

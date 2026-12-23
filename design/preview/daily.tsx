import idioms from "../../content/idioms.json";
import lessons from "../../content/lessons.json";
import words from "../../content/words.json";
import { bangkokToday } from "./fake/progress";
import { go, set, useStore } from "./fake/store";
import { Speak } from "./speech";

const LABELS = {
  en: { title: "Today's three", text: "New ones every day.", word: "Word", idiom: "Idiom", grammar: "Grammar", lesson: "Open the lesson" },
  th: { title: "สามอย่างวันนี้", text: "เปลี่ยนใหม่ทุกวัน", word: "คำศัพท์", idiom: "สำนวน", grammar: "ไวยากรณ์", lesson: "เปิดบทเรียน" },
  my: { title: "ဒီနေ့အတွက် သုံးခု", text: "နေ့တိုင်း အသစ်ပါ။", word: "စကားလုံး", idiom: "အီဒီယမ်", grammar: "သဒ္ဒါ", lesson: "သင်ခန်းစာကို ဖွင့်မယ်" },
};
/** The same item for everyone on one day. The list starts again after its last item. */
export const pick = <T,>(list: T[], today: string) => list[(Date.parse(today) / 86_400_000) % list.length];

export function Daily() {
  const { locale } = useStore();
  const t = LABELS[locale], today = bangkokToday();
  const lesson = pick(lessons, today);
  const box = "flex flex-col rounded-3xl bg-white p-5";
  const label = "w-max rounded-full bg-mint px-3 text-sm font-semibold";
  return (
    <section className="mt-6 text-left">
      <h2 className="font-cute text-2xl font-semibold">{t.title}</h2>
      <p className="text-soft">{t.text}</p>
      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
        {([[t.word, pick(words, today)], [t.idiom, pick(idioms, today)]] as const).map(([name, item]) => (
          <div key={name} className={box}>
            <p className={label}>{name}</p>
            <h3 lang="en" className="mt-2 font-cute text-xl font-semibold">{item.word}</h3>
            <p lang="en">{item.meaning}</p>
            {locale !== "my" && <p lang="th" className="font-semibold">{item.th}</p>}
            {locale !== "th" && <p lang="my" className="font-semibold">{item.my}</p>}
            <p lang="en" className="mt-2 mb-3 text-soft">{item.example}</p>
            <div className="mt-auto"><Speak text={`${item.word}. ${item.example}`} /></div>
          </div>
        ))}
        <div className={box}>
          <p className={label}>{t.grammar}</p>
          <h3 className="mt-2 font-cute text-xl font-semibold">{lesson.title[locale]}</h3>
          <p>{lesson.tip[locale]}</p>
          <p lang="en" className="mt-2 mb-3 text-soft">{lesson.rules[0].right}</p>
          <button type="button" onClick={() => { set({ target: lesson.pattern }); go("/learn"); }} className="mt-auto min-h-11 self-start font-semibold text-teal underline underline-offset-4">{t.lesson}</button>
        </div>
      </div>
    </section>
  );
}

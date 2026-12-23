import { useState } from "react";
import { addDays } from "@/lib/plan";
import { mondayOf, weekRecap } from "@/lib/progress";
import idioms from "../../content/idioms.json";
import lessons from "../../content/lessons.json";
import words from "../../content/words.json";
import { button, card } from "../../src/components/ui";
import { BuddyPic } from "./buddy";
import { pick } from "./daily";
import { bangkokToday, useSaved } from "./fake/progress";
import { useStore } from "./fake/store";
import { openAt } from "./plan";

const LABELS = {
  en: {
    title: "Weekly recap", before: "Week before", after: "Week after", real: "These are your real results, saved on this device.",
    answers: "questions answered", correct: "correct", days: "days studied", lessons: "lessons finished", known: "words and idioms learnt", fish: "fish earned",
    up: (n: number) => `${n} points higher than the week before`, down: (n: number) => `${n} points lower than the week before`, same: "Same as the week before",
    each: "Answers each day", best: "Strongest", weak: "Work on this next", more: "Answer at least 3 questions in one grammar pattern this week to see your strongest and weakest.", practise: "Practise", review: "Words and idioms of this week", hint: "Tap one to see its meaning.",
    say: { none: { max: "A quiet week. That's fine. We can start with one question.", milo: "No fish this week yet! Shall we catch one?" }, some: { max: "You kept going this week. I noticed.", milo: "Look at everything you did! I'm so proud! Zoom zoom!" } },
  },
  th: {
    title: "สรุปประจำสัปดาห์", before: "สัปดาห์ก่อน", after: "สัปดาห์ถัดไป", real: "นี่คือผลจริงของคุณ บันทึกไว้ในเครื่องนี้",
    answers: "ข้อที่ตอบ", correct: "ถูก", days: "วันที่เรียน", lessons: "บทที่เรียนจบ", known: "คำและสำนวนที่จำได้", fish: "ปลาที่ได้",
    up: (n: number) => `สูงกว่าสัปดาห์ก่อน ${n} จุด`, down: (n: number) => `ต่ำกว่าสัปดาห์ก่อน ${n} จุด`, same: "เท่ากับสัปดาห์ก่อน",
    each: "จำนวนข้อในแต่ละวัน", best: "เก่งที่สุด", weak: "ควรฝึกต่อ", more: "ตอบอย่างน้อย 3 ข้อในไวยากรณ์เรื่องเดียวกันในสัปดาห์นี้ เพื่อดูเรื่องที่เก่งและอ่อนที่สุด", practise: "ฝึก", review: "คำและสำนวนของสัปดาห์นี้", hint: "แตะเพื่อดูความหมาย",
    say: { none: { max: "สัปดาห์นี้เงียบ ๆ ไม่เป็นไร เริ่มจากข้อเดียวก็ได้", milo: "สัปดาห์นี้ยังไม่มีปลาเลย! ไปจับสักตัวไหม?" }, some: { max: "สัปดาห์นี้คุณทำต่อเนื่อง ฉันเห็นนะ", milo: "ดูสิ่งที่คุณทำสิ! ภูมิใจมากเลย! วิ่งวนฉลอง!" } },
  },
  my: {
    title: "အပတ်စဉ် ပြန်ကြည့်ချက်", before: "အရင်အပတ်", after: "နောက်အပတ်", real: "ဒါတွေက သင့်ရဲ့ ရလဒ်အစစ်တွေပါ။ ဒီစက်ထဲမှာ သိမ်းထားပါတယ်။",
    answers: "ဖြေပြီးတဲ့ မေးခွန်း", correct: "မှန်", days: "လေ့လာခဲ့တဲ့ ရက်", lessons: "ပြီးခဲ့တဲ့ သင်ခန်းစာ", known: "သိသွားတဲ့ စကားလုံးနဲ့ အီဒီယမ်", fish: "ရခဲ့တဲ့ ငါး",
    up: (n: number) => `အရင်အပတ်ကထက် ${n} မှတ် ပိုမြင့်`, down: (n: number) => `အရင်အပတ်ကထက် ${n} မှတ် နိမ့်`, same: "အရင်အပတ်နဲ့ အတူတူ",
    each: "နေ့စဉ် အဖြေများ", best: "အကောင်းဆုံး", weak: "နောက်ထပ် လေ့ကျင့်သင့်တာ", more: "အကောင်းဆုံးနဲ့ အားအနည်းဆုံးကို မြင်ဖို့ ဒီအပတ်မှာ သဒ္ဒါတစ်မျိုးကို မေးခွန်း 3 ခု အနည်းဆုံး ဖြေပါ။", practise: "လေ့ကျင့်မယ်", review: "ဒီအပတ်ရဲ့ စကားလုံးနဲ့ အီဒီယမ်များ", hint: "တစ်ခုကို နှိပ်ပြီး အဓိပ္ပာယ် ကြည့်ပါ။",
    say: { none: { max: "ဒီအပတ် တိတ်ဆိတ်တယ်။ ရပါတယ်။ မေးခွန်းတစ်ခုကနေ စလို့ရတယ်။", milo: "ဒီအပတ် ငါးတစ်ကောင်မှ မရသေးဘူး! တစ်ကောင်လောက် ဖမ်းကြမလား?" }, some: { max: "ဒီအပတ် ဆက်တိုက်ကြိုးစားခဲ့တာ တွေ့တယ်။", milo: "လုပ်ခဲ့သမျှတွေ ကြည့်ပါဦး! အရမ်းဂုဏ်ယူတယ်! ပြေးလွှားပြီး ပျော်မယ်!" } },
  },
};
const PATTERNS = lessons.map((l) => l.pattern);
const readTicks = (): Record<string, string> => {
  try { return JSON.parse(localStorage.getItem("mawlo-plan") ?? "{}") ?? {}; } catch { return {}; }
};

export function Recap() {
  const { locale, profile } = useStore();
  const t = LABELS[locale], today = bangkokToday(), thisMonday = mondayOf(today);
  const [monday, setMonday] = useState(thisMonday);
  const [progress] = useSaved("mawlo-progress");
  const [wordDays] = useSaved("mawlo-word-days");
  const [ticks] = useState(readTicks);
  const week = weekRecap(progress.marks, monday, PATTERNS);
  const old = weekRecap(progress.marks, addDays(monday, -7), PATTERNS);
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const inWeek = (dates: string[]) => dates.filter((date) => days.includes(date));
  const learnt = Object.keys(ticks).filter((id) => id.startsWith("lesson:") && days.includes(ticks[id])).length;
  const known = inWeek(Object.values(wordDays)).length;
  const active = new Set(inWeek([...progress.marks.map((mark) => mark.date), ...Object.values(ticks), ...Object.values(wordDays)])).size;
  const change = week.percent === null || old.percent === null ? null : week.percent - old.percent;
  const format = (options: Intl.DateTimeFormatOptions) => {
    const f = new Intl.DateTimeFormat({ en: "en-GB", th: "th-TH-u-nu-latn", my: "my-u-nu-latn" }[locale], { ...options, timeZone: "UTC" });
    return (date: string) => f.format(new Date(date));
  };
  const day = format({ day: "numeric", month: "short" }), weekday = format({ weekday: "short" });
  const most = Math.max(...week.perDay, 1);
  const buddy = profile?.study_buddy ?? "milo";
  const name = (pattern: string) => lessons.find((l) => l.pattern === pattern)!.title[locale];
  const move = "min-h-11 px-1 font-semibold text-teal underline underline-offset-4 disabled:invisible";
  const items = days.filter((date) => date <= today).flatMap((date) => [pick(words, date), pick(idioms, date)]);
  return (
    <>
      <h1 className="font-cute text-3xl font-semibold">{t.title}</h1>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3">
        <button type="button" className={move} onClick={() => setMonday(addDays(monday, -7))}>← {t.before}</button>
        <p role="status" className="font-cute text-xl max-sm:order-first max-sm:w-full">{day(monday)} – {day(days[6])}</p>
        <button type="button" className={move} disabled={monday === thisMonday} onClick={() => setMonday(addDays(monday, 7))}>{t.after} →</button>
      </div>
      <section className={`${card} mt-3 grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-4 p-5`}>
        <BuddyPic buddy={buddy} className="w-full" />
        <p className="rounded-2xl bg-cream px-4 py-3">{t.say[active ? "some" : "none"][buddy]}</p>
      </section>
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {([[week.answers, t.answers], [week.percent === null ? "–" : `${week.percent}%`, t.correct], [`${active}/7`, t.days], [learnt, t.lessons], [known, t.known], [week.fish, t.fish]] as const).map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse justify-end rounded-3xl bg-white p-4">
            <dt className="text-soft">{label}{label === t.correct && change !== null && <span className="block text-sm font-semibold text-ink">{change > 0 ? t.up(change) : change < 0 ? t.down(-change) : t.same}</span>}</dt>
            <dd className="font-cute text-3xl font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <section className="mt-4 rounded-3xl bg-white p-6">
        <h2 className="font-cute text-2xl font-semibold">{t.each}</h2>
        <ul className="mt-3 grid grid-cols-7 gap-1.5 border-line text-center">
          {week.perDay.map((n, i) => (
            <li key={days[i]} className="flex min-w-0 flex-col items-center">
              <span className="flex h-32 w-full flex-col items-center justify-end border-b-2 border-line">
                <span className="font-semibold">{n}</span>
                <span aria-hidden className="w-full max-w-12 rounded-t bg-[#00856c]" style={{ height: `${(n / most) * 75}%` }} />
              </span>
              <span className="order-first sr-only">{day(days[i])}</span>
              <span className="mt-1 text-xs text-soft">{weekday(days[i])}</span>
            </li>
          ))}
        </ul>
      </section>
      {week.best || week.weakest ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {week.best && <section className="rounded-3xl bg-white p-6"><h2 className="text-soft">{t.best}</h2><p className="font-cute text-xl font-semibold">{name(week.best.pattern)}: {week.best.percent}%</p></section>}
          {week.weakest && (
            <section className="rounded-3xl bg-white p-6">
              <h2 className="text-soft">{t.weak}</h2>
              <p className="font-cute text-xl font-semibold">{name(week.weakest.pattern)}: {week.weakest.percent}%</p>
              <button type="button" className={`${button} mt-3`} onClick={() => openAt("/practise", week.weakest!.pattern)}>{t.practise}</button>
            </section>
          )}
        </div>
      ) : <p className="mt-4 rounded-3xl bg-white p-5 text-soft">{t.more}</p>}
      <section className="mt-6">
        <h2 className="font-cute text-2xl font-semibold">{t.review}</h2>
        <p className="text-soft">{t.hint}</p>
        <div className="mt-3 grid items-start gap-2 sm:grid-cols-2">
          {items.map((item) => (
            <details key={item.word} className="rounded-2xl bg-white px-4 py-2">
              <summary lang="en" className="min-h-9 cursor-pointer py-1 font-semibold">{item.word}</summary>
              <p lang="en">{item.meaning}</p>
              {locale !== "my" && <p lang="th" className="font-semibold">{item.th}</p>}
              {locale !== "th" && <p lang="my" className="font-semibold">{item.my}</p>}
            </details>
          ))}
        </div>
      </section>
      <p className="mt-5 text-sm text-soft">{t.real}</p>
    </>
  );
}

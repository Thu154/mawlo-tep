import { useState } from "react";
import sets from "virtual:practice";
import { makePlan, MINUTES, type Task } from "@/lib/plan";
import { daysUntil } from "@/lib/days";
import lessons from "../../content/lessons.json";
import { card } from "../../src/components/ui";
import { dueMistakes } from "@/lib/progress";
import { bangkokToday, useSaved } from "./fake/progress";
import { Daily } from "./daily";
import { go, set as setStore, useStore, type Locale } from "./fake/store";

const PATTERNS = lessons.map((l) => l.pattern);
const KEY = "mawlo-plan";

const WORDS = {
  en: {
    title: "Your plan", recap: "See my weekly recap", left: (n: number) => (n === 1 ? "Your exam is tomorrow" : `${n} days until your exam`), today: "Today", coming: "Next days", example: "Using 9 January as an example. Set your own exam date in Settings.",
    say: { max: "One small step today. I'll sit with you.", milo: "Today's list! Let's tick everything! Tick tick tick!" }, done: { max: "All done. Good work. Now rest with me.", milo: "ALL DONE! You're amazing! Playtime!" },
    lesson: "Lesson", open: "Read", practise: "Practise", start: "Start", about: (n: number) => `about ${n} min`, mistakes: "Look at your mistakes again", tips: "Read “Often tested points” and the Quick checks", rest: "Prepare your ID and sleep early", exam: "Exam day! Good luck. Max and Milo believe in you.", past: "Your exam date has passed. Set a new one in Settings.",
    saved: "Your ticks are saved only on this device.", move: "If you miss a lesson, the plan moves it to the next days.", finished: (n: number) => `${n} of 18 lessons done`,
  },
  th: {
    title: "แผนของคุณ", recap: "ดูสรุปประจำสัปดาห์", left: (n: number) => (n === 1 ? "พรุ่งนี้สอบแล้ว" : `อีก ${n} วันจะถึงวันสอบ`), today: "วันนี้", coming: "วันถัดไป", example: "ใช้วันที่ 9 มกราคมเป็นตัวอย่าง ตั้งวันสอบของคุณได้ในการตั้งค่า",
    say: { max: "วันนี้ก้าวเล็ก ๆ ก็พอ เดี๋ยวฉันนั่งเป็นเพื่อน", milo: "รายการวันนี้! มาติ๊กให้ครบกัน! ติ๊ก ติ๊ก ติ๊ก!" }, done: { max: "ครบแล้ว เก่งมาก มาพักกับฉันนะ", milo: "ครบแล้ว! เก่งที่สุด! ไปเล่นกัน!" },
    lesson: "บทที่", open: "อ่าน", practise: "ฝึก", start: "เริ่ม", about: (n: number) => `ประมาณ ${n} นาที`, mistakes: "ดูข้อที่ผิดอีกครั้ง", tips: "อ่าน “จุดที่ออกสอบบ่อย” และตรวจเร็วของทุกบท", rest: "เตรียมบัตรประชาชนและนอนเร็ว", exam: "วันสอบ! โชคดีนะ Max และ Milo เชื่อมั่นในตัวคุณ", past: "วันสอบผ่านไปแล้ว ตั้งวันใหม่ได้ในการตั้งค่า",
    saved: "เครื่องหมายถูกบันทึกไว้ในเครื่องนี้เท่านั้น", move: "ถ้าพลาดบทไหน แผนจะเลื่อนไปวันถัดไป", finished: (n: number) => `เรียนแล้ว ${n} จาก 18 บท`,
  },
  my: {
    title: "သင့်ရဲ့ အစီအစဉ်", recap: "အပတ်စဉ် ပြန်ကြည့်ချက် ကြည့်မယ်", left: (n: number) => (n === 1 ? "မနက်ဖြန် စာမေးပွဲပါ" : `စာမေးပွဲအထိ ${n} ရက် လိုပါသေးတယ်`), today: "ဒီနေ့", coming: "နောက်ရက်များ", example: "ဇန်နဝါရီ 9 ရက်ကို ဥပမာအဖြစ် သုံးထားပါတယ်။ ဆက်တင်မှာ သင့်စာမေးပွဲရက်ကို ထည့်ပါ။",
    say: { max: "ဒီနေ့ ခြေလှမ်းသေးသေးလေးပဲ လှမ်းရအောင်။ ဘေးမှာ ထိုင်နေမယ်။", milo: "ဒီနေ့စာရင်း! အကုန်အမှန်ခြစ်ရအောင်! ခြစ် ခြစ် ခြစ်!" }, done: { max: "အားလုံးပြီးပြီ။ တော်တယ်။ အခု အတူနားရအောင်။", milo: "အကုန်ပြီးပြီ! အရမ်းတော်တယ်! ကစားချိန်!" },
    lesson: "သင်ခန်းစာ", open: "ဖတ်မယ်", practise: "လေ့ကျင့်မယ်", start: "စမယ်", about: (n: number) => `${n} မိနစ်လောက်`, mistakes: "မှားခဲ့တာတွေ ပြန်ကြည့်ပါ", tips: "“မေးလေ့ရှိတဲ့ အချက်များ” နဲ့ အမြန်စစ်နည်းတွေကို ဖတ်ပါ", rest: "မှတ်ပုံတင် ပြင်ဆင်ပြီး စောစောအိပ်ပါ", exam: "စာမေးပွဲနေ့! ကံကောင်းပါစေ။ Max နဲ့ Milo က သင့်ကို ယုံကြည်ပါတယ်။", past: "စာမေးပွဲရက် ကျော်သွားပါပြီ။ ဆက်တင်မှာ ရက်အသစ် ထည့်ပါ။",
    saved: "အမှန်ခြစ်တွေကို ဒီစက်ထဲမှာပဲ သိမ်းထားပါတယ်။", move: "သင်ခန်းစာတစ်ခု လွတ်သွားရင် နောက်ရက်တွေကို ရွှေ့ပေးပါမယ်။", finished: (n: number) => `သင်ခန်းစာ 18 ခုမှာ ${n} ခု ပြီးပါပြီ`,
  },
};

const read = (): Record<string, string> => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "{}"); } catch { return {}; }
};
const lessonOf = (pattern: string) => lessons.find((l) => l.pattern === pattern)!;
const setOf = (id: string) => sets.find((s) => s.id === id)!;

/** Opens a page at one lesson or one practice set. */
export function openAt(path: string, target: string) {
  setStore({ target });
  go(path);
}

function describe(task: Task, locale: Locale) {
  const words = WORDS[locale];
  if (task.kind === "lesson" || task.kind === "practise") {
    const lesson = lessonOf(task.pattern);
    return { id: `${task.kind}:${task.pattern}`, minutes: MINUTES[task.kind], text: `${task.kind === "lesson" ? `${words.lesson} ${lesson.order}` : words.practise}: ${lesson.title[locale]}` };
  }
  if (task.kind === "test") {
    const set = setOf(task.set);
    return { id: `test:${task.set}`, minutes: set.minutes ?? 7, text: `${set.section}: ${set.title}` };
  }
  return { id: task.kind, minutes: MINUTES[task.kind], text: words[task.kind] };
}

export function Plan() {
  const { locale, profile } = useStore();
  const words = WORDS[locale], buddy = profile?.study_buddy ?? "milo";
  const [ticks, setTicks] = useState(read);
  const today = bangkokToday(), exam = profile?.exam_date ?? "2027-01-09";
  const left = daysUntil(exam);
  const [progress] = useSaved("mawlo-progress");
  const due = dueMistakes(progress, today).length;
  // Lessons finished before today leave the plan. Those finished today stay in today's list with a tick.
  const doneDay = (pattern: string) => ticks[`lesson:${pattern}`];
  const open = PATTERNS.filter((p) => !doneDay(p) || doneDay(p) === today).sort((a, b) => Number(!!doneDay(b)) - Number(!!doneDay(a)));
  const [planned, ...rest] = makePlan(today, exam, open, PATTERNS);
  // Mistakes that come back today go first.
  const first = planned && due && !planned.tasks.some((task) => task.kind === "mistakes") ? { ...planned, tasks: [{ kind: "mistakes" } as Task, ...planned.tasks] } : planned;
  const isDone = (id: string) => ticks[id] === today;
  const toggle = (id: string) => {
    const next = { ...ticks };
    if (isDone(id)) delete next[id]; else next[id] = today;
    setTicks(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* Private windows may refuse. The page still works. */ }
  };
  const day = new Intl.DateTimeFormat({ en: "en-GB", th: "th-TH-u-nu-latn", my: "my-u-nu-latn" }[locale], { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  const small = "inline-flex min-h-11 items-center rounded-xl border-2 border-teal px-3 font-semibold text-teal hover:bg-mint";
  const minutes = (tasks: Task[]) => tasks.reduce((sum, task) => sum + describe(task, locale).minutes, 0);
  const allDone = first?.tasks.every((task) => isDone(describe(task, locale).id));

  return (
    <>
      <h1 className="font-cute text-3xl font-semibold">{words.title}</h1>
      <p className="mt-1 font-cute text-xl">{left > 0 ? words.left(left) : left === 0 ? words.exam : words.past}</p>
      {!profile?.exam_date && <p className="mt-1 text-sm text-soft">{words.example}</p>}
      {first && (
        <>
          <div className="mt-4 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`./brand/${buddy}-head.svg`} alt="" width={84} height={66} className="shrink-0" />
            <p role="status" className="rounded-2xl bg-white px-4 py-2">{words[allDone ? "done" : "say"][buddy]}</p>
          </div>
          <section className={`${card} mt-4 p-6`}>
            <h2 className="flex flex-wrap items-baseline justify-between gap-x-4 font-cute text-2xl font-semibold">
              {words.today}, {day.format(new Date(first.date))} <span className="font-body text-base font-normal text-soft">{words.about(minutes(first.tasks))}</span>
            </h2>
            <ul className="mt-3 divide-y divide-line">
              {first.tasks.map((task) => {
                const { id, text } = describe(task, locale);
                return (
                  <li key={id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                    <label className="flex min-h-11 min-w-0 flex-1 basis-56 cursor-pointer items-center gap-3 font-semibold">
                      <input type="checkbox" checked={isDone(id)} onChange={() => toggle(id)} className="size-6 shrink-0 accent-teal" />
                      <span className={isDone(id) ? "text-soft line-through" : ""}>{text}</span>
                    </label>
                    <span className="flex gap-2">
                      {task.kind === "lesson" && <button type="button" className={small} onClick={() => openAt("/learn", task.pattern)}>{words.open}</button>}
                      {(task.kind === "lesson" || task.kind === "practise") && <button type="button" className={small} onClick={() => openAt("/practise", task.pattern)}>{words.practise}</button>}
                      {task.kind === "tips" && <button type="button" className={small} onClick={() => openAt("/learn", "often")}>{words.open}</button>}
                      {task.kind === "mistakes" && <button type="button" className={small} onClick={() => go("/mistakes")}>{words.start}</button>}
                      {task.kind === "test" && <button type="button" className={small} onClick={() => openAt("/practise", task.set)}>{words.start}</button>}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 text-sm text-soft">{words.finished(PATTERNS.filter(doneDay).length)}. {words.saved}</p>
          </section>
          <button type="button" className={`${small} mt-4 bg-white`} onClick={() => go("/recap")}>{words.recap}</button>
          <Daily />
          {rest.length > 0 && (
            <section className="mt-6">
              <h2 className="font-cute text-2xl font-semibold">{words.coming}</h2>
              <p className="mt-1 text-soft">{words.move}</p>
              <ol className="mt-3 space-y-2">
                {rest.map(({ date, tasks }) => (
                  <li key={date} className="grid gap-x-4 rounded-2xl bg-white/85 px-5 py-3 sm:grid-cols-[9rem_1fr_auto]">
                    <span className="font-cute font-semibold">{day.format(new Date(date))}</span>
                    <span>{tasks.map((task) => describe(task, locale)).map(({ id, text }) => <span key={id} className="block">{text}</span>)}</span>
                    <span className="text-sm text-soft">{words.about(minutes(tasks))}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </>
      )}
    </>
  );
}

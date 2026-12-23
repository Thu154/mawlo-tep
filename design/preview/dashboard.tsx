import { useState } from "react";
import { useTranslations } from "use-intl";
import lessons from "../../content/lessons.json";
import { button, buttonLight, card } from "../../src/components/ui";
import { BuddyPic, Celebration } from "./buddy";
import { useStore, type Locale } from "./fake/store";

// Sample numbers. The real page will count them from the student's saved answers.
const GOAL = 70;
const ANSWERS: [pattern: string, correct: number, total: number][] = [
  ["PREPOSITION", 9, 20], ["WORD_FORM", 11, 20], ["CONJUNCTION", 12, 20], ["GER_INF", 13, 20], ["REL_CLAUSE", 14, 20],
  ["PRONOUN", 7, 10], ["TENSE", 15, 20], ["SV_AGREE", 16, 20], ["PASSIVE", 17, 20], ["COMPARISON", 9, 10],
];
const NEED_MORE: [string, number][] = [["DETERMINER", 6], ["CONDITIONAL", 4]];
const WEEKS: [monday: string, correct: number, total: number][] = [
  ["2026-11-16", 9, 20], ["2026-11-23", 15, 30], ["2026-11-30", 23, 40], ["2026-12-07", 22, 35], ["2026-12-14", 31, 45], ["2026-12-21", 38, 50],
];
const LEARNT: [day: string, patterns: string[]][] = [
  ["2026-12-17", ["SV_AGREE"]], ["2026-12-18", []], ["2026-12-19", ["TENSE", "PASSIVE"]], ["2026-12-20", ["PRONOUN"]],
  ["2026-12-21", []], ["2026-12-22", ["WORD_FORM", "VERB_TYPE"]], ["2026-12-23", ["PREPOSITION"]],
];
/** The last 30 days, oldest first. 1 means at least one answer on that day. */
const DAYS = "001111011111011101111011111111";
const LESSONS = { learnt: 9, started: 3, left: 6 };
const TODAY = 8;

const GREEN = "#00856c", ORANGE = "#d97706", LIGHT = "#7fc4b3", REST = "#e9dfd3", INK = "#3b2a2a", SOFT = "#6d5a56";
const percent = (correct: number, total: number) => Math.round((correct / total) * 100);
const TOTAL = WEEKS.reduce((sum, week) => sum + week[2], 0);
const CORRECT = WEEKS.reduce((sum, week) => sum + week[1], 0);

type Words = {
  title: string; fish: string; bowl: string; say: Record<"max" | "milo", string>; note: string;
  days: string; daysText: string; party: string;
  weak: string; weakText: (name: string, n: number) => string; goal: string; below: string; above: string; practise: string; more: string; moreText: (n: number) => string;
  week: string; weekText: (points: number) => string; weekOf: (date: string, c: number, t: number) => string; hint: string;
  daily: string; dailyText: (n: number) => string; none: string; dayHint: string;
  all: string; allText: string; learnt: string; started: string; left: string;
  table: string; numbers: [string, string, string]; cats: string; catsText: string; levels: [string, string, string, string]; lastCorrect: (n: number, total: number) => string; answers: string; correct: string; date: string; lessons: string;
};
const WORDS: Record<Locale, Words> = {
  en: {
    title: "Your progress", fish: "fish", bowl: `Today: ${TODAY} of 10 answers`, note: "Fish show your effort. They are not a CU-TEP score.",
    say: { max: "Eight answers today. Two more and the bowl is full. No rush.", milo: "FISH! Eight answers today! Two more and my bowl is full!" },
    days: "8 days in a row", daysText: "One paw for each day you studied. You studied on 24 of the last 30 days.", party: "See what happens when a cat gets its crown",
    weak: "Your weak points", weakText: (name, n) => `Your weakest point is ${name}: ${n}% correct.`, goal: `Goal ${GOAL}%`, below: "Below the goal", above: "Goal reached", practise: "Practise", more: "Not enough answers yet", moreText: (n) => `${n} of 10 answers`,
    week: "Weekly progress", weekText: (n) => `You are ${n} points higher than 5 weeks ago.`, weekOf: (d, c, t) => `Week of ${d}: ${percent(c, t)}% correct (${c} of ${t})`, hint: "Tap a week to see its numbers.",
    daily: "Lessons each day", dailyText: (n) => `You learnt ${n} lessons in the last 7 days.`, none: "No lesson on this day", dayHint: "Tap a day to see its lessons.",
    all: "All lessons", allText: "9 of 18 learnt. You are halfway!", learnt: "Learnt", started: "Started", left: "Not started",
    table: "See the numbers", numbers: ["questions answered", "correct", "usual time (exam pace: 60 s)"], cats: "Your cat levels", catsText: "Each grammar pattern has its own cat. Answer 10 questions to open the box.", levels: ["Still in the box", "Curious kitten", "Clever cat", "Purr-fect"], lastCorrect: (n, total) => `${n}% correct · last ${total}`, answers: "Answers", correct: "Correct", date: "Date", lessons: "Lessons",
  },
  th: {
    title: "ความก้าวหน้าของคุณ", fish: "ตัว", bowl: `วันนี้: ${TODAY} จาก 10 ข้อ`, note: "ปลาแสดงความพยายามของคุณ ไม่ใช่คะแนน CU-TEP",
    say: { max: "วันนี้แปดข้อแล้ว อีกสองข้อชามก็เต็ม ไม่ต้องรีบนะ", milo: "ปลา! วันนี้แปดข้อแล้ว! อีกสองข้อชามก็เต็ม!" },
    days: "8 วันติดต่อกัน", daysText: "รอยเท้าหนึ่งรอยคือหนึ่งวันที่เรียน คุณเรียน 24 จาก 30 วันที่ผ่านมา", party: "ดูว่าเกิดอะไรขึ้นเมื่อแมวได้มงกุฎ",
    weak: "จุดอ่อนของคุณ", weakText: (name, n) => `จุดที่อ่อนที่สุดคือ ${name}: ถูก ${n}%`, goal: `เป้าหมาย ${GOAL}%`, below: "ต่ำกว่าเป้าหมาย", above: "ถึงเป้าหมายแล้ว", practise: "ฝึก", more: "ยังตอบไม่พอ", moreText: (n) => `${n} จาก 10 ข้อ`,
    week: "ความก้าวหน้ารายสัปดาห์", weekText: (n) => `สูงขึ้น ${n} จุดเมื่อเทียบกับ 5 สัปดาห์ก่อน`, weekOf: (d, c, t) => `สัปดาห์ ${d}: ถูก ${percent(c, t)}% (${c} จาก ${t})`, hint: "แตะสัปดาห์เพื่อดูตัวเลข",
    daily: "บทเรียนในแต่ละวัน", dailyText: (n) => `7 วันที่ผ่านมา เรียนไป ${n} บท`, none: "วันนี้ไม่มีบทเรียน", dayHint: "แตะวันเพื่อดูบทเรียน",
    all: "บทเรียนทั้งหมด", allText: "เรียนแล้ว 9 จาก 18 บท มาถึงครึ่งทางแล้ว!", learnt: "เรียนแล้ว", started: "เริ่มแล้ว", left: "ยังไม่เริ่ม",
    table: "ดูตัวเลข", numbers: ["ข้อที่ตอบ", "ถูก", "เวลาปกติ (ในข้อสอบ: 60 วินาที)"], cats: "ระดับแมวของคุณ", catsText: "ไวยากรณ์แต่ละเรื่องมีแมวของตัวเอง ตอบครบ 10 ข้อเพื่อเปิดกล่อง", levels: ["ยังอยู่ในกล่อง", "ลูกแมวขี้สงสัย", "แมวฉลาด", "เพอร์เฟกต์"], lastCorrect: (n, total) => `ถูก ${n}% · ${total} ข้อล่าสุด`, answers: "จำนวนข้อ", correct: "ถูก", date: "วันที่", lessons: "บทเรียน",
  },
  my: {
    title: "သင့်ရဲ့ တိုးတက်မှု", fish: "ကောင်", bowl: `ဒီနေ့: 10 ခုမှာ ${TODAY} ခု ဖြေပြီး`, note: "ငါးတွေက သင့်ကြိုးစားမှုကို ပြတာပါ။ CU-TEP အမှတ် မဟုတ်ပါ။",
    say: { max: "ဒီနေ့ ရှစ်ခု ဖြေပြီးပြီ။ နောက်နှစ်ခုဆို ပန်းကန်ပြည့်ပြီ။ မလောပါနဲ့။", milo: "ငါး! ဒီနေ့ ရှစ်ခုတောင်! နောက်နှစ်ခုဆို ပန်းကန်ပြည့်ပြီ!" },
    days: "8 ရက် ဆက်တိုက်", daysText: "စာလေ့လာတဲ့ရက်တိုင်း ခြေရာလေးတစ်ခု ရပါတယ်။ ပြီးခဲ့တဲ့ 30 ရက်မှာ 24 ရက် လေ့လာခဲ့ပါတယ်။", party: "ကြောင်လေး သရဖူရရင် ဘာဖြစ်မလဲ ကြည့်မယ်",
    weak: "သင့်ရဲ့ အားနည်းချက်များ", weakText: (name, n) => `အားအနည်းဆုံးက ${name}: ${n}% မှန်`, goal: `ပန်းတိုင် ${GOAL}%`, below: "ပန်းတိုင် မရောက်သေး", above: "ပန်းတိုင် ရောက်ပြီ", practise: "လေ့ကျင့်မယ်", more: "အဖြေ မလုံလောက်သေးပါ", moreText: (n) => `10 ခုမှာ ${n} ခု ဖြေပြီး`,
    week: "အပတ်စဉ် တိုးတက်မှု", weekText: (n) => `လွန်ခဲ့တဲ့ 5 ပတ်ကထက် ${n} မှတ် ပိုမြင့်လာပါပြီ။`, weekOf: (d, c, t) => `${d} အပတ်: ${percent(c, t)}% မှန် (${t} ခုမှာ ${c} ခု)`, hint: "အပတ်တစ်ခုကို နှိပ်ပြီး ဂဏန်းတွေ ကြည့်ပါ။",
    daily: "နေ့စဉ် သင်ခန်းစာများ", dailyText: (n) => `ပြီးခဲ့တဲ့ 7 ရက်မှာ သင်ခန်းစာ ${n} ခု လေ့လာပြီးပါပြီ။`, none: "ဒီနေ့မှာ သင်ခန်းစာ မရှိပါ", dayHint: "နေ့တစ်နေ့ကို နှိပ်ပြီး သင်ခန်းစာတွေ ကြည့်ပါ။",
    all: "သင်ခန်းစာ အားလုံး", allText: "18 ခုမှာ 9 ခု ပြီးပါပြီ။ တစ်ဝက်ရောက်ပြီ!", learnt: "လေ့လာပြီး", started: "စထားပြီး", left: "မစရသေး",
    table: "ဂဏန်းတွေ ကြည့်မယ်", numbers: ["ဖြေပြီးတဲ့ မေးခွန်း", "မှန်", "ပုံမှန်ကြာချိန် (စာမေးပွဲမှာ: 60 စက္ကန့်)"], cats: "သင့်ရဲ့ ကြောင်အဆင့်များ", catsText: "သဒ္ဒါတစ်ခုစီမှာ ကိုယ်ပိုင်ကြောင်လေး ရှိပါတယ်။ သေတ္တာဖွင့်ဖို့ မေးခွန်း 10 ခု ဖြေပါ။", levels: ["သေတ္တာထဲမှာပဲ ရှိသေးတယ်", "စပ်စုတဲ့ ကြောင်ပေါက်လေး", "ကြောင်ဉာဏ်ကောင်း", "ပြီးပြည့်စုံ"], lastCorrect: (n, total) => `${n}% မှန် · နောက်ဆုံး ${total} ခု`, answers: "အဖြေ", correct: "မှန်", date: "ရက်စွဲ", lessons: "သင်ခန်းစာ",
  },
};
const dates = (locale: Locale, options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat({ en: "en-GB", th: "th-TH-u-nu-latn", my: "my-u-nu-latn" }[locale], { ...options, timeZone: "UTC" });
  return (day: string) => format.format(new Date(day));
};
/** Lesson names without the English part in brackets. */
const useName = (locale: Locale) => (pattern: string) => lessons.find((l) => l.pattern === pattern)!.title[locale].replace(/ \(.*\)$/, "");

const FISH = `<path d="M20 0Q34 -15 41 -13Q36 0 41 13Q34 15 20 0Z" fill="FILL" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-32 0C-26 -20 6 -24 26 0C6 24 -26 20 -32 0Z" fill="FILL" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="-15" cy="-4" r="4.6" fill="${INK}"/><circle cx="-16.5" cy="-5.8" r="1.7" fill="#fff"/>`;
const SPOTS = [[-52, 2, -14], [0, 4, 8], [50, 2, 170], [-30, -20, 12], [24, -20, -10], [-4, -40, 6], [-62, -16, -40], [60, -18, 215], [-32, -44, -20], [30, -44, 18]];
const fish = (fill: string) => FISH.replaceAll("FILL", fill);
const BOWL = `<ellipse cy="2" rx="94" ry="17" fill="#b8485a" stroke="${INK}" stroke-width="3.5"/>${SPOTS.slice(0, TODAY).map(([x, y, r], i) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(.86)">${fish(["#7cc4d8", "#f7b267", "#9ad0b4"][i % 3])}</g>`).reverse().join("")}<path d="M-94 2C-60 24 60 24 94 2L76 56Q74 64 64 64H-64Q-74 64 -76 56Z" fill="#ff7f8e" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;

const LINE = `stroke="${INK}" stroke-linecap="round" stroke-linejoin="round"`;
/** What the cat wears at each level: box, magnifying glass, glasses, crown. */
const LEVEL_ART = [
  `<path d="M-108 34H108L98 104H-98Z" fill="#d9a066" ${LINE} stroke-width="6"/><path d="M-108 34L-136 58L-98 66M108 34L136 58L98 66" fill="#e8b57c" ${LINE} stroke-width="6"/><path d="M-16 34H16V58H-16Z" fill="#f3d9b1"/>`,
  `<circle cx="43" cy="22" r="33" fill="#dff3fb" opacity=".35"/><circle cx="43" cy="22" r="33" fill="none" ${LINE} stroke-width="8"/><path d="M67 47L98 80" ${LINE} stroke-width="15"/>`,
  `<g fill="none" ${LINE} stroke-width="7"><circle cx="-43" cy="22" r="32"/><circle cx="43" cy="22" r="32"/><path d="M-11 18Q0 10 11 18"/></g>`,
  `<path d="M-46 -66L-54 -118L-24 -94L0 -128L24 -94L54 -118L46 -66Q0 -78 -46 -66Z" fill="#ffd166" ${LINE} stroke-width="6"/><circle cy="-88" r="8" fill="#ff7f8e"/>`,
];

const Heading = ({ title, text }: { title: string; text: string }) => (
  <>
    <h2 className="font-cute text-2xl font-semibold">{title}</h2>
    <p className="mt-1 text-soft">{text}</p>
  </>
);
const Key = ({ color, children }: { color: string; children: React.ReactNode }) => (
  <span className="inline-flex items-center gap-1.5"><span aria-hidden className="size-3 rounded-full" style={{ background: color }} />{children}</span>
);
function Table({ label, head, rows }: { label: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <details className="mt-2 text-sm">
      <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-teal underline underline-offset-4">{label}</summary>
      <table className="w-full text-left">
        <thead><tr>{head.map((h) => <th key={h} scope="col" className="border-b-2 border-line py-1 pr-2">{h}</th>)}</tr></thead>
        <tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, i) => <td key={i} className="border-b border-line py-1 pr-2">{cell}</td>)}</tr>)}</tbody>
      </table>
    </details>
  );
}

function WeakPoints({ words, name, practise }: { words: Words; name: (p: string) => string; practise: () => void }) {
  return (
    <section className={`${card} p-6 lg:col-span-2`}>
      <Heading title={words.weak} text={words.weakText(name(ANSWERS[0][0]), percent(ANSWERS[0][1], ANSWERS[0][2]))} />
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <Key color={ORANGE}>{words.below}</Key><Key color={GREEN}>{words.above}</Key>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="h-4 border-l-2 border-dashed border-ink" />{words.goal}</span>
      </p>
      <ul className="mt-3 divide-y divide-line">
        {ANSWERS.map(([pattern, correct, total], i) => {
          const value = percent(correct, total);
          return (
            <li key={pattern} className="grid grid-cols-[1fr_auto] items-center gap-x-3 py-2 md:grid-cols-[16rem_1fr_3.5rem_8rem]">
              <p><span className="block font-semibold">{name(pattern)}</span><span className="text-sm text-soft">{correct}/{total}</span></p>
              <div className="relative h-4 max-md:order-last max-md:col-span-2" aria-hidden>
                <div className="absolute inset-0 rounded-r bg-mint/60" />
                <div className="absolute inset-y-0 left-0 rounded-r" style={{ width: `${value}%`, background: value < GOAL ? ORANGE : GREEN }} />
                <div className="absolute -inset-y-1 border-l-2 border-dashed border-ink" style={{ left: `${GOAL}%` }} />
              </div>
              <p className="text-right font-cute text-lg font-semibold">{value}%</p>
              <div className="max-md:hidden">{i < 3 && <button type="button" onClick={practise} aria-label={`${words.practise}: ${name(pattern)}`} className={`${button} min-h-11! w-full px-3! text-base!`}>{words.practise}</button>}</div>
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={practise} className={`${button} mt-3 w-full md:hidden`}>{words.practise}: {name(ANSWERS[0][0])}</button>
      <p className="mt-3 text-sm text-soft"><strong>{words.more}:</strong> {NEED_MORE.map(([p, n]) => `${name(p)} (${words.moreText(n)})`).join(", ")}</p>
    </section>
  );
}

function CatLevels({ words, name, buddy }: { words: Words; name: (p: string) => string; buddy: "max" | "milo" }) {
  const cats = [
    ...ANSWERS.map(([pattern, correct, total]) => {
      const value = percent(correct, total);
      return { pattern, level: value < 70 ? 1 : value < 90 ? 2 : 3, text: words.lastCorrect(value, total) };
    }).reverse(),
    ...NEED_MORE.map(([pattern, n]) => ({ pattern, level: 0, text: words.moreText(n) })),
  ];
  return (
    <section className="pt-3 lg:col-span-2">
      <Heading title={words.cats} text={words.catsText} />
      <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cats.map(({ pattern, level, text }) => (
          <li key={pattern} className="flex items-center gap-3 rounded-3xl bg-white/85 px-4 py-3">
            <svg aria-hidden viewBox="-140 -132 280 242" className="w-22 shrink-0">
              <image href={`./brand/${buddy}-head.svg`} x="-120" y="-102" width="240" height="190" />
              <g dangerouslySetInnerHTML={{ __html: LEVEL_ART[level] }} />
            </svg>
            <div className="min-w-0">
              <h3 className="font-cute text-lg leading-snug font-semibold">{name(pattern)}</h3>
              <p className="my-1 w-max max-w-full rounded-2xl bg-mint px-2.5 text-sm">{words.levels[level]}</p>
              <p className="text-sm text-soft">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function WeeklyTrend({ words, locale }: { words: Words; locale: Locale }) {
  const [picked, setPicked] = useState(WEEKS.length - 1);
  const day = dates(locale, { day: "numeric", month: "short" });
  const values = WEEKS.map(([, correct, total]) => percent(correct, total));
  const x = (i: number) => 66 + i * 52, y = (value: number) => 172 - value * 1.5;
  const last = values.length - 1;
  return (
    <section className={`${card} p-6`}>
      <Heading title={words.week} text={words.weekText(values[last] - values[0])} />
      <svg viewBox="0 0 360 200" className="mt-3 w-full" role="group" aria-label={words.week}>
        {[0, 50, 100].map((tick) => (
          <g key={tick}><path d={`M50 ${y(tick)}H352`} stroke={REST} /><text x="44" y={y(tick) + 5} textAnchor="end" fontSize="15" fill={SOFT}>{tick}%</text></g>
        ))}
        <path d={`M50 ${y(GOAL)}H352`} stroke={INK} strokeDasharray="4 4" /><text x="54" y={y(GOAL) - 7} fontSize="15" fill={INK}>{words.goal}</text>
        <path d={`M${x(picked)} ${y(100)}V${y(0)}`} stroke={SOFT} />
        <polyline points={values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke={GREEN} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {values.map((v, i) => (
          <g key={i} role="button" tabIndex={0} aria-pressed={picked === i} aria-label={words.weekOf(day(WEEKS[i][0]), WEEKS[i][1], WEEKS[i][2])} className="cursor-pointer outline-offset-0"
            onClick={() => setPicked(i)} onPointerEnter={() => setPicked(i)} onFocus={() => setPicked(i)}>
            <rect x={x(i) - 26} y="16" width="52" height="184" fill="transparent" />
            <circle cx={x(i)} cy={y(v)} r={picked === i ? 7 : 5} fill={GREEN} stroke="#fff" strokeWidth="2" />
            {(i === 0 || i === last) && <text x={x(i)} y={y(v) + (i ? -13 : 24)} textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>{v}%</text>}
            {i % 2 === 1 && <text x={x(i)} y="194" textAnchor="middle" fontSize="15" fill={SOFT}>{day(WEEKS[i][0])}</text>}
          </g>
        ))}
      </svg>
      <p role="status" className="mt-2 rounded-xl bg-mint/50 px-3 py-2 font-semibold">{words.weekOf(day(WEEKS[picked][0]), WEEKS[picked][1], WEEKS[picked][2])}</p>
      <p className="mt-1 text-sm text-soft">{words.hint}</p>
      <Table label={words.table} head={[words.date, words.answers, words.correct]} rows={WEEKS.map(([d, c, t]) => [day(d), t, `${percent(c, t)}%`])} />
    </section>
  );
}

function DailyLessons({ words, locale, name }: { words: Words; locale: Locale; name: (p: string) => string }) {
  const [picked, setPicked] = useState(LEARNT.length - 1);
  const weekday = dates(locale, { weekday: "short" }), day = dates(locale, { day: "numeric", month: "short" });
  const list = (patterns: string[]) => patterns.map(name).join(", ") || words.none;
  return (
    <section className={`${card} p-6`}>
      <Heading title={words.daily} text={words.dailyText(LEARNT.reduce((sum, [, p]) => sum + p.length, 0))} />
      <div role="group" aria-label={words.daily} className="mt-4 grid grid-cols-7 gap-1">
        {LEARNT.map(([date, patterns], i) => (
          <button key={date} type="button" aria-pressed={picked === i} aria-label={`${day(date)}: ${list(patterns)}`} onClick={() => setPicked(i)} onPointerEnter={() => setPicked(i)} onFocus={() => setPicked(i)}
            className="flex min-w-0 cursor-pointer flex-col items-center rounded-xl py-1 aria-pressed:bg-mint/60">
            <span className="flex h-32 w-full flex-col justify-end gap-0.5 border-b-2 border-line px-1">
              <span className="font-semibold">{patterns.length}</span>
              {patterns.map((p) => <span key={p} className="h-9 w-full rounded-md" style={{ background: GREEN }} />)}
            </span>
            <span className="mt-1 max-w-full text-xs text-soft">{weekday(date)}</span>
          </button>
        ))}
      </div>
      <p role="status" className="mt-2 rounded-xl bg-mint/50 px-3 py-2"><strong>{day(LEARNT[picked][0])}:</strong> {list(LEARNT[picked][1])}</p>
      <p className="mt-1 text-sm text-soft">{words.dayHint}</p>
      <Table label={words.table} head={[words.date, words.lessons]} rows={LEARNT.map(([d, p]) => [day(d), list(p)])} />
    </section>
  );
}

function AllLessons({ words }: { words: Words }) {
  const total = LESSONS.learnt + LESSONS.started + LESSONS.left;
  const parts = [[words.learnt, LESSONS.learnt, GREEN], [words.started, LESSONS.started, LIGHT], [words.left, LESSONS.left, REST]] as const;
  const round = 2 * Math.PI * 70;
  return (
    <section className={`${card} grid items-center gap-x-10 gap-y-4 p-6 sm:grid-cols-[1fr_auto_1fr] lg:col-span-2`}>
      <div><Heading title={words.all} text={words.allText} /></div>
      <svg viewBox="0 0 180 180" className="mx-auto w-48" aria-hidden>
        {parts.map(([label, n, color], i) => {
          const start = parts.slice(0, i).reduce((sum, part) => sum + part[1], 0) / total;
          return <circle key={label} cx="90" cy="90" r="70" fill="none" stroke={color} strokeWidth="26" strokeDasharray={`${(n / total) * round - 3} ${round}`} transform={`rotate(${start * 360 - 90} 90 90)`} />;
        })}
        <text x="90" y="102" textAnchor="middle" fontSize="34" fontWeight="600" fill={INK} className="font-cute">{LESSONS.learnt}/{total}</text>
      </svg>
      <ul className="space-y-2 text-lg">
        {parts.map(([label, n, color]) => <li key={label}><Key color={color}>{label}: <strong>{n}</strong></Key></li>)}
      </ul>
    </section>
  );
}

export function Dashboard({ practise }: { practise: () => void }) {
  const { locale, profile } = useStore();
  const say = useTranslations("buddy");
  const [party, setParty] = useState(false);
  const words = WORDS[locale], name = useName(locale), buddy = profile?.study_buddy ?? "milo";
  return (
    <>
      {party && <Celebration buddy={buddy} pattern={name("COMPARISON")} locale={locale} close={() => setParty(false)} />}
      <p lang="en" className="mx-auto mb-3 w-max max-w-full rounded-full bg-ink px-4 py-1 text-center text-sm text-white">Sample numbers, not yours</p>
      <h1 className="font-cute text-3xl font-semibold">{words.title}</h1>
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className={`${card} grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-x-5 gap-y-3 p-6 md:grid-cols-[9rem_minmax(0,1fr)_13rem] lg:col-span-2`}>
          <BuddyPic buddy={buddy} className="w-full" />
          <div>
            <p className="flex flex-wrap items-center gap-x-3 font-cute text-4xl font-semibold">
              <svg aria-hidden viewBox="-36 -24 82 48" className="w-14" dangerouslySetInnerHTML={{ __html: fish("#7cc4d8") }} />{TOTAL + CORRECT} <span className="text-lg">{words.fish}</span>
            </p>
            <p className="mt-2 rounded-2xl bg-cream px-4 py-2"><strong className="mr-1.5 font-cute font-semibold">{say(buddy)}</strong>{words.say[buddy]}</p>
          </div>
          <div className="text-center max-md:col-span-2">
            <svg aria-hidden viewBox="-112 -76 224 146" className="mx-auto w-full max-w-48" dangerouslySetInnerHTML={{ __html: BOWL }} />
            <p className="text-sm text-soft">{words.bowl}</p>
          </div>
        </section>
        <section className={`${card} p-6 lg:col-span-2`}>
          <Heading title={words.days} text={words.daysText} />
          <div aria-hidden className="mt-3 grid grid-cols-10 gap-1.5 sm:grid-cols-[repeat(15,minmax(0,1fr))] lg:grid-cols-[repeat(30,minmax(0,1fr))]">
            {[...DAYS].map((on, i) => (
              <svg key={i} viewBox="0 0 40 40" className="w-full max-w-8" fill={on === "1" ? "#ee9846" : REST}>
                <ellipse cx="20" cy="27" rx="10" ry="8.5" /><circle cx="7.5" cy="18" r="4" /><circle cx="15" cy="10.5" r="4.4" /><circle cx="25" cy="10.5" r="4.4" /><circle cx="32.5" cy="18" r="4" />
              </svg>
            ))}
          </div>
        </section>
        <WeakPoints words={words} name={name} practise={practise} />
        <WeeklyTrend words={words} locale={locale} />
        <DailyLessons words={words} locale={locale} name={name} />
        <AllLessons words={words} />
        <CatLevels words={words} name={name} buddy={buddy} />
        <button type="button" className={`${buttonLight} lg:col-span-2`} onClick={() => setParty(true)}>{words.party}</button>
        <dl className={`${card} flex flex-wrap gap-x-10 gap-y-3 p-6 lg:col-span-2`}>
          {[String(TOTAL), `${percent(CORRECT, TOTAL)}%`, "48 s"].map((value, i) => (
            <div key={value} className="flex flex-col-reverse"><dt className="text-soft">{words.numbers[i]}</dt><dd className="font-cute text-2xl font-semibold">{value}</dd></div>
          ))}
        </dl>
      </div>
      <p className="mt-5 text-center text-sm text-soft">{words.note}</p>
    </>
  );
}

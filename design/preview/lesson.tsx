import type { ReactNode } from "react";
import type { Locale } from "./fake/store";

type Text = Record<Locale, string>;
export type Detail = {
  sections: { title: Text; text: Text; rows?: { form: string; use: Text; example: string }[]; words?: { label: Text; words: string }[] }[];
  exercises: { prompt: string; correct_position: number; correction: string; notes: Text[] }[];
};

export const LABELS = {
  en: { form: "Form", use: "When to use it", example: "Example", exercise: "Exercise", find: "Find the part that is wrong.", show: "Show the answer and reasons", change: "change to", remove: "remove it", wrong: "Wrong", right: "Right", mistakes: "Common mistakes" },
  th: { form: "รูป", use: "ใช้เมื่อไร", example: "ตัวอย่าง", exercise: "แบบฝึกหัด", find: "หาส่วนที่ผิด", show: "ดูเฉลยและเหตุผล", change: "แก้เป็น", remove: "ตัดออก", wrong: "ผิด", right: "ถูก", mistakes: "ข้อผิดที่พบบ่อย" },
  my: { form: "ပုံစံ", use: "ဘယ်အချိန်သုံးမလဲ", example: "ဥပမာ", exercise: "လေ့ကျင့်ခန်း", find: "မှားနေတဲ့အပိုင်းကို ရှာပါ။", show: "အဖြေနဲ့ အကြောင်းပြချက်တွေ ကြည့်မယ်", change: "ပြင်ရန်", remove: "ဖြုတ်ပါ", wrong: "အမှား", right: "အမှန်", mistakes: "အမှားများတဲ့ အချက်များ" },
};

const bold = (text: string): ReactNode[] => text.split("**").map((bit, i) => (i % 2 ? <strong key={i} className="text-teal-dark">{bit}</strong> : bit));

export function LessonSections({ detail, locale }: { detail: Pick<Detail, "sections">; locale: Locale }) {
  return detail.sections.map((section) => (
    <section key={section.title.en} className="mt-6">
      <h3 className="font-cute text-lg font-semibold">{section.title[locale]}</h3>
      <p className="mt-1">{section.text[locale]}</p>
      {section.rows && (
        <dl className="mt-3 overflow-hidden rounded-2xl border-2 border-line">
          {section.rows.map((row, i) => (
            <div key={i} className="grid gap-x-4 gap-y-1 border-line p-3 not-first:border-t-2 sm:grid-cols-[11rem_1fr]">
              <dt lang="en" className="font-semibold">{row.form}</dt>
              <dd>
                <p>{row.use[locale]}</p>
                <p lang="en" className="mt-1 rounded-xl bg-mint/50 px-3 py-1.5">{bold(row.example)}</p>
              </dd>
            </div>
          ))}
        </dl>
      )}
      {section.words && (
        <dl className="mt-3 space-y-2">
          {section.words.map((group) => (
            <div key={group.words} className="rounded-2xl bg-max/15 p-3">
              <dt className="font-semibold">{group.label[locale]}</dt>
              <dd lang="en" className="mt-1">{group.words}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  ));
}

export function LessonExercises({ detail, locale }: { detail: Detail; locale: Locale }) {
  const label = LABELS[locale];
  return (
    <section className="mt-6">
      <h3 className="font-cute text-lg font-semibold">{label.exercise}</h3>
      <p className="mt-1">{label.find}</p>
      <ol className="mt-3 space-y-4">
        {detail.exercises.map((exercise, n) => {
          const parts = [...exercise.prompt.matchAll(/\[(.+?)\]/g)].map((m) => m[1]);
          let k = 0;
          return (
            <li key={exercise.prompt} className="rounded-2xl border-2 border-line p-4">
              <p lang="en" className="text-lg leading-loose">
                {n + 1}. {exercise.prompt.split(/(\[.+?\])/).map((bit, i) => bit.startsWith("[")
                  ? <span key={i} className="underline decoration-2 underline-offset-4">{bit.slice(1, -1)}<sub className="ml-0.5 font-semibold">{++k}</sub></span>
                  : bit)}
              </p>
              <details className="mt-2">
                <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-teal-dark underline underline-offset-4">{label.show}</summary>
                <ul className="mt-2 space-y-2">
                  {parts.map((part, i) => {
                    const wrong = i + 1 === exercise.correct_position;
                    return (
                      <li key={i} className={`rounded-xl p-3 ${wrong ? "border-2 border-alert" : "bg-mint/50"}`}>
                        <p className="font-semibold">
                          <span aria-hidden="true">{wrong ? "✗" : "✓"}</span> {i + 1}. <span lang="en">{part}</span>{" "}
                          <span className={wrong ? "text-alert" : "text-teal-dark"}>({wrong ? label.wrong : label.right})</span>
                          {wrong && (exercise.correction
                            ? <> {label.change} <span lang="en" className="text-teal-dark">{exercise.correction}</span></>
                            : <> {label.remove}</>)}
                        </p>
                        <p className="mt-1">{exercise.notes[i][locale]}</p>
                      </li>
                    );
                  })}
                </ul>
              </details>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

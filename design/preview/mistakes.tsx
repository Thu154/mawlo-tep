import { useState } from "react";
import sets from "virtual:practice";
import { applyMark, dueMistakes, levelOf, readResult, STEPS } from "@/lib/progress";
import lessons from "../../content/lessons.json";
import { button, buttonLight, field } from "../../src/components/ui";
import { Celebration } from "./buddy";
import { bangkokToday, useSaved } from "./fake/progress";
import { useStore } from "./fake/store";
import { Ask, CodeBox, PartText } from "./practice";

const LABELS = {
  en: { title: "Mistake notebook", text: `Every question you get wrong is kept here. It comes back after ${STEPS.join(", ")} days until you know it.`, due: (n: number) => `${n} to try today`, none: "Nothing to try today.", empty: "Your notebook is empty. Finish a practice test, send its code to Claude, then paste the result code below.", later: (n: number) => `${n} waiting for another day`, start: "Try them now", paste: "Paste a result code from Claude", example: "It starts with RESULT.", add: "Add to my notebook", bad: "That code is not complete. Copy the whole line, from RESULT to the end.", twice: "You already added this code.", added: (r: number, w: number) => `Added: ${r} right, ${w} wrong. You earned ${2 * r + w} fish.`, finish: "Finish", next: "Next date", back: "Back to the notebook", saved: "Saved only on this device." },
  th: { title: "สมุดข้อผิด", text: `ทุกข้อที่คุณตอบผิดจะเก็บไว้ที่นี่ และจะกลับมาใน ${STEPS.join(", ")} วัน จนกว่าคุณจะทำได้`, due: (n: number) => `วันนี้มี ${n} ข้อให้ลองทำ`, none: "วันนี้ไม่มีข้อที่ต้องทำ", empty: "สมุดยังว่างอยู่ ทำแบบฝึกให้จบ ส่งโค้ดให้ Claude แล้ววางโค้ดผลลัพธ์ด้านล่าง", later: (n: number) => `อีก ${n} ข้อรอวันอื่น`, start: "ลองทำเลย", paste: "วางโค้ดผลลัพธ์จาก Claude", example: "โค้ดขึ้นต้นด้วย RESULT", add: "เพิ่มลงสมุด", bad: "โค้ดไม่ครบ กรุณาคัดลอกทั้งบรรทัด ตั้งแต่ RESULT จนจบ", twice: "คุณเพิ่มโค้ดนี้แล้ว", added: (r: number, w: number) => `เพิ่มแล้ว: ถูก ${r} ผิด ${w} ได้ปลา ${2 * r + w} ตัว`, finish: "เสร็จแล้ว", next: "วันถัดไป", back: "กลับไปที่สมุด", saved: "บันทึกไว้ในเครื่องนี้เท่านั้น" },
  my: { title: "အမှားမှတ်စုစာအုပ်", text: `မှားခဲ့တဲ့ မေးခွန်းတိုင်းကို ဒီမှာ သိမ်းထားပါတယ်။ သိသွားတဲ့အထိ ${STEPS.join("၊ ")} ရက်အကြာမှာ ပြန်ပေါ်လာပါမယ်။`, due: (n: number) => `ဒီနေ့ စမ်းဖို့ ${n} ခု`, none: "ဒီနေ့ စမ်းစရာ မရှိပါ။", empty: "မှတ်စုစာအုပ် အလွတ်ပါ။ လေ့ကျင့်ခန်းတစ်ခု ပြီးအောင်လုပ်၊ ကုဒ်ကို Claude ဆီပို့ပြီး ရလဒ်ကုဒ်ကို အောက်မှာ ထည့်ပါ။", later: (n: number) => `${n} ခု နောက်ရက်ကို စောင့်နေပါတယ်`, start: "အခု စမ်းမယ်", paste: "Claude ဆီက ရလဒ်ကုဒ်ကို ထည့်ပါ", example: "RESULT နဲ့ စပါတယ်။", add: "မှတ်စုထဲ ထည့်မယ်", bad: "ကုဒ် မပြည့်စုံပါ။ RESULT ကနေ အဆုံးအထိ တစ်ကြောင်းလုံး ကူးပါ။", twice: "ဒီကုဒ်ကို ထည့်ပြီးသားပါ။", added: (r: number, w: number) => `ထည့်ပြီးပါပြီ: ${r} ခု မှန်၊ ${w} ခု မှား။ ငါး ${2 * r + w} ကောင် ရပါတယ်။`, finish: "ပြီးပါပြီ", next: "နောက်ရက်", back: "မှတ်စုကို ပြန်သွားမယ်", saved: "ဒီစက်ထဲမှာပဲ သိမ်းထားပါတယ်။" },
};
const parts = sets.flatMap((set) => set.parts);
const idsOf = (id: string) => sets.find((set) => set.id === id)?.parts.flatMap((part) => part.questions.map((q) => q.id));

export function Mistakes() {
  const { locale, profile } = useStore();
  const t = LABELS[locale];
  const [progress, setProgress] = useSaved("mawlo-progress");
  const [code, setCode] = useState("");
  const [news, setNews] = useState("");
  const [crown, setCrown] = useState<string>();
  const [trying, setTrying] = useState<string[]>();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [done, setDone] = useState(false);
  const today = bangkokToday();
  const due = dueMistakes(progress, today);
  const waiting = Object.keys(progress.mistakes).length - due.length;

  const add = () => {
    const result = readResult(code, idsOf);
    if (!result) return setNews(t.bad);
    if (progress.used.includes(result.stamp)) return setNews(t.twice);
    const marks = result.marks.map((mark) => ({ ...mark, date: today }));
    const all = [...progress.marks, ...marks];
    setProgress({ ...progress, marks: all, mistakes: marks.reduce(applyMark, progress.mistakes), used: [...progress.used, result.stamp] });
    const right = marks.filter((mark) => mark.right).length;
    setNews(t.added(right, marks.length - right));
    setCode("");
    setCrown(lessons.find(({ pattern }) => levelOf(progress.marks, pattern) < 3 && levelOf(all, pattern) === 3)?.title[locale]);
  };

  if (trying && done) return (
    <div className="rounded-3xl bg-white p-6">
      <CodeBox code={`Mark REVIEW ${trying.filter((id) => answers[id]).map((id) => `${id}=${answers[id]}`).join(" ")}`} />
      <button type="button" className={`${buttonLight} mt-4`} onClick={() => setTrying(undefined)}>{t.back}</button>
    </div>
  );
  if (trying) return (
    <>
      <button type="button" className="min-h-11 font-semibold underline" onClick={() => setTrying(undefined)}>← {t.back}</button>
      <h1 className="font-cute text-3xl font-semibold">{t.due(trying.length)}</h1>
      <ol lang="en" className="mt-4 space-y-4">
        {trying.map((id, i) => {
          const part = parts.find((p) => p.questions.some((q) => q.id === id));
          if (!part) return null;
          return (
            <li key={id} className="space-y-2">
              <PartText part={part} />
              <Ask q={part.questions.find((q) => q.id === id)!} number={i + 1} answer={answers[id]} choose={(n) => setAnswers({ ...answers, [id]: n })} />
            </li>
          );
        })}
      </ol>
      <button type="button" disabled={!trying.some((id) => answers[id])} className={`${button} mt-4 w-full disabled:opacity-50`} onClick={() => { setDone(true); scrollTo(0, 0); }}>{t.finish}</button>
    </>
  );
  return (
    <>
      {crown && <Celebration buddy={profile?.study_buddy ?? "milo"} pattern={crown} locale={locale} close={() => setCrown(undefined)} />}
      <h1 className="font-cute text-3xl font-semibold">{t.title}</h1>
      <p className="mt-1 text-soft">{t.text}</p>
      <section className="mt-4 rounded-3xl bg-white p-6">
        <p className="font-cute text-2xl font-semibold">{due.length ? t.due(due.length) : t.none}</p>
        <p className="mt-1 text-soft">{waiting ? t.later(waiting) : due.length ? "" : t.empty}</p>
        {due.length > 0 && <button type="button" className={`${button} mt-4`} onClick={() => { setAnswers({}); setDone(false); setTrying(due.slice(0, 20)); scrollTo(0, 0); }}>{t.start}</button>}
      </section>
      <form className="mt-4 rounded-3xl bg-white p-6" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <label htmlFor="result" className="font-semibold">{t.paste}</label>
        <p id="result-help" className="text-sm text-soft">{t.example}</p>
        <input id="result" value={code} onChange={(e) => setCode(e.target.value)} aria-describedby="result-help" autoComplete="off" className={`${field} mt-2 font-mono`} />
        <button type="submit" className={`${buttonLight} mt-3`}>{t.add}</button>
        <p role="status" className="mt-2 font-semibold">{news}</p>
      </form>
      <p className="mt-4 text-sm text-soft">{t.saved}</p>
    </>
  );
}

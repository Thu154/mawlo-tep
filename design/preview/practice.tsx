import { useEffect, useRef, useState } from "react";
import sets from "virtual:practice";
import { button, buttonLight } from "../../src/components/ui";
import { useStore } from "./fake/store";
import { Speak } from "./speech";

type Set = (typeof sets)[number];
type Part = Set["parts"][number];
type Question = Part["questions"][number];
type Mode = "list" | "cards";
const count = (set: Set) => set.parts.reduce((sum, part) => sum + part.questions.length, 0);
const box = "min-h-11 rounded-2xl border-2 px-3 py-2 text-left aria-pressed:border-teal-dark aria-pressed:bg-mint";

function ModeChoice({ mode, setMode }: { mode: Mode; setMode: (mode: Mode) => void }) {
  return (
    <div role="group" aria-label="Practice mode" className="mt-4 flex gap-2">
      {([["list", "List", "All questions on one page"], ["cards", "Flashcards", "One question at a time"]] as const).map(([value, name, text]) => (
        <button key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)} className={`${box} flex-1 border-line bg-white`}>
          <span className="block font-semibold">{name}</span>
          <span className="text-sm text-soft">{text}</span>
        </button>
      ))}
    </div>
  );
}

/** The running test is kept on this device, so a refresh does not lose it. */
type Running = { id: string; answers: Record<string, number>; endAt: number };
const readRunning = (): Running | null => {
  try { return JSON.parse(localStorage.getItem("mawlo-test") ?? "null"); } catch { return null; }
};
const keepRunning = (running: Running | null) => {
  try { localStorage.setItem("mawlo-test", JSON.stringify(running)); } catch { /* The test still works without it. */ }
};

const PROBLEMS = {
  en: { report: "Report a problem", thanks: "Added to your code", types: { "two-answers": "More than one answer is possible", "wrong": "Something looks wrong", "unclear": "It is hard to understand", "typo": "Spelling mistake" } },
  th: { report: "แจ้งปัญหา", thanks: "เพิ่มลงในโค้ดของคุณแล้ว", types: { "two-answers": "ตอบได้มากกว่าหนึ่งข้อ", "wrong": "มีบางอย่างดูผิด", "unclear": "เข้าใจยาก", "typo": "สะกดผิด" } },
  my: { report: "ပြဿနာ တိုင်ကြားမယ်", thanks: "သင့်ကုဒ်ထဲ ထည့်ပြီးပါပြီ", types: { "two-answers": "အဖြေ တစ်ခုထက်ပို ဖြစ်နိုင်တယ်", "wrong": "တစ်ခုခု မှားနေပုံရတယ်", "unclear": "နားလည်ရ ခက်တယ်", "typo": "စာလုံးပေါင်း မှားတယ်" } },
};
/** Problems the student reported since the last code was made. */
const reports = new Map<string, string>();

export function CodeBox({ code }: { code: string }) {
  const [copied, setCopied] = useState<boolean>();
  const field = useRef<HTMLInputElement>(null);
  const [full] = useState(() => (reports.size ? `${code} | Report ${[...reports].map(([id, type]) => `${id} ${type}`).join(", ")}` : code));
  return (
    <div lang="en">
      <p className="text-lg">Copy this code and send it to Claude in our chat to get your score, the explanations and a result code for your mistake notebook.</p>
      <input ref={field} readOnly aria-label="Your answer code" value={full} onFocus={(e) => e.target.select()} className="mt-4 min-h-12 w-full rounded-2xl border-2 border-line px-3 font-mono" />
      <button type="button" className={`${button} mt-4`} onClick={async () => {
        field.current?.select();
        setCopied(await navigator.clipboard.writeText(full).then(() => true, () => false));
      }}>Copy code</button>
      <p role="status" className="mt-2">{copied === true ? "Copied!" : copied === false ? "Please copy the selected code yourself." : ""}</p>
    </div>
  );
}

export function PartText({ part }: { part: Part }) {
  if (!part.paragraphs && !part.script) return null;
  // Listening starts with the words hidden, so the student can listen first.
  return (
    <div className="rounded-3xl bg-mint/60 p-5 text-lg">
    {part.script && <div className="mb-3"><Speak lines={part.script} slower /></div>}
    <details open={!part.script}>
      <summary className="cursor-pointer font-cute text-xl font-semibold">{part.title}{part.script && <span className="font-body text-base font-normal"> (show the words)</span>}</summary>
      {part.paragraphs?.map((text) => <p key={text} className="mt-3">{text}</p>)}
      {part.script?.map((line) => <p key={line.text} className="mt-3"><strong>{line.speaker}:</strong> {line.text}</p>)}
    </details>
    </div>
  );
}

export function Ask({ q, number, answer, choose }: { q: Question; number: number; answer?: number; choose: (n: number) => void }) {
  const { locale } = useStore();
  const problem = PROBLEMS[locale];
  const [sent, setSent] = useState(() => reports.get(q.id));
  const writing = q.prompt.includes("[");
  let n = 0;
  return (
    <div className="rounded-3xl bg-white p-5">
      <p className="text-sm font-semibold text-soft">Question {number}</p>
      <p className="mt-1 text-lg leading-loose">
        {writing
          ? q.prompt.split(/(\[.+?\])/).map((bit, i) => bit.startsWith("[")
            ? <span key={i} className="underline decoration-2 underline-offset-4">{bit.slice(1, -1)}<sub className="ml-0.5 font-semibold">{++n}</sub></span>
            : bit)
          : /^\(\d+\)$/.test(q.prompt) ? `Which answer fits gap ${q.prompt}?` : q.prompt}
      </p>
      <div role="group" aria-label={`Answers for question ${number}`} className="mt-3 grid gap-2 sm:grid-cols-2">
        {q.choices.map((text, i) => (
          <button key={i} type="button" aria-pressed={answer === i + 1} onClick={() => choose(i + 1)} className={`${box} border-line`}>
            <strong className="mr-2">{i + 1}</strong>{text}
          </button>
        ))}
      </div>
      <details lang={locale} className="mt-2 text-sm">
        <summary className="flex min-h-11 w-max cursor-pointer items-center text-soft underline underline-offset-4">{problem.report}</summary>
        <div role="group" aria-label={problem.report} className="flex flex-wrap gap-2">
          {Object.entries(problem.types).map(([type, text]) => (
            <button key={type} type="button" aria-pressed={sent === type} className={`${box} border-line`} onClick={() => {
              if (sent === type) reports.delete(q.id); else reports.set(q.id, type);
              setSent(reports.get(q.id));
            }}>{text}</button>
          ))}
        </div>
        <p role="status" className="mt-1">{sent ? problem.thanks : ""}</p>
      </details>
    </div>
  );
}

function Test({ set, close: leave, mode, setMode }: { set: Set; close: () => void; mode: Mode; setMode: (mode: Mode) => void }) {
  const [saved] = useState(() => { const running = readRunning(); return running?.id === set.id ? running : null; });
  const [answers, setAnswers] = useState(() => saved?.answers ?? {});
  const [done, setDone] = useState(false);
  // The timed mock test: null until the student starts, 0 for no timer, otherwise the end time.
  const [endAt, setEndAt] = useState<number | null>(saved ? saved.endAt : set.minutes ? null : 0);
  const [left, setLeft] = useState((set.minutes ?? 0) * 60);
  const close = () => { keepRunning(null); reports.clear(); leave(); };
  useEffect(() => {
    if (endAt !== null && (endAt || Object.keys(answers).length)) keepRunning({ id: set.id, answers, endAt });
  }, [set, answers, endAt]);
  const [card, setCard] = useState(0);
  const cardTop = useRef<HTMLDivElement>(null);
  const questions = set.parts.flatMap((part) => part.questions);
  const answered = Object.keys(answers).length;
  const code = `Mark ${set.id} ${questions.map((q) => answers[q.id] ?? "-").join("")}`;
  useEffect(() => { scrollTo(0, 0); }, [done, endAt]);
  useEffect(() => {
    if (!endAt) return;
    const timer = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setLeft(seconds);
      if (seconds === 0) {
        clearInterval(timer);
        setDone(true);
      }
    }, 250);
    return () => clearInterval(timer);
  }, [endAt]);
  const timeUp = !!endAt && left === 0;
  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;

  if (endAt === null) return (
    <div className="rounded-3xl bg-white p-6">
      <h1 className="font-cute text-3xl font-semibold">{set.section}: {set.title}</h1>
      <p className="mt-2 text-lg"><strong>{questions.length} questions, {set.minutes} minutes</strong>, like the real section.</p>
      <ul className="mt-3 list-disc space-y-1 pl-6">
        <li>The clock starts when you press the button and cannot be paused.</li>
        <li>There are no answers or hints until the end.</li>
        <li>When the time is up, the test closes by itself and keeps your answers.</li>
        <li>Your answers are saved on this device, but the clock keeps running if you leave.</li>
      </ul>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" className={button} onClick={() => setEndAt(Date.now() + set.minutes! * 60_000)}>Start the clock</button>
        <button type="button" className={buttonLight} onClick={() => setEndAt(0)}>Practise without a clock</button>
        <button type="button" className="min-h-11 px-3 font-semibold underline" onClick={close}>Back to all sets</button>
      </div>
    </div>
  );

  if (done) return (
    <div className="rounded-3xl bg-white p-6">
      <h1 className="font-cute text-3xl font-semibold">{timeUp ? "Time is up!" : "Finished!"}</h1>
      <p className="mt-2 mb-1 text-lg font-semibold">You answered {answered} of {questions.length}.</p>
      <CodeBox code={code} />
      <div className="mt-4 flex flex-wrap gap-3">
        {!timeUp && <button type="button" className="min-h-11 px-3 font-semibold underline" onClick={() => setDone(false)}>Go back and change answers{endAt ? ` (${clock} left)` : ""}</button>}
        <button type="button" className="min-h-11 px-3 font-semibold underline" onClick={close}>Choose another set</button>
      </div>
    </div>
  );

  const ask = (q: Question) => (
    <Ask key={q.id} q={q} number={questions.indexOf(q) + 1} answer={answers[q.id]} choose={(n) => setAnswers({ ...answers, [q.id]: n })} />
  );
  const current = questions[card];
  const currentPart = set.parts.find((part) => part.questions.includes(current))!;
  const move = (to: number) => {
    setCard(to);
    cardTop.current?.scrollIntoView();
  };
  return (
    <>
      <button type="button" className="min-h-11 font-semibold underline" onClick={close}>← All sets (clears your answers)</button>
      <h1 className="font-cute text-3xl font-semibold">{set.section}: {set.title}</h1>
      <p className="mt-1 text-soft">
        {count(set)} questions{set.minutes ? `, ${set.minutes} minutes in the real test` : ""}.
        {set.section === "Writing" && " Choose the part that is wrong."}
        {set.section === "Listening" && " Press Listen first, and open the words only if you need them. The voice comes from your device and can sound like a robot. The real test uses recorded speakers."}
      </p>
      <ModeChoice mode={mode} setMode={setMode} />
      {mode === "list" ? set.parts.map((part, i) => (
        <section key={i} className="mt-6">
          <PartText part={part} />
          <ol className="mt-3 space-y-3">{part.questions.map((q) => <li key={q.id}>{ask(q)}</li>)}</ol>
        </section>
      )) : (
        <div ref={cardTop} className="mt-6 scroll-mt-4 space-y-3">
          <PartText key={set.parts.indexOf(currentPart)} part={currentPart} />
          {ask(current)}
          <div className="flex items-center justify-between gap-3">
            <button type="button" className={buttonLight} disabled={card === 0} onClick={() => move(card - 1)}>Back</button>
            <p role="status" className="font-semibold">{card + 1} of {questions.length}</p>
            <button type="button" className={buttonLight} disabled={card === questions.length - 1} onClick={() => move(card + 1)}>Next</button>
          </div>
        </div>
      )}
      <div className="sticky bottom-0 mt-6 flex items-center justify-between gap-3 rounded-t-3xl bg-white p-4 shadow-lg">
        <p className="font-semibold">
          {endAt ? <span role="timer" className={`block font-cute text-2xl leading-tight ${left <= 300 ? "text-alert" : ""}`}>{clock}</span> : null}
          {answered} of {questions.length} answered
          {endAt ? <span role="status" className="sr-only">{left <= 60 ? "1 minute left" : left <= 300 ? "5 minutes left" : ""}</span> : null}
        </p>
        <button type="button" className={button} onClick={() => setDone(true)}>Finish</button>
      </div>
    </>
  );
}

export function Practice({ first }: { first: string | null }) {
  const [set, setSet] = useState<Set | undefined>(() => sets.find((s) => s.id === first));
  const [mode, setMode] = useState<Mode>("list");
  const running = set ? null : sets.find((s) => s.id === readRunning()?.id);
  useEffect(() => { scrollTo(0, 0); }, [set]);
  return (
    <div lang="en">
      {set ? <Test key={set.id} set={set} mode={mode} setMode={setMode} close={() => setSet(undefined)} /> : (
        <>
          <h1 className="font-cute text-3xl font-semibold">Practise (draft questions)</h1>
          <p className="mt-1 text-soft">The answers are not in this page. When you finish, you get a code to send to Claude for marking.</p>
          {running && <button type="button" className={`${button} mt-4 w-full`} onClick={() => setSet(running)}>Continue your last test: {running.section}, {running.title}</button>}
          <ModeChoice mode={mode} setMode={setMode} />
          {["Writing", "Reading", "Listening"].map((section) => (
            <section key={section} className="mt-6">
              <h2 className="font-cute text-2xl font-semibold">{section}</h2>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {sets.filter((s) => s.section === section).map((s) => (
                  <button key={s.id} type="button" onClick={() => setSet(s)} className={`${box} border-transparent bg-white`}>
                    <span className="block font-semibold">{s.title}</span>
                    <span className="text-sm text-soft">{count(s)} questions{s.minutes ? `, ${s.minutes} minutes` : ""}</span>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import sets from "virtual:practice";
import { button, buttonLight } from "../../src/components/ui";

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

function PartText({ part }: { part: Part }) {
  if (!part.paragraphs && !part.script) return null;
  return (
    <details open className="rounded-3xl bg-mint/60 p-5 text-lg">
      <summary className="cursor-pointer font-cute text-xl font-semibold">{part.title}</summary>
      {part.paragraphs?.map((text) => <p key={text} className="mt-3">{text}</p>)}
      {part.script?.map((line) => <p key={line.text} className="mt-3"><strong>{line.speaker}:</strong> {line.text}</p>)}
    </details>
  );
}

function Ask({ q, number, answer, choose }: { q: Question; number: number; answer?: number; choose: (n: number) => void }) {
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
    </div>
  );
}

function Test({ set, close, mode, setMode }: { set: Set; close: () => void; mode: Mode; setMode: (mode: Mode) => void }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState<boolean>();
  const [card, setCard] = useState(0);
  const cardTop = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const questions = set.parts.flatMap((part) => part.questions);
  const answered = Object.keys(answers).length;
  const code = `Mark ${set.id} ${questions.map((q) => answers[q.id] ?? "-").join("")}`;
  useEffect(() => { scrollTo(0, 0); }, [done]);

  if (done) return (
    <div className="rounded-3xl bg-white p-6">
      <h1 className="font-cute text-3xl font-semibold">Finished!</h1>
      <p className="mt-2 text-lg">You answered {answered} of {questions.length}. Copy this code and send it to Claude in our chat to get your score and explanations.</p>
      <input ref={field} readOnly aria-label="Your answer code" value={code} onFocus={(e) => e.target.select()} className="mt-4 min-h-12 w-full rounded-2xl border-2 border-line px-3 font-mono" />
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className={button} onClick={async () => {
          field.current?.select();
          setCopied(await navigator.clipboard.writeText(code).then(() => true, () => false));
        }}>Copy code</button>
        <button type="button" className="min-h-11 px-3 font-semibold underline" onClick={() => setDone(false)}>Go back and change answers</button>
        <button type="button" className="min-h-11 px-3 font-semibold underline" onClick={close}>Choose another set</button>
      </div>
      <p role="status" className="mt-2">{copied === true ? "Copied!" : copied === false ? "Please copy the selected code yourself." : ""}</p>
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
        {count(set)} questions{set.minutes ? `, ${set.minutes} minutes in the real test (use your own timer)` : ""}.
        {set.section === "Writing" && " Choose the part that is wrong."}
        {set.section === "Listening" && " Read the script. The real test has audio and no script, so this does not train your ears."}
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
        <p className="font-semibold">{answered} of {questions.length} answered</p>
        <button type="button" className={button} onClick={() => setDone(true)}>Finish</button>
      </div>
    </>
  );
}

export function Practice() {
  const [set, setSet] = useState<Set>();
  const [mode, setMode] = useState<Mode>("list");
  useEffect(() => { scrollTo(0, 0); }, [set]);
  return (
    <div lang="en">
      {set ? <Test key={set.id} set={set} mode={mode} setMode={setMode} close={() => setSet(undefined)} /> : (
        <>
          <h1 className="font-cute text-3xl font-semibold">Practise (draft questions)</h1>
          <p className="mt-1 text-soft">The answers are not in this page. When you finish, you get a code to send to Claude for marking.</p>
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

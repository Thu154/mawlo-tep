import { useEffect, useRef, useState } from "react";
import idioms from "../../content/idioms.json";
import academic from "../../content/words.json";
import { button, buttonLight } from "../../src/components/ui";
import { bangkokToday, useSaved } from "./fake/progress";
import { useStore } from "./fake/store";
import { Speak } from "./speech";

const SIZE = 10;
const LISTS = { words: academic, idioms };
const LABELS = {
  en: { title: "Words and idioms", kinds: { words: "Words", idioms: "Idioms" }, text: { words: "100 useful academic words for Reading, in groups of 10.", idioms: "40 common idioms, in groups of 10. They help most with conversations in Listening." }, known: (n: number, all: number) => `You know ${n} of ${all}`, group: "Group", turn: "Turn the card over", know: "I know it", again: "Show me again", done: "Group finished!", left: (n: number) => `${n} cards left in this group`, restart: "Practise this group again", back: "All groups", note: "Our own list, not an official CU-TEP list. The Thai and Burmese meanings still need checking by a person.", saved: "Saved only on this device." },
  th: { title: "คำศัพท์และสำนวน", kinds: { words: "คำศัพท์", idioms: "สำนวน" }, text: { words: "คำศัพท์วิชาการ 100 คำที่มีประโยชน์สำหรับ Reading แบ่งเป็นกลุ่มละ 10 คำ", idioms: "สำนวนที่พบบ่อย 40 สำนวน กลุ่มละ 10 สำนวน ช่วยเรื่องบทสนทนาใน Listening มากที่สุด" }, known: (n: number, all: number) => `คุณรู้แล้ว ${n} จาก ${all}`, group: "กลุ่ม", turn: "พลิกการ์ด", know: "รู้แล้ว", again: "ขอดูอีกครั้ง", done: "จบกลุ่มแล้ว!", left: (n: number) => `เหลืออีก ${n} ใบในกลุ่มนี้`, restart: "ฝึกกลุ่มนี้อีกครั้ง", back: "ทุกกลุ่ม", note: "เป็นรายการที่เราเลือกเอง ไม่ใช่รายการทางการของ CU-TEP ความหมายภาษาไทยและพม่ายังต้องให้คนตรวจ", saved: "บันทึกไว้ในเครื่องนี้เท่านั้น" },
  my: { title: "စကားလုံးနဲ့ အီဒီယမ်များ", kinds: { words: "စကားလုံးများ", idioms: "အီဒီယမ်များ" }, text: { words: "Reading အတွက် အသုံးဝင်တဲ့ ပညာရေးသုံး စကားလုံး 100၊ တစ်စုကို 10 လုံး။", idioms: "အသုံးများတဲ့ အီဒီယမ် 40၊ တစ်စုကို 10 ခု။ Listening ထဲက စကားပြောတွေအတွက် အထောက်အကူ အများဆုံးပါ။" }, known: (n: number, all: number) => `${all} ခုမှာ ${n} ခု သိပြီးပါပြီ`, group: "အစု", turn: "ကတ်ကို လှန်မယ်", know: "သိပြီ", again: "ထပ်ပြပါ", done: "ဒီအစု ပြီးပါပြီ!", left: (n: number) => `ဒီအစုမှာ ကတ် ${n} ခု ကျန်သေးတယ်`, restart: "ဒီအစုကို ထပ်လေ့ကျင့်မယ်", back: "အစုအားလုံး", note: "ကိုယ်တိုင်ရွေးထားတဲ့စာရင်းပါ။ CU-TEP တရားဝင်စာရင်း မဟုတ်ပါ။ ထိုင်းနဲ့ မြန်မာအဓိပ္ပာယ်တွေကို လူတစ်ယောက်က စစ်ဖို့ လိုပါသေးတယ်။", saved: "ဒီစက်ထဲမှာပဲ သိမ်းထားပါတယ်။" },
};

export function Words() {
  const { locale } = useStore();
  const t = LABELS[locale];
  const [kind, setKind] = useState<keyof typeof LISTS>("words");
  const words = LISTS[kind];
  const groups = Array.from({ length: words.length / SIZE }, (_, i) => words.slice(i * SIZE, (i + 1) * SIZE));
  const [known, setKnown] = useSaved("mawlo-words");
  const [days, setDays] = useSaved("mawlo-word-days");
  const [group, setGroup] = useState<number>();
  const [queue, setQueue] = useState<string[]>([]);
  const [turned, setTurned] = useState(false);
  const main = useRef<HTMLButtonElement>(null);
  // Keeps the keyboard on the card's main button when the card changes.
  const moved = useRef(false);
  useEffect(() => { if (moved.current) main.current?.focus(); }, [queue, turned]);

  const start = (n: number, all: boolean) => {
    moved.current = false;
    setGroup(n);
    setTurned(false);
    setQueue(groups[n].map((w) => w.word).filter((w) => all || !known.includes(w)));
  };
  const next = (knows: boolean) => {
    const [now, ...rest] = queue;
    moved.current = true;
    if (knows && !known.includes(now)) {
      setKnown([...known, now]);
      setDays({ ...days, [now]: bangkokToday() });
    }
    if (!knows && known.includes(now)) setKnown(known.filter((w) => w !== now));
    setTurned(false);
    setQueue(knows ? rest : [...rest, now]);
  };
  const word = words.find((w) => w.word === queue[0]);

  if (group === undefined) return (
    <>
      <h1 className="font-cute text-3xl font-semibold">{t.title}</h1>
      <div role="group" aria-label={t.title} className="mt-4 flex gap-2">
        {(["words", "idioms"] as const).map((k) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className="min-h-12 flex-1 rounded-2xl border-2 border-line bg-white px-3 font-cute text-lg font-semibold aria-pressed:border-teal-dark aria-pressed:bg-mint">{t.kinds[k]}</button>
        ))}
      </div>
      <p className="mt-3 text-soft">{t.text[kind]}</p>
      <p className="mt-2 font-cute text-xl">{t.known(words.filter((w) => known.includes(w.word)).length, words.length)}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {groups.map((list, i) => {
          const n = list.filter((w) => known.includes(w.word)).length;
          return (
            <button key={i} type="button" onClick={() => start(i, n === SIZE)} className="rounded-2xl bg-white p-4 text-left hover:bg-mint">
              <span className="flex justify-between gap-3 font-semibold"><span>{t.group} {i + 1}</span><span>{n}/{SIZE}</span></span>
              <span aria-hidden className="mt-2 block h-2.5 overflow-hidden rounded-full bg-mint"><span className="block h-full bg-teal" style={{ width: `${n * 10}%` }} /></span>
              <span lang="en" className="mt-2 block text-sm text-soft">{list[0].word}, {list[1].word}…</span>
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-sm text-soft">{t.note} {t.saved}</p>
    </>
  );
  return (
    <>
      <button type="button" className="min-h-11 font-semibold underline" onClick={() => setGroup(undefined)}>← {t.back}</button>
      <h1 className="font-cute text-3xl font-semibold">{t.group} {group + 1}</h1>
      {!word ? (
        <div className="mt-4 rounded-3xl bg-white p-6 text-center">
          <p role="status" className="font-cute text-2xl font-semibold">{t.done}</p>
          <button ref={main} type="button" className={`${buttonLight} mt-4`} onClick={() => start(group, true)}>{t.restart}</button>
        </div>
      ) : (
        <>
          <p role="status" className="mt-1 text-soft">{t.left(queue.length)}</p>
          <div className="mt-3 flex min-h-88 flex-col rounded-3xl bg-white p-6 text-center">
            <div className="my-auto">
              <p lang="en" className={`font-cute font-semibold ${kind === "idioms" ? "text-3xl" : "text-4xl"}`}>{word.word}</p>
              <p lang="en" className="text-soft">{word.type}</p>
              <div className="mt-2"><Speak text={word.word} /></div>
              {turned && (
                <div aria-live="polite" className="mt-4 space-y-2 text-lg">
                  <p lang="en">{word.meaning}</p>
                  {locale !== "my" && <p lang="th" className="font-semibold">{word.th}</p>}
                  {locale !== "th" && <p lang="my" className="font-semibold">{word.my}</p>}
                  <p lang="en" className="rounded-2xl bg-mint/60 px-4 py-2">{word.example}</p>
                </div>
              )}
            </div>
            {!turned ? <button ref={main} type="button" className={`${button} mt-5 w-full`} onClick={() => { moved.current = true; setTurned(true); }}>{t.turn}</button> : (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button type="button" className={`${buttonLight} w-full`} onClick={() => next(false)}>{t.again}</button>
                <button ref={main} type="button" className={`${button} w-full`} onClick={() => next(true)}>{t.know}</button>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}

import { useEffect, useState } from "react";
import { useStore } from "./fake/store";

type Line = { speaker?: string; text: string };
const LABELS = {
  en: { play: "Listen", stop: "Stop", slow: "Slower", none: "This device has no English voice." },
  th: { play: "ฟัง", stop: "หยุด", slow: "ช้าลง", none: "เครื่องนี้ไม่มีเสียงภาษาอังกฤษ" },
  my: { play: "နားထောင်မယ်", stop: "ရပ်မယ်", slow: "ဖြည်းဖြည်း", none: "ဒီစက်မှာ အင်္ဂလိပ်အသံ မရှိပါ။" },
};
const WOMAN = /female|woman|samantha|zira|jenny|aria|karen|moira|tessa|susan|hazel|libby|sonia|ava|allison/i;
const MAN = /\bmale|\bman\b|daniel|david|\bguy\b|mark|alex|fred|george|ryan|rishi|aaron|tom\b/i;

/** Voices already on the device come first, so the text does not leave it. */
function voiceFor(speaker?: string) {
  const all = speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en"));
  const english = all.some((v) => v.localService) ? all.filter((v) => v.localService) : all;
  const wanted = speaker && (/^(man|male)/i.test(speaker) ? MAN : WOMAN);
  const match = wanted && english.find((v) => wanted.test(v.name));
  return { voice: match || english.find((v) => v.lang.startsWith("en-US")) || english[0], sure: !!match };
}

/** Reads English text aloud with the device's own voice. Each speaker gets a different voice or pitch. */
export function Speak({ text, lines = [{ text: text! }], slower = false }: { text?: string; lines?: Line[]; slower?: boolean }) {
  const { locale } = useStore();
  const words = LABELS[locale];
  const [playing, setPlaying] = useState(false);
  const [none, setNone] = useState(false);
  const [slow, setSlow] = useState(false);
  const can = "speechSynthesis" in window;
  // Some browsers load their voices only after the first request.
  useEffect(() => {
    if (!can) return;
    speechSynthesis.getVoices();
    return () => speechSynthesis.cancel();
  }, [can, text]);

  const play = () => {
    if (!can || !speechSynthesis.getVoices().some((v) => v.lang.startsWith("en"))) return setNone(true);
    speechSynthesis.cancel();
    setNone(false);
    // Short pieces, because some browsers stop in the middle of long ones.
    const parts = lines.flatMap(({ speaker, text }) => text.replace(/\b(Dr|Mr|Mrs|Ms)\./g, "$1").split(/(?<=[.!?])\s+/).map((bit) => ({ speaker, bit })));
    parts.forEach(({ speaker, bit }, i) => {
      const say = new SpeechSynthesisUtterance(bit);
      const { voice, sure } = voiceFor(speaker);
      say.voice = voice;
      say.lang = voice.lang;
      say.rate = slow ? 0.75 : 0.95;
      if (speaker && !sure) say.pitch = /^(man|male)/i.test(speaker) ? 0.7 : 1.2;
      if (i === parts.length - 1) say.onend = () => setPlaying(false);
      say.onerror = () => setPlaying(false);
      speechSynthesis.speak(say);
    });
    setPlaying(true);
  };
  const look = "inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-teal px-4 font-semibold text-teal hover:bg-mint aria-pressed:bg-mint";
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button type="button" className={look} onClick={() => { if (playing) { speechSynthesis.cancel(); setPlaying(false); } else play(); }}>
        <svg aria-hidden viewBox="0 0 20 20" className="size-4" fill="currentColor">{playing ? <path d="M4 4h12v12H4z" /> : <path d="M5 3l12 7-12 7z" />}</svg>
        {playing ? words.stop : words.play}
      </button>
      {slower && <button type="button" aria-pressed={slow} disabled={playing} className={`${look} disabled:opacity-50`} onClick={() => setSlow(!slow)}>{words.slow}</button>}
      <span role="status" className="text-sm">{none ? words.none : ""}</span>
    </span>
  );
}

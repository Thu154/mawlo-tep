// Groups the draft questions into practice sets. The preview removes the answers from these; mark.mjs uses them.
import { readFileSync } from "node:fs";

const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));

export function getSets() {
  const writing = read("./questions.json");
  const titles = Object.fromEntries(read("./lessons.json").map((l) => [l.pattern, l.title.en]));
  const patterns = [...new Set(writing.map((q) => q.pattern))];
  const pick = (number, list) => list.map((p) => writing.find((q) => q.id === `${p}-${number}`));
  // Three mock tests of 30 questions. No question is in two of them, and each has every pattern.
  const mocks = {
    "WRITING-30": [...pick("010", patterns), ...pick("009", patterns.slice(0, 12))],
    "WRITING-30-B": [...pick("008", patterns), ...pick("009", patterns.slice(12)), ...pick("007", patterns.slice(0, 6))],
    "WRITING-30-C": [...pick("006", patterns), ...pick("007", patterns.slice(6))],
  };
  const sets = [
    ...Object.entries(mocks).map(([id, mock], n) => (
      { id, section: "Writing", title: `Mock test ${n + 1}`, minutes: 30, parts: [{ questions: mock.map((_, i) => mock[(i * 7) % 30]) }] }
    )),
    ...patterns.map((p) => ({ id: p, section: "Writing", title: titles[p], minutes: null, parts: [{ questions: writing.filter((q) => q.pattern === p) }] })),
  ];
  for (const [section, file] of [["Reading", "./reading.json"], ["Listening", "./listening.json"]]) {
    const all = read(file);
    const exam = all.find((s) => s.kind === "exam");
    sets.push({ id: `${section.toUpperCase()}-FULL`, section, title: "Full section", minutes: exam.minutes, parts: exam.parts });
    const shorts = section === "Listening" ? exam.parts.filter((p) => p.type === "short") : [];
    if (shorts.length) sets.push({ id: "LISTEN-SHORT", section, title: "Short dialogues", minutes: null, parts: shorts });
    for (const part of all.flatMap((s) => s.parts)) {
      if (!shorts.includes(part)) sets.push({ id: part.id, section, title: part.title, minutes: null, parts: [part] });
    }
  }
  return sets;
}

/** The same sets with everything that could give an answer away left out. */
export const withoutAnswers = (sets) => sets.map((set) => ({
  ...set,
  parts: set.parts.map(({ type, title, paragraphs, script, questions }) => ({
    type, title, paragraphs, script,
    questions: questions.map(({ id, prompt, choices }) => ({ id, prompt, choices: choices.map((c) => c.text) })),
  })),
}));

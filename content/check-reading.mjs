// Checks reading.json with plain code. Run: node content/check-reading.mjs
import { readFileSync } from "node:fs";

const sets = JSON.parse(readFileSync(new URL("./reading.json", import.meta.url), "utf8"));
const errors = [];
const ids = new Set();
const positions = [0, 0, 0, 0];
let total = 0;
let longest = 0;
let textQuestions = 0;

for (const set of sets) {
  const questions = set.parts.flatMap((part) => part.questions);
  total += questions.length;
  // An exam set must have 15 cloze, 5 short-text and 40 long-text questions.
  if (!["exam", "extra"].includes(set.kind)) errors.push(`${set.id}: kind must be exam or extra`);
  if (set.kind === "exam") {
    for (const [type, expected] of Object.entries({ cloze: 15, short: 5, long: 40 })) {
      const found = set.parts.filter((part) => part.type === type).flatMap((part) => part.questions).length;
      if (found !== expected) errors.push(`${set.id}: expected ${expected} ${type} questions, found ${found}`);
    }
  }
  for (const part of set.parts) {
    const text = part.paragraphs.join(" ");
    if (part.type === "cloze") {
      const blanks = [...text.matchAll(/\((\d+)\)/g)].map((m) => Number(m[1]));
      if (blanks.join() !== part.questions.map((_, i) => i + 1).join()) errors.push(`${part.id}: blanks and questions do not match`);
    }
    for (const q of part.questions) {
      const fail = (message) => errors.push(`${q.id}: ${message}`);
      if (ids.has(q.id)) fail("duplicate id");
      ids.add(q.id);
      if (!q.prompt?.trim()) fail("missing question");
      if (q.choices.length !== 4 || q.choices.some((c, i) => c.position !== i + 1 || !c.text.trim())) fail("must have 4 choices");
      if (new Set(q.choices.map((c) => c.text.toLowerCase())).size !== 4) fail("two choices are the same");
      if (![1, 2, 3, 4].includes(q.correct_position)) fail("correct_position must be 1 to 4");
      else positions[q.correct_position - 1]++;
      if (part.type !== "cloze") {
        textQuestions++;
        const lengths = q.choices.map((c) => c.text.length);
        const right = lengths[q.correct_position - 1];
        if (lengths.filter((length) => length >= right).length === 1) longest++;
      }
      // Every answer must point to words that are really in the text.
      if (part.type !== "cloze" && !(q.evidence && text.includes(q.evidence))) fail("evidence is not in the text");
      if (!q.explanation?.en?.trim()) fail("missing English explanation");
      if (!["draft", "published"].includes(q.status)) fail("wrong status");
    }
  }
}

console.log(`Reading sets: ${sets.length}, questions: ${total}`);
console.log(`Correct answers at positions 1-4: ${positions.join(", ")}`);
console.log(`The right answer is the longest choice in ${longest} of ${textQuestions}`);
// By chance this is about 1 in 4. More than 1 in 3 would let students guess.
if (longest > textQuestions / 3) errors.push("the right answer is the longest choice too often");
if (errors.length) {
  console.error(`FAILED\n${errors.join("\n")}`);
  process.exit(1);
}
console.log("PASSED");

// Marks a code copied from the preview. Run: node content/mark.mjs WORD_FORM 1234-12341
import { readFileSync } from "node:fs";
import { getSets } from "./sets.mjs";

const notes = JSON.parse(readFileSync(new URL("./choice-notes.json", import.meta.url), "utf8"));

const [id, answers = ""] = process.argv.slice(2);
const set = getSets().find((s) => s.id === id);
const questions = set?.parts.flatMap((part) => part.questions) ?? [];
if (!set || answers.length !== questions.length || /[^1-4-]/.test(answers)) {
  console.error(set ? `${id} needs ${questions.length} answers (1 to 4, or - for skipped)` : `Unknown set: ${id}`);
  process.exit(1);
}
const right = questions.filter((q, i) => Number(answers[i]) === q.correct_position).length;
const skipped = [...answers].filter((a) => a === "-").length;
console.log(`${id}: ${right} right, ${questions.length - right - skipped} wrong, ${skipped} skipped, of ${questions.length}`);
// Like a textbook answer key: the reason for every choice, right or wrong.
questions.forEach((q, i) => {
  if (answers[i] === "-") return console.log(`\n${i + 1}. ${q.id}: skipped, so the answer stays hidden`);
  if (Number(answers[i]) === q.correct_position) return;
  console.log(`\n${i + 1}. ${q.id}: ${q.prompt}\n   You chose ${answers[i]}.`);
  for (const { position, text } of q.choices) {
    const answer = position === q.correct_position;
    const fix = answer && q.correction !== undefined ? ` -> ${q.correction || "(remove it)"}` : "";
    console.log(`   ${answer ? "ANSWER" : "      "} ${position} ${text}${fix}: ${answer ? q.explanation.en : notes[q.id][position].en}`);
  }
});

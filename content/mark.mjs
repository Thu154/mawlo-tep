// Marks a code copied from the preview. Run: node content/mark.mjs WORD_FORM 1234-12341
// or, for the mistake notebook: node content/mark.mjs REVIEW TENSE-004=2 PRONOUN-002=1
// Add --lang th or --lang my for reasons in Thai or Burmese, where they exist.
import { readFileSync } from "node:fs";
import { getSets } from "./sets.mjs";

const notes = JSON.parse(readFileSync(new URL("./choice-notes.json", import.meta.url), "utf8"));
const args = process.argv.slice(2);
const at = args.indexOf("--lang");
const lang = at < 0 ? "en" : args.splice(at, 2)[1];
const end = args.indexOf("|");
const [id, ...rest] = end < 0 ? args : args.slice(0, end);
if (end >= 0) console.log(`Problems reported: ${args.slice(end + 1).join(" ")}`);

const stop = (message) => { console.error(message); process.exit(1); };
const sets = getSets();
let questions, answers;
if (id === "REVIEW") {
  const all = new Map(sets.flatMap((s) => s.parts).flatMap((p) => p.questions).map((q) => [q.id, q]));
  const pairs = rest.map((pair) => pair.split("="));
  questions = pairs.map(([q]) => all.get(q) ?? stop(`Unknown question: ${q}`));
  answers = pairs.map(([, a]) => a).join("");
} else {
  const set = sets.find((s) => s.id === id) ?? stop(`Unknown set: ${id}`);
  questions = set.parts.flatMap((part) => part.questions);
  answers = rest[0] ?? "";
}
if (!questions.length || answers.length !== questions.length || /[^1-4-]/.test(answers)) stop(`${id} needs ${questions.length} answers (1 to 4, or - for skipped)`);

const signs = questions.map((q, i) => (answers[i] === "-" ? "-" : Number(answers[i]) === q.correct_position ? "+" : "x"));
const number = (sign) => signs.filter((s) => s === sign).length;
console.log(`${id}: ${number("+")} right, ${number("x")} wrong, ${number("-")} skipped, of ${questions.length}`);
const body = id === "REVIEW" ? questions.map((q, i) => q.id + signs[i]).filter((s) => !s.endsWith("-")).join(" ") : signs.join("");
console.log(`Code for the mistake notebook:\nRESULT ${id} ${body} #${Date.now().toString(36)}`);

const say = (text) => text[lang] ?? text.en;
// Like a textbook answer key: the reason for every choice, right or wrong.
questions.forEach((q, i) => {
  if (signs[i] === "-") return console.log(`\n${i + 1}. ${q.id}: skipped, so the answer stays hidden`);
  if (signs[i] === "+") return;
  console.log(`\n${i + 1}. ${q.id}: ${q.prompt}\n   You chose ${answers[i]}.`);
  for (const { position, text } of q.choices) {
    const answer = position === q.correct_position;
    const fix = answer && q.correction !== undefined ? ` -> ${q.correction || "(remove it)"}` : "";
    console.log(`   ${answer ? "ANSWER" : "      "} ${position} ${text}${fix}: ${say(answer ? q.explanation : notes[q.id][position])}`);
  }
});

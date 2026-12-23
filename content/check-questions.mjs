// Checks questions.json with plain code. No AI, no packages.
// Run: node check-questions.mjs
import { readFileSync } from "node:fs";

const PATTERNS = ["WORD_FORM", "SV_AGREE", "TENSE", "PASSIVE", "GER_INF", "PARTICIPLE", "PRONOUN",
  "REL_CLAUSE", "DETERMINER", "PREPOSITION", "CONJUNCTION", "COMPARISON", "CONDITIONAL", "VERB_TYPE", "WORD_ORDER", "WORD_CHOICE",
  "SUBJUNCTIVE", "MODIFIER"];
const PER_PATTERN = 10;

const questions = JSON.parse(readFileSync(new URL("./questions.json", import.meta.url), "utf8"));
const errors = [];
const ids = new Set();
const prompts = new Set();
const positions = [0, 0, 0, 0];
const perPattern = Object.fromEntries(PATTERNS.map((p) => [p, 0]));

for (const q of questions) {
  const fail = (msg) => errors.push(`${q.id}: ${msg}`);
  if (ids.has(q.id)) fail("duplicate id");
  ids.add(q.id);
  if (prompts.has(q.prompt)) fail("duplicate sentence");
  prompts.add(q.prompt);

  if (!(q.pattern in perPattern)) fail(`unknown pattern ${q.pattern}`);
  else perPattern[q.pattern]++;
  if (![1, 2, 3].includes(q.difficulty)) fail("difficulty must be 1 to 3");

  const marked = [...q.prompt.matchAll(/\[(.+?)\]/g)].map((m) => m[1]);
  if (marked.length !== 4) fail("sentence must have 4 marked parts");
  if (q.choices.length !== 4) fail("must have 4 choices");
  q.choices.forEach((c, i) => {
    if (c.position !== i + 1 || c.text !== marked[i]) fail(`choice ${i + 1} does not match the sentence`);
  });

  if (![1, 2, 3, 4].includes(q.correct_position)) fail("correct_position must be 1 to 4");
  else {
    positions[q.correct_position - 1]++;
    if (marked[q.correct_position - 1] === q.correction) fail("correction is the same as the error");
    let i = 0;
    const fixed = q.prompt
      .replace(/\[(.+?)\]/g, (_, text) => (++i === q.correct_position ? q.correction : text))
      .replace(/ +/g, " ").replaceAll(" ,", ",");
    if (fixed !== q.corrected_sentence) fail("corrected_sentence does not match the answer key");
  }
  if (!q.explanation?.en?.trim()) fail("missing English explanation");
}

for (const [p, n] of Object.entries(perPattern)) {
  if (n !== PER_PATTERN) errors.push(`${p}: expected ${PER_PATTERN} questions, found ${n}`);
}

console.log(`Questions: ${questions.length}`);
console.log(`Correct answers at positions 1-4: ${positions.join(", ")}`);
if (errors.length) {
  console.error(`FAILED with ${errors.length} problem(s):\n${errors.join("\n")}`);
  process.exit(1);
}
console.log("PASSED");

// Checks lessons.json with plain code. Run: node content/check-lessons.mjs
import { readFileSync } from "node:fs";

const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
const lessons = read("./lessons.json");
const questions = read("./questions.json");
const errors = [];

const patterns = [...new Set(questions.map((q) => q.pattern))].sort();
if (lessons.map((l) => l.pattern).sort().join() !== patterns.join()) errors.push("each pattern needs exactly one lesson");

const plain = (text) => text.replace(/[[\]]/g, "").toLowerCase();
const used = new Set(questions.flatMap((q) => [plain(q.prompt), plain(q.corrected_sentence)]));

lessons.forEach((lesson, i) => {
  const fail = (message) => errors.push(`${lesson.pattern}: ${message}`);
  if (lesson.order !== i + 1) fail("wrong order");
  const texts = { title: lesson.title, idea: lesson.idea, tip: lesson.tip };
  lesson.rules.forEach((rule, n) => {
    texts[`rule ${n + 1}`] = rule.text;
    if (!rule.wrong || !rule.right || rule.wrong === rule.right) fail(`rule ${n + 1} needs a wrong and a right example`);
    if (used.has(plain(rule.wrong)) || used.has(plain(rule.right))) fail(`rule ${n + 1} gives away a practice question`);
  });
  if (lesson.rules.length < 3) fail("needs at least 3 rules");
  for (const [name, text] of Object.entries(texts)) {
    for (const locale of ["en", "th", "my"]) if (!text[locale]?.trim()) fail(`${name} is missing ${locale}`);
    if (/[\u0E00-\u0E7F]/.test(text.en + text.my) || /[\u1000-\u109F]/.test(text.en + text.th)) fail(`${name} mixes languages`);
  }
});

console.log(`Lessons: ${lessons.length}`);
if (errors.length) {
  console.error(`FAILED\n${errors.join("\n")}`);
  process.exit(1);
}
console.log("PASSED");

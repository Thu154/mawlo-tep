// Checks that every wrong and right choice has its reason. Run: node content/check-notes.mjs
import { readFileSync } from "node:fs";

const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
const notes = read("./choice-notes.json");
const writing = read("./questions.json");
const texts = [...read("./reading.json"), ...read("./listening.json")].flatMap((set) => set.parts).flatMap((part) => part.questions);
const errors = [];

for (const q of [...writing, ...texts]) {
  const expected = [1, 2, 3, 4].filter((n) => n !== q.correct_position).join();
  if (Object.keys(notes[q.id] ?? {}).join() !== expected) errors.push(`${q.id}: needs a reason for each other choice`);
  for (const [position, note] of Object.entries(notes[q.id] ?? {})) {
    if (!note.en?.trim()) errors.push(`${q.id}: reason ${position} is empty`);
  }
}
const ids = new Set([...writing, ...texts].map((q) => q.id));
for (const id of Object.keys(notes)) if (!ids.has(id)) errors.push(`${id}: no such question`);

console.log(`Questions: ${ids.size}, reasons: ${Object.values(notes).reduce((sum, n) => sum + Object.keys(n).length, 0)}`);
if (errors.length) {
  console.error(`FAILED\n${errors.join("\n")}`);
  process.exit(1);
}
console.log("PASSED");

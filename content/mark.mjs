// Marks a code copied from the preview. Run: node content/mark.mjs WORD_FORM 1234-12341
import { getSets } from "./sets.mjs";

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
questions.forEach((q, i) => {
  if (answers[i] === "-") console.log(`${i + 1}. ${q.id}: skipped`);
  else if (Number(answers[i]) !== q.correct_position) {
    console.log(`${i + 1}. ${q.id}: chose "${q.choices[answers[i] - 1].text}", answer "${q.correction ?? q.choices[q.correct_position - 1].text}". ${q.explanation.en}`);
  }
});

/** The daily study plan, made with plain rules. Dates are written as YYYY-MM-DD. */
export type Task =
  | { kind: "lesson" | "practise"; pattern: string }
  | { kind: "test"; set: string }
  | { kind: "mistakes" | "tips" | "rest" };
export type PlanDay = { date: string; tasks: Task[] };

/** About how many minutes a task takes. */
export const MINUTES: Record<Task["kind"], number> = { lesson: 25, practise: 15, test: 0, mistakes: 20, tips: 20, rest: 0 };

export const addDays = (date: string, days: number) => new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);
const isSaturday = (date: string) => new Date(date).getUTCDay() === 6;
const test = (...sets: string[]): Task[] => sets.map((set) => ({ kind: "test", set }));

/** Saturdays are test days. The first one is the biggest. */
const SATURDAYS = [test("READING-FULL", "WRITING-30"), test("LISTENING-FULL", "WRITING-30-B")];
/** The last days before the exam, in order. With little time, only the last ones are used. */
const REVIEW: Task[][] = [
  test("SHORT-02", "SHORT-03"),
  [...test("LISTENING-FULL"), { kind: "mistakes" }],
  [...test("WRITING-30-C"), { kind: "mistakes" }],
  [{ kind: "mistakes" }, { kind: "tips" }],
];

/**
 * Makes the days from today to the day before the exam.
 * `lessons` are the ones still to learn, in order. All patterns are used to fill days without a new lesson.
 */
export function makePlan(today: string, exam: string, lessons: string[], patterns: string[]): PlanDay[] {
  const total = Math.round((Date.parse(exam) - Date.parse(today)) / 86_400_000);
  if (total <= 0) return [];
  const dates = Array.from({ length: total }, (_, i) => addDays(today, i));
  const reviewCount = Math.min(REVIEW.length, Math.floor((total - 1) / 4));
  const learning = dates.slice(0, total - 1 - reviewCount);
  // A test day needs time around it, so very short plans have none.
  const saturdays = learning.length >= 6 ? learning.filter(isSaturday) : [];
  const lessonDays = learning.filter((date) => !saturdays.includes(date));

  return dates.map((date, i) => {
    if (i === total - 1) return { date, tasks: [{ kind: "tips" }, { kind: "rest" }] };
    if (i >= learning.length) return { date, tasks: REVIEW[REVIEW.length - reviewCount + i - learning.length] };
    const saturday = saturdays.indexOf(date);
    if (saturday >= 0) return { date, tasks: SATURDAYS[saturday % SATURDAYS.length] };
    const day = lessonDays.indexOf(date);
    const tasks = lessons
      .filter((_, n) => Math.floor((n * lessonDays.length) / Math.max(lessons.length, lessonDays.length)) === day)
      .map((pattern): Task => ({ kind: "lesson", pattern }));
    return { date, tasks: tasks.length ? tasks : [{ kind: "practise", pattern: patterns[day % patterns.length] }] };
  });
}

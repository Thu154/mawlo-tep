import { describe, expect, it } from "vitest";
import { makePlan } from "../../src/lib/plan";

const all = Array.from({ length: 18 }, (_, i) => `P${i + 1}`);
const lessonsIn = (plan: ReturnType<typeof makePlan>) =>
  plan.flatMap((day) => day.tasks).flatMap((task) => (task.kind === "lesson" ? [task.pattern] : []));

describe("daily plan", () => {
  it("covers every lesson once, in order, for any number of days", () => {
    for (let days = 2; days <= 120; days++) {
      const exam = new Date(Date.parse("2026-12-23") + days * 86_400_000).toISOString().slice(0, 10);
      const plan = makePlan("2026-12-23", exam, all, all);
      expect(plan).toHaveLength(days);
      expect(plan.every((day) => day.tasks.length > 0)).toBe(true);
      expect(lessonsIn(plan)).toEqual(all);
      expect(plan.at(-1)?.tasks.map((task) => task.kind)).toEqual(["tips", "rest"]);
    }
  });

  it("fits 23 December to 9 January", () => {
    const plan = makePlan("2026-12-23", "2027-01-09", all, all);
    expect(plan.find((day) => day.date === "2026-12-26")?.tasks.map((task) => task.kind)).toEqual(["test", "test"]);
    expect(Math.max(...plan.map((day) => day.tasks.filter((task) => task.kind === "lesson").length))).toBe(2);
    expect(plan.at(-1)?.date).toBe("2027-01-08");
  });

  it("works on the last day, on exam day and with no lessons left", () => {
    expect(makePlan("2027-01-08", "2027-01-09", all, all)).toHaveLength(1);
    expect(makePlan("2027-01-09", "2027-01-09", all, all)).toEqual([]);
    expect(makePlan("2027-01-20", "2027-01-09", all, all)).toEqual([]);
    expect(lessonsIn(makePlan("2026-12-23", "2027-01-09", [], all))).toEqual([]);
  });
});

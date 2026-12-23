import { expect, test } from "vitest";
import { applyMark, dueMistakes, EMPTY, fishEarned, levelOf, mondayOf, readResult, weekRecap, type Mark } from "../../src/lib/progress";

const mark = (id: string, right: boolean, date: string): Mark => ({ id, right, date });

test("a mistake comes back after 1, 3 and 7 days, then leaves", () => {
  let list = applyMark({}, mark("A-001", false, "2026-12-23"));
  expect(list["A-001"].due).toBe("2026-12-24");
  expect(applyMark(list, mark("A-001", true, "2026-12-23"))).toEqual(list); // Right again on the same day is too early.
  list = applyMark(list, mark("A-001", true, "2026-12-24"));
  expect(list["A-001"].due).toBe("2026-12-27");
  list = applyMark(list, mark("A-001", true, "2026-12-28"));
  expect(list["A-001"].due).toBe("2027-01-04");
  expect(applyMark(list, mark("A-001", false, "2027-01-04"))["A-001"]).toEqual({ step: 0, due: "2027-01-05" });
  expect(applyMark(list, mark("A-001", true, "2027-01-04"))).toEqual({});
  expect(dueMistakes({ ...EMPTY, mistakes: list }, "2027-01-03")).toEqual([]);
  expect(dueMistakes({ ...EMPTY, mistakes: list }, "2027-01-04")).toEqual(["A-001"]);
  expect(applyMark({}, mark("B-001", true, "2026-12-23"))).toEqual({});
});

test("fish and cat levels", () => {
  const marks = (pattern: string, right: number, wrong: number) =>
    [...Array(right + wrong)].map((_, i) => mark(`${pattern}-${i}`, i < right, "2026-12-23"));
  expect(fishEarned(marks("A", 3, 2))).toBe(8);
  expect(levelOf(marks("A", 9, 0), "A")).toBe(0);
  expect(levelOf(marks("A", 6, 4), "A")).toBe(1);
  expect(levelOf(marks("A", 7, 3), "A")).toBe(2);
  expect(levelOf(marks("A", 9, 1), "A")).toBe(3);
  expect(levelOf(marks("AB", 10, 0), "A")).toBe(0);
  expect(levelOf([...marks("A", 0, 20), ...marks("A", 20, 0)], "A")).toBe(3); // Only the last 20 count.
});

test("result codes", () => {
  const ids = (set: string) => (set === "S" ? ["A-001", "A-002", "A-003"] : undefined);
  expect(readResult("RESULT S +x- #ab1", ids)).toEqual({ stamp: "ab1", marks: [{ id: "A-001", right: true }, { id: "A-002", right: false }] });
  expect(readResult(" RESULT REVIEW LONG-05-Q07x SV_AGREE-004+ #ab2 ", ids)?.marks).toEqual([{ id: "LONG-05-Q07", right: false }, { id: "SV_AGREE-004", right: true }]);
  for (const bad of ["", "RESULT S +x #ab1", "RESULT S +x-", "RESULT T +x- #a", "RESULT S +xy #a", "RESULT REVIEW A-001 #a", "Mark S 123"]) expect(readResult(bad, ids)).toBeNull();
});

test("weekly recap", () => {
  expect(["2026-12-21", "2026-12-23", "2026-12-27", "2026-12-28"].map(mondayOf)).toEqual(["2026-12-21", "2026-12-21", "2026-12-21", "2026-12-28"]);
  const marks = [
    mark("A-1", true, "2026-12-20"), // The Sunday before is another week.
    ...[1, 2, 3].map((n) => mark(`A-${n}`, n === 1, "2026-12-21")), ...[1, 2, 3, 4].map((n) => mark(`B-${n}`, true, "2026-12-27")), mark("C-1", false, "2026-12-27"),
  ];
  expect(weekRecap(marks, "2026-12-21", ["A", "B", "C"])).toEqual({
    answers: 8, percent: 63, fish: 13, perDay: [3, 0, 0, 0, 0, 0, 5], weakest: { pattern: "A", percent: 33 }, best: { pattern: "B", percent: 100 },
  });
  expect(weekRecap([], "2026-12-21", ["A"])).toEqual({ answers: 0, percent: null, fish: 0, perDay: [0, 0, 0, 0, 0, 0, 0], weakest: null, best: null });
  expect(weekRecap(marks.slice(4, 8), "2026-12-21", ["B"])).toMatchObject({ weakest: null, best: { pattern: "B" } });
});

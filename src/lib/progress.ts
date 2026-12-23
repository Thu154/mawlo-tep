import { addDays } from "./plan";

/** Rules for the mistake notebook, the fish and the cat levels. No storage and no page code in here. */
export type Mark = { id: string; right: boolean; date: string };
export type Mistake = { step: number; due: string };
export type Progress = {
  marks: Mark[];
  mistakes: Record<string, Mistake>;
  /** Result codes already used, so that pasting one twice does not count twice. */
  used: string[];
  bought: string[];
  wearing: Record<string, string>;
};

export const EMPTY: Progress = { marks: [], mistakes: {}, used: [], bought: [], wearing: {} };
/** A mistake comes back after this many days, one step further each time it is right. */
export const STEPS = [1, 3, 7];

export function applyMark(mistakes: Record<string, Mistake>, { id, right, date }: Mark): Record<string, Mistake> {
  const next = { ...mistakes };
  const old = mistakes[id];
  if (!right) next[id] = { step: 0, due: addDays(date, STEPS[0]) };
  else if (old && old.due <= date) {
    if (old.step === STEPS.length - 1) delete next[id];
    else next[id] = { step: old.step + 1, due: addDays(date, STEPS[old.step + 1]) };
  }
  return next;
}

export const dueMistakes = (progress: Progress, today: string) =>
  Object.keys(progress.mistakes).filter((id) => progress.mistakes[id].due <= today);

/** One fish for each answer and one more if it is right. Buying things never lowers this number. */
export const fishEarned = (marks: Mark[]) => marks.reduce((sum, mark) => sum + (mark.right ? 2 : 1), 0);

export type Level = 0 | 1 | 2 | 3;
/** 0 box, 1 curious kitten, 2 clever cat, 3 purr-fect. Uses the last 20 answers of the pattern. */
export function levelOf(marks: Mark[], pattern: string): Level {
  const last = marks.filter((mark) => mark.id.startsWith(`${pattern}-`)).slice(-20);
  if (last.length < 10) return 0;
  const part = last.filter((mark) => mark.right).length / last.length;
  return part < 0.7 ? 1 : part < 0.9 ? 2 : 3;
}

/**
 * Reads a result such as "RESULT WRITING-30 ++x- #k3f9a" or "RESULT REVIEW TENSE-004+ PRONOUN-002x #k3f9a".
 * Returns null when the code is not complete. "-" means skipped.
 */
export function readResult(code: string, idsOf: (set: string) => string[] | undefined): { stamp: string; marks: { id: string; right: boolean }[] } | null {
  const match = code.trim().match(/RESULT\s+(\S+)\s+(.+?)\s+#(\w+)$/);
  if (!match) return null;
  const [, set, body, stamp] = match;
  if (set === "REVIEW") {
    const items = body.split(/\s+/).map((item) => item.match(/^([A-Z][A-Z0-9_-]*-Q?\d+)([+x])$/));
    if (items.some((item) => !item)) return null;
    return { stamp, marks: items.map((item) => ({ id: item![1], right: item![2] === "+" })) };
  }
  const ids = idsOf(set);
  if (!ids || body.length !== ids.length || /[^+x-]/.test(body)) return null;
  return { stamp, marks: ids.map((id, i) => ({ id, right: body[i] === "+" })).filter((_, i) => body[i] !== "-") };
}

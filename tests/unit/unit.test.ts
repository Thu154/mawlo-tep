import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { validate } from "../../src/lib/auth-form";
import { daysUntil, isRealDate } from "../../src/lib/days";

const load = (l: string) => JSON.parse(readFileSync(`messages/${l}.json`, "utf8"));
const flat = (o: object, p = ""): [string, string][] =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === "object" ? flat(v, `${p}${k}.`) : [[p + k, v] as [string, string]]));

const values = (text: string) => [...new Set(text.match(/\{\w+[,}]/g))].sort();

describe("translations", () => {
  const en = new Map(flat(load("en")));
  test.each(["th", "my"])("%s has every text, with the same {values}", (locale) => {
    const other = new Map(flat(load(locale)));
    expect([...other.keys()].sort()).toEqual([...en.keys()].sort());
    for (const [key, text] of other) {
      expect(text.trim(), key).not.toBe("");
      expect(values(text), key).toEqual(values(en.get(key)!));
    }
  });
});

describe("exam countdown", () => {
  test("a new day starts at midnight in Bangkok", () => {
    expect(daysUntil("2027-01-09", new Date("2027-01-08T16:59:00Z"))).toBe(1);
    expect(daysUntil("2027-01-09", new Date("2027-01-08T17:00:00Z"))).toBe(0);
    expect(daysUntil("2027-01-09", new Date("2027-01-10T17:00:00Z"))).toBe(-2);
  });
  test("refuses dates that do not exist", () => {
    expect(["2027-01-09", "2027-02-30", "9/1/2027", "2027-13-01"].map(isRealDate)).toEqual([true, false, false, false]);
  });
});

test("form checks", () => {
  const data = (v: Record<string, string>) => { const f = new FormData(); for (const k in v) f.set(k, v[k]); return f; };
  expect(validate("signup", data({ name: " ", email: "a@b", password: "short" })))
    .toEqual({ name: "nameMissing", email: "emailInvalid", password: "passwordShort" });
  expect(validate("signup", data({ name: "A", email: "a@b.co", password: "ก".repeat(25) }))).toEqual({ password: "passwordLong" });
  expect(validate("login", data({ email: "a@b.co", password: "short" }))).toEqual({});
});

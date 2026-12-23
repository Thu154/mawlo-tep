import { useSyncExternalStore } from "react";
import { EMPTY, type Progress } from "@/lib/progress";

/** Things kept on this device only. The real website will keep them in the database. */
type Saved = { "mawlo-progress": Progress; "mawlo-words": string[]; "mawlo-lessons": string[]; "mawlo-word-days": Record<string, string> };
const START: Saved = { "mawlo-progress": EMPTY, "mawlo-words": [], "mawlo-lessons": [], "mawlo-word-days": {} };

const cache: Partial<Saved> = {};
const listeners = new Set<() => void>();

export function load<K extends keyof Saved>(key: K): Saved[K] {
  if (!cache[key]) {
    let value: unknown;
    try { value = JSON.parse(localStorage.getItem(key) ?? "null"); } catch { /* Private windows may refuse. */ }
    cache[key] = (Array.isArray(START[key]) ? (Array.isArray(value) ? value : START[key]) : { ...START[key], ...(value as object | null) }) as Saved[K];
  }
  return cache[key]!;
}
export function save<K extends keyof Saved>(key: K, value: Saved[K]) {
  cache[key] = value;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* The page still works until it is closed. */ }
  listeners.forEach((listener) => listener());
}
export function useSaved<K extends keyof Saved>(key: K) {
  const value = useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => load(key));
  return [value, (next: Saved[K]) => save(key, next)] as const;
}
export const bangkokToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(new Date());

import { useSyncExternalStore } from "react";
import type { Profile } from "@/lib/supabase";

export type Locale = Profile["preferred_locale"];
type State = { path: string; locale: Locale; profile: Profile | null; mail: null | "signup" | "forgot"; name: string; target: string | null };

// Page names used in the link. claude.ai keeps "settings" for itself.
const NAMES: Record<string, string> = {
  "/": "home", "/login": "login", "/signup": "signup", "/forgot-password": "forgot", "/reset-password": "new-password",
  "/choose-buddy": "choose-buddy", "/settings": "my-settings", "/learn": "learn", "/practise": "practise", "/plan": "plan", "/mistakes": "mistakes", "/words": "words", "/shop": "shop", "/recap": "recap", "/dashboard": "dashboard",
};
const fromHash = () => Object.keys(NAMES).find((path) => NAMES[path] === location.hash.slice(1)) ?? "/";

let state: State = { path: fromHash(), locale: "en", profile: null, mail: null, name: "Student", target: null };
const listeners = new Set<() => void>();

export const get = () => state;
export function set(change: Partial<State>) {
  state = { ...state, ...change };
  listeners.forEach((listener) => listener());
}
export const useStore = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, get);

export const hash = (path: string) => `#${NAMES[path] ?? "home"}`;
export function go(path: string) {
  if (path === state.path) return;
  location.hash = hash(path);
  set({ path });
  scrollTo(0, 0);
}
addEventListener("hashchange", () => { if (fromHash() !== state.path) set({ path: fromHash() }); });

export const newProfile = (name: string): Profile =>
  ({ user_id: "preview", display_name: name, preferred_locale: state.locale, study_buddy: null, exam_date: null });

import { validate, type AuthState, type Mode } from "@/lib/auth-form";
import type { SettingsState } from "@/app/actions/profile";
import type { Buddy } from "@/components/speech-bubble";
import { get, go, newProfile, set, type Locale } from "./store";

const wait = () => new Promise((done) => setTimeout(done, 350));

export async function authAction(mode: Mode, _previous: AuthState, data: FormData): Promise<AuthState> {
  const fields = validate(mode, data);
  if (Object.keys(fields).length) return { fields };
  await wait();
  if (mode === "signup" || mode === "forgot") {
    set({ mail: mode, name: String(data.get("name") ?? get().name).trim() || "Student" });
    return { sent: true };
  }
  const profile = get().profile ?? newProfile(get().name);
  set({ profile });
  go(profile.study_buddy ? "/" : "/choose-buddy");
  return {};
}
export async function logOut() { set({ profile: null }); go("/"); }

const update = (change: object) => { const { profile } = get(); if (profile) set({ profile: { ...profile, ...change } }); };
export async function saveBuddy(buddy: Buddy) { await wait(); update({ study_buddy: buddy }); return true; }
export async function saveLocale(locale: Locale) { update({ preferred_locale: locale }); }
export async function saveSettings(_previous: SettingsState, data: FormData): Promise<SettingsState> {
  await wait();
  const name = String(data.get("name") ?? "").trim();
  if (!name) return { status: "nameMissing" };
  update({ display_name: name, study_buddy: data.get("buddy"), exam_date: data.get("examDate") || null });
  return { status: "saved" };
}

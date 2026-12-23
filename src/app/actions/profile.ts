"use server";

import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { isRealDate } from "@/lib/days";
import { createClient } from "@/lib/supabase";

async function updateProfile(values: Record<string, string | null>): Promise<boolean> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) return false;
  const { data, error } = await supabase
    .from("profiles").update(values).eq("user_id", auth.claims.sub).select("user_id");
  if (error) console.error("Profile error", error.code);
  return !error && data.length === 1;
}

const isBuddy = (value: unknown) => value === "max" || value === "milo";

export async function saveBuddy(buddy: string): Promise<boolean> {
  return isBuddy(buddy) && updateProfile({ study_buddy: buddy });
}

/** Does nothing for visitors. Their choice is kept in a cookie. */
export async function saveLocale(locale: string): Promise<void> {
  if (hasLocale(routing.locales, locale)) await updateProfile({ preferred_locale: locale });
}

export type SettingsState = { status?: "saved" | "failed" | "nameMissing" | "dateInvalid" };

export async function saveSettings(_previous: SettingsState, data: FormData): Promise<SettingsState> {
  const name = String(data.get("name") ?? "").trim().slice(0, 40).trim();
  const buddy = String(data.get("buddy") ?? "");
  const date = String(data.get("examDate") ?? "");
  if (!name) return { status: "nameMissing" };
  if (date && !isRealDate(date)) return { status: "dateInvalid" };
  if (!isBuddy(buddy)) return { status: "failed" };
  const saved = await updateProfile({ display_name: name, study_buddy: buddy, exam_date: date || null });
  return { status: saved ? "saved" : "failed" };
}

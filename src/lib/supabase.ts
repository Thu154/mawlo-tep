import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";
import { redirect } from "@/i18n/navigation";
import type { Buddy } from "@/components/speech-bubble";

/** Acts as the logged-in student, so Row Level Security always applies. */
export async function createClient() {
  const store = await cookies();
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // Pages cannot set cookies. proxy.ts has already refreshed the login.
        }
      },
    },
  });
}

export type Profile = {
  user_id: string;
  display_name: string;
  preferred_locale: "en" | "th" | "my";
  study_buddy: Buddy | null;
  exam_date: string | null;
};

/** The logged-in student's profile, or null for a visitor. */
export const getProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select("user_id, display_name, preferred_locale, study_buddy, exam_date")
    .eq("user_id", auth.claims.sub)
    .maybeSingle<Profile>();
  if (error) throw new Error(`Could not load the profile: ${error.code}`);
  return data;
});

export async function requireProfile(locale: string): Promise<Profile> {
  return (await getProfile()) ?? redirect({ href: "/login", locale });
}

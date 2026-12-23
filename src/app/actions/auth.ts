"use server";

import type { AuthError } from "@supabase/supabase-js";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { FIELDS, validate, type AuthState, type Mode } from "@/lib/auth-form";
import { createClient } from "@/lib/supabase";

function explain(error: AuthError): AuthState {
  switch (error.code) {
    case "invalid_credentials": return { form: "wrongLogin" };
    case "weak_password": return { fields: { password: "passwordShort" } };
    case "same_password": return { fields: { password: "samePassword" } };
    case "current_password_required":
    case "reauthentication_needed":
    case "session_not_found": return { form: "sessionOld" };
    case "over_request_rate_limit":
    case "over_email_send_rate_limit": return { form: "tooMany" };
    default:
      console.error("Auth error", error.code, error.status);
      return { form: "unknown" };
  }
}

export async function authAction(mode: Mode, _previous: AuthState, data: FormData): Promise<AuthState> {
  if (!Object.hasOwn(FIELDS, mode)) return { form: "unknown" };
  const fields = validate(mode, data);
  if (Object.keys(fields).length) return { fields };

  const locale = await getLocale();
  const supabase = await createClient();
  const email = String(data.get("email") ?? "").trim();
  const password = String(data.get("password") ?? "");
  const link = `${process.env.SITE_URL}/${locale}/auth/confirm`;

  if (mode === "signup") {
    const { error } = await supabase.auth.signUp({
      email, password,
      options: {
        emailRedirectTo: link,
        data: { display_name: String(data.get("name")).trim(), preferred_locale: locale },
      },
    });
    return error ? explain(error) : { sent: true };
  }

  if (mode === "forgot") {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: link });
    // Same reply for every address, so nobody can find out who has an account.
    if (error && error.status !== 429) return explain(error);
    return { sent: true };
  }

  if (mode === "reset") {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return explain(error);
    await supabase.auth.signOut({ scope: "others" });
    return redirect({ href: "/", locale });
  }

  const { data: login, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error?.code === "email_not_confirmed") {
    // The password was right, so it is safe to send a fresh link.
    await supabase.auth.resend({ type: "signup", email, options: { emailRedirectTo: link } });
    return { form: "notConfirmed" };
  }
  if (error) return explain(error);
  const { data: profile } = await supabase
    .from("profiles").select("preferred_locale").eq("user_id", login.user.id).maybeSingle();
  return redirect({ href: "/", locale: profile?.preferred_locale ?? locale });
}

export async function confirmLink(tokenHash: string, type: string): Promise<{ failed: true }> {
  if (type !== "email" && type !== "recovery") return { failed: true };
  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
  if (error) return { failed: true };
  return redirect({ href: type === "recovery" ? "/reset-password" : "/", locale: await getLocale() });
}

export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect({ href: "/", locale: await getLocale() });
}

import { createServerClient } from "@supabase/ssr";
import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "./i18n/routing";

const handleLanguage = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  // Refresh the login first, so the page below already sees the new cookies.
  const fresh: { name: string; value: string; options: object }[] = [];
  const headers: Record<string, string> = {};
  if (request.cookies.getAll().some(({ name }) => name.startsWith("sb-"))) {
    const supabase = createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(list, extra) {
          for (const cookie of list) request.cookies.set(cookie.name, cookie.value);
          fresh.push(...list);
          Object.assign(headers, extra);
        },
      },
    });
    await supabase.auth.getClaims();
  }
  const response = handleLanguage(request);
  for (const { name, value, options } of fresh) response.cookies.set(name, value, options);
  for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
  return response;
}

export const config = { matcher: "/((?!api|_next|_vercel|.*\\..*).*)" };

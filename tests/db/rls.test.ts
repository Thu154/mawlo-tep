// Needs the local database (npx supabase start). It never runs against a live project.
import { execFileSync } from "node:child_process";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, expect, test } from "vitest";

const env = JSON.parse(execFileSync("npx", ["supabase", "status", "-o", "json"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
if (!/^http:\/\/(127\.0\.0\.1|localhost)/.test(env.API_URL)) throw new Error("Local database only");
const connect = (key: string) => createClient(env.API_URL, key, { auth: { persistSession: false } });
const admin = connect(env.SECRET_KEY);
const visitor = connect(env.PUBLISHABLE_KEY);
const password = "correct-horse-battery";
const ids: string[] = [];
let a: SupabaseClient, b: SupabaseClient;

async function student(name: string, extra = {}) {
  const email = `rls-${name}-${Date.now()}@example.com`;
  const { data, error } = await admin.auth.admin.createUser({
    email, password, email_confirm: true, user_metadata: { display_name: name, ...extra },
  });
  if (error) throw error;
  ids.push(data.user.id);
  const client = connect(env.PUBLISHABLE_KEY);
  const login = await client.auth.signInWithPassword({ email, password });
  if (login.error) throw login.error;
  return client;
}

beforeAll(async () => {
  a = await student("A", { role: "admin", preferred_locale: "my" });
  b = await student("B", { preferred_locale: "xx", display_name: " ".repeat(5) });
});
afterAll(async () => { for (const id of ids) await admin.auth.admin.deleteUser(id); });

test("sign-up makes a student profile and ignores a role or bad values sent by the browser", async () => {
  const { data: mine } = await a.from("profiles").select("role, preferred_locale").single();
  expect(mine).toEqual({ role: "student", preferred_locale: "my" });
  const { data: theirs } = await b.from("profiles").select("display_name, preferred_locale").single();
  expect(theirs).toEqual({ display_name: "Student", preferred_locale: "en" });
});

test("student A sees only their own profile", async () => {
  const { data } = await a.from("profiles").select("user_id");
  expect(data).toEqual([{ user_id: ids[0] }]);
  expect((await a.from("profiles").select().eq("user_id", ids[1])).data).toEqual([]);
});

test("student A cannot change student B's profile", async () => {
  expect((await a.from("profiles").update({ display_name: "hacked" }).eq("user_id", ids[1]).select("user_id")).data).toEqual([]);
  expect((await b.from("profiles").select("display_name").single()).data?.display_name).toBe("Student");
});

test("a student can change their name but not their role or id", async () => {
  expect((await a.from("profiles").update({ display_name: "New" }).eq("user_id", ids[0])).error).toBeNull();
  expect((await a.from("profiles").update({ role: "admin" }).eq("user_id", ids[0])).error?.code).toBe("42501");
  expect((await a.from("profiles").update({ user_id: ids[1] }).eq("user_id", ids[0])).error?.code).toBe("42501");
});

test("a student cannot add or delete profiles", async () => {
  expect((await a.from("profiles").insert({ user_id: ids[1], display_name: "x" })).error?.code).toBe("42501");
  expect((await a.from("profiles").delete().eq("user_id", ids[0])).error?.code).toBe("42501");
});

test("a visitor cannot read profiles", async () => {
  expect((await visitor.from("profiles").select()).error?.code).toBe("42501");
});

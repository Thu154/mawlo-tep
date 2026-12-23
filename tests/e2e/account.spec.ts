import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

const MAIL = "http://127.0.0.1:54324/api/v1";
const M = Object.fromEntries(["en", "th", "my"].map((l) => [l, JSON.parse(readFileSync(`messages/${l}.json`, "utf8"))]));
const newEmail = () => `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
const password = "purple-tiger-42";

async function emailLink(to: string, subject: RegExp) {
  let link = "";
  await expect.poll(async () => {
    const list = await (await fetch(`${MAIL}/search?query=${encodeURIComponent(`to:"${to}"`)}`)).json();
    const found = list.messages.find((m: { Subject: string }) => subject.test(m.Subject));
    if (!found) return "";
    const mail = await (await fetch(`${MAIL}/message/${found.ID}`)).json();
    link = mail.HTML.match(/href="([^"]+)"/)[1].replaceAll("&amp;", "&");
    return link;
  }, { timeout: 15_000 }).not.toBe("");
  return link;
}

async function signUp(page: Page, locale: "en" | "th" | "my", buddy = "Max") {
  const t = M[locale], email = newEmail();
  await page.goto(`/${locale}/signup`);
  await page.locator("#name").fill("Test Cat");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.getByRole("button", { name: t.auth.signup.submit }).click();
  await expect(page.getByRole("heading", { name: t.auth.signup.sentTitle })).toBeFocused();
  await page.goto(await emailLink(email, /confirm/));
  await page.getByRole("button", { name: t.auth.confirm.button }).click();
  await expect(page).toHaveURL(`/${locale}/choose-buddy`);
  await page.getByRole("group").getByRole("button", { name: buddy }).click();
  await page.getByRole("button", { name: t.choose[`${buddy.toLowerCase()}Pick`] }).click();
  await page.getByRole("link", { name: t.choose.goHome }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Test Cat");
  return email;
}

for (const locale of ["en", "th", "my"] as const) {
  test(`sign up, log out and log in: ${locale}`, async ({ page }) => {
    const t = M[locale];
    const email = await signUp(page, locale);
    await expect(page.getByText(t.buddy.home.max)).toBeVisible();
    await page.getByRole("button", { name: t.site.logout }).click();
    await expect(page.getByRole("heading", { name: t.intro.title })).toBeVisible();
    for (const path of ["settings", "choose-buddy", "reset-password"]) {
      await page.goto(`/${locale}/${path}`);
      await expect(page).toHaveURL(`/${locale}/login`);
    }
    // A saved language wins over the language of the login page.
    await page.goto(locale === "en" ? "/th/login" : "/en/login");
    await page.locator("#email").fill(email);
    await page.locator("#password").fill("wrong-password");
    await page.keyboard.press("Enter");
    const shown = M[locale === "en" ? "th" : "en"];
    await expect(page.getByText(shown.auth.errors.wrongLogin)).toBeVisible();
    await expect(page.locator("#email")).toHaveValue(email);
    await page.locator("#password").fill(password);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(`/${locale}`);
    await expect(page.getByText(t.buddy.home.max)).toBeVisible();
  });
}

test("change language on every page, on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const problems: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
  const visit = async (path: string) => {
    await page.goto(`/en${path}`);
    for (const [name, locale] of [["ไทย", "th"], ["မြန်မာ", "my"], ["English", "en"]]) {
      await page.getByRole("navigation", { name: /Language|ภาษา|ဘာသာ/ }).getByRole("link", { name }).click();
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page).toHaveURL(`/${locale}${path}`);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(wide, `${locale}${path} is too wide`).toBeLessThanOrEqual(0);
    }
  };
  for (const path of ["", "/login", "/signup", "/forgot-password", "/auth/confirm"]) await visit(path);
  await signUp(page, "en", "Milo");
  for (const path of ["", "/settings", "/choose-buddy", "/reset-password"]) await visit(path);
  expect(problems).toEqual([]);
});

test("the chosen language is saved to the account", async ({ page }) => {
  const email = await signUp(page, "en");
  await page.getByRole("link", { name: "မြန်မာ" }).click();
  await expect(page).toHaveURL("/my");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: M.my.site.logout }).click();
  await expect(page.getByRole("heading", { name: M.my.intro.title })).toBeVisible();
  await page.goto("/en/login");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/my");
});

test("settings are saved", async ({ page }) => {
  await signUp(page, "en");
  await page.goto("/en/settings");
  await page.locator("#name").fill("");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText(M.en.settings.nameMissing)).toBeVisible();
  await page.locator("#name").fill("Nori");
  await page.getByRole("radio", { name: "Milo" }).check({ force: true });
  await page.locator("#examDate").fill("2099-01-09");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved!")).toBeVisible();
  await expect(page.locator("#name")).toHaveValue("Nori");
  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Hi, Nori!" })).toBeVisible();
  await expect(page.getByText(M.en.buddy.home.milo)).toBeVisible();
  await expect(page.getByText(/days until your exam/)).toBeVisible();
  // Numbers use 0 to 9 in every language.
  await page.getByRole("link", { name: "မြန်မာ" }).click();
  await expect(page.getByText(/စာမေးပွဲအထိ \d+ ရက်/)).toBeVisible();
});

test("reset a forgotten password, and the link works once", async ({ page }) => {
  const email = await signUp(page, "en");
  // Without an email link, a logged-in browser cannot change the password.
  await page.goto("/en/login");
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("heading", { name: M.en.intro.title })).toBeVisible();
  await page.goto("/en/login");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/en");
  await page.goto("/en/reset-password");
  await page.locator("#password").fill("stolen-laptop-99");
  await page.keyboard.press("Enter");
  await expect(page.getByText(M.en.auth.errors.sessionOld)).toBeVisible();

  await page.goto("/en/forgot-password");
  await page.locator("#email").fill(email);
  await page.keyboard.press("Enter");
  await expect(page.getByText(M.en.auth.forgot.sentText)).toBeVisible();
  const link = await emailLink(email, /new password/);
  await page.goto(link);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL("/en/reset-password");
  await page.locator("#password").fill("green-turtle-77");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/en");
  await page.goto(link);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: M.en.auth.confirm.failedTitle })).toBeVisible();
});

test("an unknown email gets the same reply as a real one", async ({ page }) => {
  await page.goto("/en/forgot-password");
  await page.locator("#email").fill(newEmail());
  await page.keyboard.press("Enter");
  await expect(page.getByText(M.en.auth.forgot.sentText)).toBeVisible();
});

test("a wrong address shows the lost page", async ({ page }) => {
  const response = await page.goto("/th/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: M.th.site.notFoundTitle })).toBeVisible();
});

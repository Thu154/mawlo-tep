import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { IntlProvider, useTranslations } from "use-intl";
import guides from "../../content/guides.json";
import lessons from "../../content/lessons.json";
import en from "../../messages/en.json";
import my from "../../messages/my.json";
import th from "../../messages/th.json";
import "../../src/app/globals.css";
import { AuthForm } from "../../src/components/auth-form";
import { BuddyChooser } from "../../src/components/buddy-chooser";
import { Intro } from "../../src/components/intro";
import { PageShell } from "../../src/components/page-shell";
import { SettingsForm } from "../../src/components/settings-form";
import { StudentHome } from "../../src/components/student-home";
import { card, field, link } from "../../src/components/ui";
import Image from "./fake/image";
import { Link } from "./fake/navigation";
import { LABELS as LESSON_LABELS, LessonExercises, LessonSections, type Detail } from "./lesson";
import { Daily } from "./daily";
import { Dashboard } from "./dashboard";
import { Plan } from "./plan";
import { Mistakes } from "./mistakes";
import { Practice } from "./practice";
import { Recap } from "./recap";
import { Shop } from "./shop";
import { Words } from "./words";
import { useSaved } from "./fake/progress";
import { get, go, newProfile, set, useStore } from "./fake/store";

const messages = { en, th, my };
const LABELS = {
  en: { rule: "Wrong", right: "Right", tip: "Tip", search: "Search lessons", only: "Saved lessons only", save: "Save this lesson", none: "No lesson found.", found: (n: number) => `Lessons found: ${n}`, guides: "For the test", grammar: "Grammar lessons" },
  th: { rule: "ผิด", right: "ถูก", tip: "เคล็ดลับ", search: "ค้นหาบทเรียน", only: "เฉพาะบทที่บันทึกไว้", save: "บันทึกบทนี้", none: "ไม่พบบทเรียน", found: (n: number) => `${n} บท`, guides: "สำหรับสอบ", grammar: "บทเรียนไวยากรณ์" },
  my: { rule: "အမှား", right: "အမှန်", tip: "အကြံပြုချက်", search: "သင်ခန်းစာ ရှာမယ်", only: "သိမ်းထားတဲ့ သင်ခန်းစာတွေပဲ", save: "ဒီသင်ခန်းစာကို သိမ်းမယ်", none: "သင်ခန်းစာ မတွေ့ပါ။", found: (n: number) => `သင်ခန်းစာ ${n} ခု`, guides: "စာမေးပွဲအတွက်", grammar: "သဒ္ဒါသင်ခန်းစာများ" },
};

/** Pages that need an account open with a pretend one. */
function open(path: string) {
  const { profile, name } = get();
  if (path !== "/" && (!profile || !profile.study_buddy)) {
    set({ profile: { ...(profile ?? newProfile(name)), study_buddy: path === "/choose-buddy" ? profile?.study_buddy ?? null : "milo" } });
  }
  set({ target: null });
  go(path);
}

function PreviewBar() {
  const { mail, path } = useStore();
  const item = "flex min-h-11 shrink-0 items-center rounded-full px-3 text-sm font-semibold underline underline-offset-4 aria-[current]:bg-white aria-[current]:text-ink aria-[current]:no-underline";
  return (
    <aside lang="en" className="bg-ink px-4 py-2 text-white">
      <p className="text-center text-sm">Preview: accounts are pretend and nothing is sent. Please don&apos;t type a real password.</p>
      <nav aria-label="Preview pages" className="flex justify-start gap-1 overflow-x-auto sm:flex-wrap sm:justify-center">
        {[["/", "Home"], ["/choose-buddy", "Choose buddy"], ["/settings", "Settings"], ["/plan", "Daily plan"], ["/practise", "Practise"], ["/mistakes", "Mistakes"], ["/learn", "Lessons (draft)"], ["/words", "Words and idioms"], ["/recap", "Weekly recap"], ["/dashboard", "Dashboard (sample)"], ["/shop", "Fish shop"]].map(([to, text]) => (
          <button key={to} type="button" aria-current={path === to ? "page" : undefined} onClick={() => open(to)} className={item}>{text}</button>
        ))}
      </nav>
      {mail && (
        <p className="py-1 text-center">
          <button
            type="button" className="min-h-11 rounded-2xl bg-max px-4 font-semibold text-ink"
            onClick={() => {
              set({ mail: null, profile: get().profile ?? newProfile(get().name) });
              go(mail === "signup" ? "/choose-buddy" : "/reset-password");
            }}
          >
            Pretend you opened the link in the email
          </button>
        </p>
      )}
    </aside>
  );
}

function Lessons() {
  const { locale, target } = useStore();
  const t = useTranslations("home");
  const label = LABELS[locale];
  const [saved, setSaved] = useSaved("mawlo-lessons");
  const [search, setSearch] = useState("");
  const [only, setOnly] = useState(false);
  const wanted = search.trim().toLowerCase();
  const list = lessons.filter((l) => (!only || saved.includes(l.pattern)) && (!wanted || JSON.stringify(l).toLowerCase().includes(wanted)));
  return (
    <>
      <h1 className="font-cute text-3xl font-semibold">{t("learnTitle")}</h1>
      <p className="mt-1 text-soft">{t("learnText")}</p>
      <h2 className="mt-5 font-cute text-2xl font-semibold">{label.guides}</h2>
      <div className="mt-2 space-y-3">
        {guides.map((guide) => (
          <details key={guide.id} open={guide.id === target} ref={guide.id === target ? (el) => el?.scrollIntoView() : undefined} className="rounded-3xl bg-white p-5">
            <summary className="cursor-pointer font-cute text-xl font-semibold">{guide.title[locale]}</summary>
            <p className="mt-3 text-lg">{guide.idea[locale]}</p>
            <LessonSections detail={guide} locale={locale} />
          </details>
        ))}
      </div>
      <h2 className="mt-7 font-cute text-2xl font-semibold">{label.grammar}</h2>
      <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2">
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label={label.search} placeholder={label.search} className={`${field} min-w-0 flex-1 basis-60`} />
        <label className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold"><input type="checkbox" checked={only} onChange={() => setOnly(!only)} className="size-5 accent-teal" />{label.only}</label>
      </div>
      <p role="status" className="mt-2 text-sm text-soft">{list.length ? label.found(list.length) : label.none}</p>
      <div className="mt-3 space-y-3">
        {list.map((lesson) => (
          <div key={lesson.pattern} className="relative">
          <button type="button" aria-pressed={saved.includes(lesson.pattern)} aria-label={`${label.save}: ${lesson.title[locale]}`} onClick={() => setSaved(saved.includes(lesson.pattern) ? saved.filter((p) => p !== lesson.pattern) : [...saved, lesson.pattern])} className="group absolute top-3 right-3 grid size-11 place-items-center rounded-full hover:bg-mint">
            <svg aria-hidden viewBox="0 0 24 24" className="size-7 fill-white stroke-teal stroke-2 group-aria-pressed:fill-heart"><path strokeLinejoin="round" d="M12 20C5 15 3 11.5 3 8.5A4.5 4.5 0 0 1 12 7A4.5 4.5 0 0 1 21 8.5C21 11.5 19 15 12 20Z" /></svg>
          </button>
          <details open={lesson.pattern === target} ref={lesson.pattern === target ? (el) => el?.scrollIntoView() : undefined} className="rounded-3xl bg-white p-5">
            <summary className="cursor-pointer pr-10 font-cute text-xl font-semibold">{lesson.order}. {lesson.title[locale]}</summary>
            <p className="mt-3 text-lg">{lesson.idea[locale]}</p>
            <LessonSections detail={lesson.detail as Detail} locale={locale} />
            <h3 className="mt-6 font-cute text-lg font-semibold">{LESSON_LABELS[locale].mistakes}</h3>
            <ul className="mt-3 space-y-4">
              {lesson.rules.map((rule) => (
                <li key={rule.right} className="rounded-2xl bg-mint/50 p-4">
                  <p className="font-semibold">{rule.text[locale]}</p>
                  <p className="mt-2 text-alert"><span className="text-sm">{label.rule}:</span> <s lang="en">{rule.wrong}</s></p>
                  <p className="text-teal-dark"><span className="text-sm">{label.right}:</span> <span lang="en">{rule.right}</span></p>
                </li>
              ))}
            </ul>
            <p className="mt-4"><strong>{label.tip}:</strong> {lesson.tip[locale]}</p>
            <LessonExercises detail={lesson.detail as Detail} locale={locale} />
          </details>
          </div>
        ))}
      </div>
    </>
  );
}

function Settings() {
  const profile = useStore().profile!;
  const t = useTranslations("settings");
  const say = useTranslations("buddy");
  const buddy = profile.study_buddy ?? "milo";
  return (
    <>
      <h1 className="font-cute text-3xl font-semibold">{t("title")}</h1>
      <div className="mt-3 flex items-center gap-3">
        <Image src={`/brand/${buddy}-head.svg`} alt="" width={84} height={66} className="shrink-0" />
        <p><strong className="mr-1.5 font-cute font-semibold">{say(buddy)}</strong>{say(`settings.${buddy}`)}</p>
      </div>
      <div className={`${card} mt-4 px-6 py-7 sm:px-9`}>
        <SettingsForm profile={profile} />
        <hr className="my-5 border-line" />
        <h2 className="font-semibold">{t("passwordTitle")}</h2>
        <p><Link href="/forgot-password" className={link}>{t("passwordLink")}</Link></p>
        <p className="mt-4 text-sm text-soft">{t("language")}</p>
      </div>
    </>
  );
}

function Page() {
  const { path, profile, target } = useStore();
  switch (path) {
    case "/login": return <PageShell width="form"><AuthForm key="login" mode="login" /></PageShell>;
    case "/signup": return <PageShell width="form"><AuthForm key="signup" mode="signup" /></PageShell>;
    case "/forgot-password": return <PageShell width="form"><AuthForm key="forgot" mode="forgot" /></PageShell>;
    case "/reset-password": return <PageShell width="form" loggedIn><AuthForm key="reset" mode="reset" /></PageShell>;
    case "/practise": return <PageShell loggedIn={!!profile}><Practice key={target} first={target} /></PageShell>;
    case "/mistakes": return <PageShell loggedIn={!!profile}><Mistakes /></PageShell>;
    case "/words": return <PageShell loggedIn={!!profile}><Words /></PageShell>;
    case "/shop": return <PageShell loggedIn={!!profile}><Shop /></PageShell>;
    case "/recap": return <PageShell loggedIn={!!profile}><Recap /></PageShell>;
    case "/plan": return <PageShell loggedIn={!!profile}><Plan /></PageShell>;
    case "/learn": return <PageShell loggedIn={!!profile}><Lessons /></PageShell>;
    case "/dashboard": return <PageShell width="wide" loggedIn={!!profile}><Dashboard practise={() => go("/practise")} /></PageShell>;
    case "/choose-buddy": return profile ? <PageShell loggedIn><BuddyChooser /></PageShell> : <Visitor />;
    case "/settings": return profile ? <PageShell width="form" loggedIn><Settings /></PageShell> : <Visitor />;
  }
  if (!profile) return <Visitor />;
  if (!profile.study_buddy) return <PageShell loggedIn><BuddyChooser /></PageShell>;
  return <PageShell width="wide" loggedIn><StudentHome name={profile.display_name} buddy={profile.study_buddy} examDate={profile.exam_date} /><Daily /></PageShell>;
}
const Visitor = () => <PageShell width="wide"><Intro /></PageShell>;

function App() {
  const { locale } = useStore();
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  return (
    <IntlProvider locale={locale} messages={messages[locale]} timeZone="Asia/Bangkok">
      <PreviewBar />
      <Page />
    </IntlProvider>
  );
}

createRoot(document.getElementById("root")!).render(<App />);

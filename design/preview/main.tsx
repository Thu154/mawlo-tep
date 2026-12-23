import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { IntlProvider, useTranslations } from "use-intl";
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
import { card, link } from "../../src/components/ui";
import Image from "./fake/image";
import { Link } from "./fake/navigation";
import { LABELS as LESSON_LABELS, LessonExercises, LessonSections, type Detail } from "./lesson";
import { Practice } from "./practice";
import { get, go, newProfile, set, useStore } from "./fake/store";

const messages = { en, th, my };
const LABELS = {
  en: { rule: "Wrong", right: "Right", tip: "Tip" },
  th: { rule: "ผิด", right: "ถูก", tip: "เคล็ดลับ" },
  my: { rule: "အမှား", right: "အမှန်", tip: "အကြံပြုချက်" },
};

/** Pages that need an account open with a pretend one. */
function open(path: string) {
  const { profile, name } = get();
  if (path !== "/" && (!profile || !profile.study_buddy)) {
    set({ profile: { ...(profile ?? newProfile(name)), study_buddy: path === "/choose-buddy" ? profile?.study_buddy ?? null : "milo" } });
  }
  go(path);
}

function PreviewBar() {
  const { mail, path } = useStore();
  const item = "flex min-h-11 shrink-0 items-center rounded-full px-3 text-sm font-semibold underline underline-offset-4 aria-[current]:bg-white aria-[current]:text-ink aria-[current]:no-underline";
  return (
    <aside lang="en" className="bg-ink px-4 py-2 text-white">
      <p className="text-center text-sm">Preview: accounts are pretend and nothing is saved or sent. Please don&apos;t type a real password.</p>
      <nav aria-label="Preview pages" className="flex justify-start gap-1 overflow-x-auto sm:justify-center">
        {[["/", "Home"], ["/choose-buddy", "Choose buddy"], ["/settings", "Settings"], ["/practise", "Practise"], ["/learn", "Lessons (draft)"], ["/dashboard", "Dashboard (picture)"]].map(([to, text]) => (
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
  const { locale } = useStore();
  const t = useTranslations("home");
  const label = LABELS[locale];
  return (
    <>
      <h1 className="font-cute text-3xl font-semibold">{t("learnTitle")}</h1>
      <p className="mt-1 text-soft">{t("learnText")}</p>
      <div className="mt-5 space-y-3">
        {lessons.map((lesson) => (
          <details key={lesson.pattern} className="rounded-3xl bg-white p-5">
            <summary className="cursor-pointer font-cute text-xl font-semibold">{lesson.order}. {lesson.title[locale]}</summary>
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
  const { path, profile } = useStore();
  switch (path) {
    case "/login": return <PageShell width="form"><AuthForm key="login" mode="login" /></PageShell>;
    case "/signup": return <PageShell width="form"><AuthForm key="signup" mode="signup" /></PageShell>;
    case "/forgot-password": return <PageShell width="form"><AuthForm key="forgot" mode="forgot" /></PageShell>;
    case "/reset-password": return <PageShell width="form" loggedIn><AuthForm key="reset" mode="reset" /></PageShell>;
    case "/practise": return <PageShell loggedIn={!!profile}><Practice /></PageShell>;
    case "/learn": return <PageShell loggedIn={!!profile}><Lessons /></PageShell>;
    case "/dashboard": return (
      <PageShell width="wide" loggedIn={!!profile}>
        <picture>
          <source media="(max-width: 700px)" srcSet="./dash-phone.png" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="./dash-desktop.png" className="mx-auto w-full" alt="Dashboard design with sample numbers: fish treats, a fish bowl, paw prints for each day, suggestions and cat levels" />
        </picture>
      </PageShell>
    );
    case "/choose-buddy": return profile ? <PageShell loggedIn><BuddyChooser /></PageShell> : <Visitor />;
    case "/settings": return profile ? <PageShell width="form" loggedIn><Settings /></PageShell> : <Visitor />;
  }
  if (!profile) return <Visitor />;
  if (!profile.study_buddy) return <PageShell loggedIn><BuddyChooser /></PageShell>;
  return <PageShell width="wide" loggedIn><StudentHome name={profile.display_name} buddy={profile.study_buddy} examDate={profile.exam_date} /></PageShell>;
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

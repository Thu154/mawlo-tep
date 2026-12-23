import { setRequestLocale } from "next-intl/server";
import { BuddyChooser } from "@/components/buddy-chooser";
import { SiteHeader } from "@/components/site-header";

export default async function ChooseBuddyPage({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  return (
    <div className="min-h-dvh">
      <SiteHeader />
      <main className="mx-auto w-full max-w-2xl px-4 pt-4 pb-10">
        <BuddyChooser />
      </main>
    </div>
  );
}

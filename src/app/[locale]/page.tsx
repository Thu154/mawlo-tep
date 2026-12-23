import { redirect } from "@/i18n/navigation";

// The introduction page comes later in milestone 1. Until then, go to login.
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: "/login", locale });
}

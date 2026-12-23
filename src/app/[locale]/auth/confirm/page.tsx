import { setRequestLocale } from "next-intl/server";
import { ConfirmLink } from "@/components/confirm-link";
import { PageShell } from "@/components/page-shell";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token_hash?: string | string[]; type?: string | string[] }>;
};

export const metadata = { referrer: "no-referrer" as const };

export default async function Page({ params, searchParams }: Props) {
  setRequestLocale((await params).locale);
  const { token_hash, type } = await searchParams;
  return (
    <PageShell width="form">
      <ConfirmLink tokenHash={String(token_hash ?? "")} type={String(type ?? "")} />
    </PageShell>
  );
}

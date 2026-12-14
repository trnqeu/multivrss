import PageHeader from "@/components/PageHeader";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getCategories } from "@/app/actions/categories";
import { getTags } from "@/app/actions/tags";
import { notFound } from "next/navigation";
import { getSuggestedByCategory } from "@/lib/suggested-feeds";
import SuggestedPageClient from "./SuggestedPageClient";
import { Suspense } from "react";
import Link from "next/link";
import TodayPicks from "@/components/TodayPicks";
import { getDictionary } from "@/lib/i18n";

interface SuggestedPageProps {
  params: Promise<{ username: string }>;
}

export default async function SuggestedPage({ params }: SuggestedPageProps) {
  const { username } = await params;
  const session = await getServerSession(authOptions);
  if (!session) return notFound();
  if (session.user.username !== username) notFound();

  const categories = await getCategories();
  const tags = await getTags();
  const suggested = getSuggestedByCategory();

  return (
    <>
      <PageHeader categories={categories} tags={tags} username={session.user.username} email={session.user.email} />
      <SuggestedPageClient suggested={suggested} todayPicks={<TodayPicksSection />} />
    </>
  );
}

// The dashboard is English-only, so the English strings are used here.
function TodayPicksSection() {
  const dict = getDictionary("en");
  const t = dict.todayPage;
  return (
    <section aria-labelledby="today-picks-heading" className="px-6 pt-6 pb-2">
      <div className="flex items-baseline justify-between gap-4 flex-wrap mb-4">
        <h2 id="today-picks-heading" className="m-0 text-[15px] font-extrabold tracking-[0.18em] uppercase">
          Today&apos;s picks
        </h2>
        <Link href="/en/today" className="font-mono text-[11px] tracking-[0.14em] uppercase underline underline-offset-4 hover:text-terracotta">
          Public page →
        </Link>
      </div>
      <Suspense
        fallback={
          <p role="status" aria-live="polite" className="font-mono text-[12px] tracking-[0.12em] uppercase text-foreground/70 py-6">
            {t.loading}
          </p>
        }
      >
        <TodayPicks lang="en" strings={t} digestStrings={dict.digest} headingLevel={3} />
      </Suspense>
    </section>
  );
}

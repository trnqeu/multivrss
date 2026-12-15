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
  searchParams: Promise<{ view?: string | string[] }>;
}

type SuggestedView = "sources" | "today";

export default async function SuggestedPage({ params, searchParams }: SuggestedPageProps) {
  const { username } = await params;
  const { view: rawView } = await searchParams;
  const view: SuggestedView = rawView === "sources" ? "sources" : "today";
  const session = await getServerSession(authOptions);
  if (!session) return notFound();
  if (session.user.username !== username) notFound();

  const categories = await getCategories();
  const tags = await getTags();
  const suggested = getSuggestedByCategory();

  return (
    <>
      <PageHeader categories={categories} tags={tags} username={session.user.username} email={session.user.email} />
      <SuggestedPageClient
        suggested={suggested}
        view={view}
        tabs={<SuggestedTabs username={username} view={view} />}
        todayPicks={view === "today" ? <TodayPicksSection /> : null}
      />
    </>
  );
}

// Switches between today's picks (default) and the feed directory. Plain
// links (?view=sources), so each view has its own URL and Back works.
function SuggestedTabs({ username, view }: { username: string; view: SuggestedView }) {
  const tabs: { id: SuggestedView; label: string; href: string }[] = [
    { id: "today", label: "Today's picks", href: `/u/${username}/suggested` },
    { id: "sources", label: "Sources", href: `/u/${username}/suggested?view=sources` },
  ];
  return (
    <nav aria-label="Suggested views" className="px-6 pt-6 pb-4 flex gap-2">
      {tabs.map((tab) => {
        const active = tab.id === view;
        return (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`border-2 px-3 py-1.5 font-mono text-[11px] font-bold tracking-widest uppercase whitespace-nowrap transition-colors ${
              active
                ? "bg-foreground border-foreground text-background"
                : "border-foreground/30 text-foreground/70 hover:border-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

// The dashboard is English-only, so the English strings are used here.
function TodayPicksSection() {
  const dict = getDictionary("en");
  const t = dict.todayPage;
  return (
    <section aria-labelledby="today-picks-heading" className="px-6 pt-2 pb-6">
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

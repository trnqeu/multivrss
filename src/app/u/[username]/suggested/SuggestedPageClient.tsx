"use client";

import type { ReactNode } from "react";
import SuggestedFeedsBrowser from "@/components/SuggestedFeedsBrowser";
import type { SuggestedCategory } from "@/lib/suggested-feeds";

interface Props {
  suggested: SuggestedCategory[];
  view: "sources" | "today";
  // Server-rendered view switcher (Sources / Today's picks).
  tabs: ReactNode;
  // Server-rendered "Today's picks" section (default view), only passed for that view.
  todayPicks: ReactNode;
}

export default function SuggestedPageClient({ suggested, view, tabs, todayPicks }: Props) {
  return (
    <main className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden relative scroll-smooth bg-background">
      {tabs}
      {view === "today" ? todayPicks : <SuggestedFeedsBrowser suggested={suggested} />}
    </main>
  );
}

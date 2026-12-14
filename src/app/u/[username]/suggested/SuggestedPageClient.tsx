"use client";

import type { ReactNode } from "react";
import SuggestedFeedsBrowser from "@/components/SuggestedFeedsBrowser";
import type { SuggestedCategory } from "@/lib/suggested-feeds";

interface Props {
  suggested: SuggestedCategory[];
  // Server-rendered "Today's picks" section, shown above the feed directory.
  todayPicks: ReactNode;
}

export default function SuggestedPageClient({ suggested, todayPicks }: Props) {
  return (
    <main className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden relative scroll-smooth bg-background">
      {todayPicks}
      <SuggestedFeedsBrowser suggested={suggested} />
    </main>
  );
}

import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "./prisma";
import { DAILY_PICKS_TAG } from "./revalidate";
import type { DigestItem } from "./blog";

// Read side of the daily "Today's picks" edition (written by
// src/lib/daily-picks.ts in the worker). Kept apart from that module so the
// worker never imports next/cache.

export type DailyPickItem = DigestItem & {
  lang: "en" | "it";
};

export type DailyEdition = {
  // YYYY-MM-DD (UTC) of the edition shown, or null before the first one exists.
  date: string | null;
  sections: { category: string; items: DailyPickItem[] }[];
  total: number;
};

// Latest edition, shared by every visitor: public data only, so one shared
// cache entry is right. The worker revalidates the tag after each new edition;
// cacheLife('hours') is the fallback if that call ever fails.
export async function getLatestDailyEdition(): Promise<DailyEdition> {
  "use cache";
  cacheLife("hours");
  cacheTag(DAILY_PICKS_TAG);

  const latest = await prisma.dailyPick.findFirst({
    orderBy: { editionDate: "desc" },
    select: { editionDate: true },
  });
  if (!latest) return { date: null, sections: [], total: 0 };

  const picks = await prisma.dailyPick.findMany({
    where: { editionDate: latest.editionDate },
    orderBy: { rank: "asc" },
  });

  const sections: DailyEdition["sections"] = [];
  for (const p of picks) {
    let section = sections.at(-1);
    if (!section || section.category !== p.category) {
      section = { category: p.category, items: [] };
      sections.push(section);
    }
    section.items.push({
      id: p.id,
      title: p.title,
      url: p.link,
      sourceName: p.sourceName,
      feedUrl: p.feedUrl,
      feedCategory: p.category,
      blurb: p.excerpt || undefined,
      lang: p.lang === "it" ? "it" : "en",
    });
  }

  return {
    date: latest.editionDate.toISOString().slice(0, 10),
    sections,
    total: picks.length,
  };
}

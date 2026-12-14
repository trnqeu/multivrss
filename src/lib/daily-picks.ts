import { prisma } from "./prisma";
import { fetchAndParseFeed } from "./rss";
import { DomainGate } from "./domain-gate";
import { SUGGESTED_FEEDS, type SuggestedFeed } from "./suggested-feeds";
import { decodeHtmlEntities, stripHtml } from "./utils";
import { urlKey } from "./url-key";
import { selectPicks, truncateExcerpt, type PickCandidate } from "./daily-picks-select";

// Builds the daily "Today's picks" edition: fetches every suggested feed,
// picks a few fresh articles per category (src/lib/daily-picks-select.ts) and
// stores them in DailyPick. Run nightly by the worker (src/workers/feed-sync.ts),
// shown at /[lang]/today. Idempotent: rerunning replaces the same day's edition.

const MS_PER_DAY = 24 * 60 * 60 * 1000;
// An article picked in this many past editions is never picked again.
const DEDUPE_DAYS = 14;
// Editions older than this are deleted.
const KEEP_DAYS = 30;
// Our own blog is not a "suggestion".
const EXCLUDED_DOMAINS = new Set(["multivrss.com"]);
const MAX_TITLE_LENGTH = 300;

// UTC calendar day as a Date at 00:00 UTC (what a @db.Date column holds).
export function editionDateFor(now: Date): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

async function fetchCandidates(
  feed: SuggestedFeed,
  gate: DomainGate,
): Promise<PickCandidate[]> {
  const parsed = await gate.run(feed.url, () => fetchAndParseFeed(feed.url));
  const candidates: PickCandidate[] = [];
  for (const item of parsed.items) {
    const link = item.link ?? "";
    const key = urlKey(link);
    if (!key) continue;
    const pubTime = item.isoDate ? Date.parse(item.isoDate) : NaN;
    const raw = item.contentSnippet || stripHtml(item.summary || item.content || "");
    candidates.push({
      title: decodeHtmlEntities(item.title ?? "").trim().slice(0, MAX_TITLE_LENGTH),
      link,
      urlKey: key,
      excerpt: truncateExcerpt(decodeHtmlEntities(raw)),
      pubDate: Number.isNaN(pubTime) ? null : new Date(pubTime),
      sourceName: feed.name,
      feedUrl: feed.url,
      category: feed.category,
      lang: feed.lang ?? "en",
    });
  }
  return candidates;
}

export type DailyEditionResult = {
  editionDate: Date;
  picked: number;
  feedsOk: number;
  // Names of suggested feeds that failed or had no items: worth a look.
  feedsFailed: string[];
};

export async function buildDailyEdition(now: Date = new Date()): Promise<DailyEditionResult> {
  const editionDate = editionDateFor(now);
  const feeds = SUGGESTED_FEEDS.filter((f) => !EXCLUDED_DOMAINS.has(f.domain));
  const gate = new DomainGate(2);

  const results = await Promise.allSettled(feeds.map((f) => fetchCandidates(f, gate)));
  const candidates: PickCandidate[] = [];
  const feedsFailed: string[] = [];
  results.forEach((r, i) => {
    if (r.status === "fulfilled" && r.value.length > 0) candidates.push(...r.value);
    else feedsFailed.push(feeds[i].name);
  });

  const recent = await prisma.dailyPick.findMany({
    where: {
      editionDate: { gte: new Date(editionDate.getTime() - DEDUPE_DAYS * MS_PER_DAY), lt: editionDate },
    },
    select: { urlKey: true },
  });

  const categoryOrder = [...new Set(feeds.map((f) => f.category))];
  const picks = selectPicks(candidates, {
    now,
    recentUrlKeys: new Set(recent.map((r) => r.urlKey)),
    seed: editionDate.toISOString().slice(0, 10),
    categoryOrder,
  });

  await prisma.$transaction([
    prisma.dailyPick.deleteMany({ where: { editionDate } }),
    prisma.dailyPick.createMany({
      data: picks.map((p, rank) => ({
        editionDate,
        rank,
        category: p.category,
        sourceName: p.sourceName,
        feedUrl: p.feedUrl,
        lang: p.lang,
        title: p.title,
        link: p.link,
        urlKey: p.urlKey,
        excerpt: p.excerpt,
        pubDate: p.pubDate,
      })),
    }),
    prisma.dailyPick.deleteMany({
      where: { editionDate: { lt: new Date(editionDate.getTime() - KEEP_DAYS * MS_PER_DAY) } },
    }),
  ]);

  return { editionDate, picked: picks.length, feedsOk: feeds.length - feedsFailed.length, feedsFailed };
}

// Pure selection for the daily "Today's picks" edition (src/lib/daily-picks.ts).
// No I/O here, so the rules can be unit-tested in isolation.

export type PickCandidate = {
  title: string;
  link: string;
  urlKey: string;
  excerpt: string;
  pubDate: Date | null;
  sourceName: string;
  feedUrl: string;
  category: string;
  lang: "en" | "it";
};

export type SelectOptions = {
  now: Date;
  // urlKeys picked in recent editions: never picked again.
  recentUrlKeys: ReadonlySet<string>;
  // Varies the order from day to day while keeping one day's result stable.
  seed: string;
  // Category order of the edition (the SUGGESTED_FEEDS order).
  categoryOrder: readonly string[];
  perCategory?: number;
};

const HOUR_MS = 60 * 60 * 1000;
export const FRESH_WINDOW_MS = 36 * HOUR_MS;
export const FALLBACK_WINDOW_MS = 72 * HOUR_MS;
// Feeds with clocks slightly ahead are fine; items dated further out are not.
const FUTURE_TOLERANCE_MS = HOUR_MS;
export const DEFAULT_PER_CATEGORY = 3;
export const EXCERPT_MAX_LENGTH = 220;

// FNV-1a, 32 bit. Only used to shuffle deterministically, not for security.
export function seededHash(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

// Short lines (author, date) that some feeds put before the summary text.
const BYLINE_MAX_LENGTH = 80;
const BYLINE_SCAN_LINES = 6;
const DATE_RE = /\b\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}\b|\b\d{4}-\d{2}-\d{2}\b/;

// WordPress's default feed footer: "The post X appeared first on Site."
const WP_FOOTER_RE = /\s*The post .+ appeared first on [^.]+\.?\s*$/;

function normalizeForCompare(text: string): string {
  return text.replace(/\s+/g, " ").trim().toLowerCase();
}

// Removes what some feeds repeat at the top of the summary: the article title
// and a byline block (short lines ending in a date line, e.g. Drupal's
// "Author | Editor | Tue, 15/12/2026 - 03:10"). Expects the raw text with its
// line breaks; returns it on one line.
export function cleanExcerpt(raw: string, title: string): string {
  let lines = raw.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const normalizedTitle = normalizeForCompare(title);

  if (lines.length > 1 && normalizedTitle && normalizeForCompare(lines[0]) === normalizedTitle) {
    lines = lines.slice(1);
  }

  const head = lines.slice(0, BYLINE_SCAN_LINES);
  const dateIndex = head.findIndex((l) => l.length <= BYLINE_MAX_LENGTH && DATE_RE.test(l));
  const headIsShort = head.slice(0, dateIndex + 1).every((l) => l.length <= BYLINE_MAX_LENGTH);
  if (dateIndex !== -1 && headIsShort && lines.length > dateIndex + 1) {
    lines = lines.slice(dateIndex + 1);
  }

  let text = lines.join(" ").replace(/\s+/g, " ").replace(WP_FOOTER_RE, "").trim();
  // Same title repetition in a summary that had no line breaks.
  if (normalizedTitle && text.toLowerCase().startsWith(`${normalizedTitle} `)) {
    text = text.slice(normalizedTitle.length).trim();
  }
  return text;
}

// Shortens text to at most `max` characters, cutting at a word boundary.
export function truncateExcerpt(text: string, max: number = EXCERPT_MAX_LENGTH): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:]+$/, "")}…`;
}

// Picks up to `perCategory` articles per category, at most one per source.
// Within a category, only articles from the last 36 hours count; a category
// with none widens to 72 hours. Among eligible sources the order is a hash of
// the seed, so a busy outlet doesn't win every day just by publishing more.
export function selectPicks(candidates: readonly PickCandidate[], opts: SelectOptions): PickCandidate[] {
  const perCategory = opts.perCategory ?? DEFAULT_PER_CATEGORY;
  const now = opts.now.getTime();

  const usable = candidates.filter((c) => {
    if (!c.title.trim() || !c.urlKey || c.pubDate === null) return false;
    if (opts.recentUrlKeys.has(c.urlKey)) return false;
    const t = c.pubDate.getTime();
    return t <= now + FUTURE_TOLERANCE_MS && now - t <= FALLBACK_WINDOW_MS;
  });

  const byCategory = new Map<string, PickCandidate[]>();
  for (const c of usable) {
    const list = byCategory.get(c.category) ?? [];
    list.push(c);
    byCategory.set(c.category, list);
  }

  const picks: PickCandidate[] = [];
  const seenKeys = new Set<string>();

  for (const category of opts.categoryOrder) {
    const pool = byCategory.get(category);
    if (!pool) continue;

    const fresh = pool.filter((c) => now - c.pubDate!.getTime() <= FRESH_WINDOW_MS);
    const window = fresh.length > 0 ? fresh : pool;

    // Freshest article per source.
    const bestPerSource = new Map<string, PickCandidate>();
    for (const c of window) {
      const current = bestPerSource.get(c.feedUrl);
      if (!current || c.pubDate!.getTime() > current.pubDate!.getTime()) {
        bestPerSource.set(c.feedUrl, c);
      }
    }

    const ordered = [...bestPerSource.values()].sort(
      (a, b) =>
        seededHash(`${opts.seed}|${a.feedUrl}`) - seededHash(`${opts.seed}|${b.feedUrl}`) ||
        a.urlKey.localeCompare(b.urlKey),
    );

    let taken = 0;
    for (const c of ordered) {
      if (taken >= perCategory) break;
      if (seenKeys.has(c.urlKey)) continue;
      seenKeys.add(c.urlKey);
      picks.push(c);
      taken++;
    }
  }

  return picks;
}

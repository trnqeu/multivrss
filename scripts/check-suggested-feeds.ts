// Checks that every suggested feed (src/lib/suggested-feeds.ts) still answers
// and parses, and how fresh its latest item is. Read-only, touches no data.
//
//   npx tsx --env-file=.env --tsconfig tsconfig.test.json scripts/check-suggested-feeds.ts [candidates.json]
//
// With a JSON file ([{ "name": "...", "url": "..." }, ...]) it checks those
// URLs instead, to vet new sources before adding them to the list.
import { readFileSync } from "fs";
import { fetchAndParseFeed } from "../src/lib/rss";
import { SUGGESTED_FEEDS } from "../src/lib/suggested-feeds";

type Target = { name: string; url: string };

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const CONCURRENCY = 8;

function loadTargets(): Target[] {
  const file = process.argv[2];
  if (!file) return SUGGESTED_FEEDS.map(({ name, url }) => ({ name, url }));
  const parsed: unknown = JSON.parse(readFileSync(file, "utf8"));
  if (!Array.isArray(parsed)) throw new Error("Expected a JSON array of { name, url }.");
  return parsed.map((entry: unknown) => {
    const { name, url } = entry as Record<string, unknown>;
    if (typeof name !== "string" || typeof url !== "string") {
      throw new Error("Every entry needs a string name and url.");
    }
    return { name, url };
  });
}

async function check(target: Target): Promise<string> {
  try {
    const feed = await fetchAndParseFeed(target.url);
    const dates = feed.items
      .map((item) => (item.isoDate ? Date.parse(item.isoDate) : NaN))
      .filter((t) => !Number.isNaN(t));
    const latest = dates.length > 0 ? Math.max(...dates) : null;
    const age = latest === null ? "no dates" : `${((Date.now() - latest) / MS_PER_DAY).toFixed(1)}d ago`;
    const status = feed.items.length === 0 ? "EMPTY" : "OK";
    return `${status}\t${feed.items.length} items\t${age}\t${target.name}\t${target.url}`;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return `FAIL\t-\t-\t${target.name}\t${target.url}\t${message}`;
  }
}

async function main() {
  const targets = loadTargets();
  const results: string[] = new Array(targets.length);
  let next = 0;
  async function worker() {
    while (next < targets.length) {
      const i = next++;
      results[i] = await check(targets[i]);
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  for (const line of results) console.log(line);
  const failed = results.filter((l) => !l.startsWith("OK")).length;
  console.log(`\n${targets.length - failed}/${targets.length} OK`);
  process.exit(0);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});

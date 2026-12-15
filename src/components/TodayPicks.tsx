import { connection } from "next/server";
import { getLatestDailyEdition } from "@/lib/daily-picks-edition";
import type { Dictionary } from "@/lib/i18n";
import { DigestCard, DigestProvider } from "@/components/marketing/DigestCard";

interface Props {
  // Page language, so cards only carry `lang` when the article differs.
  lang: "en" | "it";
  strings: Dictionary["todayPage"];
  digestStrings: Dictionary["digest"];
  // Heading level of the category titles: 2 on /today (under the h1), 3
  // when nested under a section heading (dashboard).
  headingLevel?: 2 | 3;
}

// Latest "Today's picks" edition, grouped by category. Reads the database at
// request time (connection()) because the build has no database; the read
// itself is cached and shared (getLatestDailyEdition). Wrap in <Suspense>.
export default async function TodayPicks({ lang, strings, digestStrings, headingLevel = 2 }: Props) {
  await connection();
  const edition = await getLatestDailyEdition();

  if (edition.total === 0) {
    return (
      <p role="status" className="font-mono text-[12px] tracking-[0.12em] uppercase text-foreground/70 py-10">
        {strings.emptyState}
      </p>
    );
  }

  const Heading = headingLevel === 2 ? "h2" : "h3";
  const items = edition.sections.flatMap((s) => s.items);

  return (
    <DigestProvider items={items} strings={digestStrings}>
      <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-foreground/70 m-0 mb-6">
        <b className="text-foreground">
          {strings.editionLabel} {formatEditionDate(edition.date!, lang)}
        </b>
        {" · "}
        {edition.total} {strings.picksLabel}
      </p>
      <div className="today-picks">
        {edition.sections.map((section) => (
          <section key={section.category} aria-labelledby={`today-${section.category}`} className="border-t-2 border-foreground pt-6 pb-10">
            <Heading
              id={`today-${section.category}`}
              className="font-mono text-[11px] font-extrabold tracking-[0.24em] text-foreground uppercase m-0 mb-5"
            >
              {section.category}
            </Heading>
            <div className="grid grid-cols-1 min-[760px]:grid-cols-2 min-[1100px]:grid-cols-3 gap-5">
              {section.items.map((item) => (
                <DigestCard key={item.id} item={item} lang={item.lang === lang ? undefined : item.lang} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </DigestProvider>
  );
}

// "12 Dec 2026"-style label for an edition date (YYYY-MM-DD, UTC).
function formatEditionDate(date: string, lang: "en" | "it"): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString(lang === "it" ? "it-IT" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

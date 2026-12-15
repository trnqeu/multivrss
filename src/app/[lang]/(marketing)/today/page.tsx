import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary, isValidLang, localizedAlternates } from "@/lib/i18n";
import TodayPicks from "@/components/TodayPicks";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateStaticParams() {
  return [{ lang: "en" }, { lang: "it" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isValidLang(lang)) return {};
  const t = getDictionary(lang).todayPage;
  return {
    title: `${t.h1} · MultivRSS`,
    description: t.introBody,
    alternates: localizedAlternates(lang, "/today"),
  };
}

// Daily picks from the suggested sources, rebuilt every morning by the worker
// (src/lib/daily-picks.ts). The header is static; the list streams in.
export default async function TodayPage({ params }: Props) {
  const { lang } = await params;
  if (!isValidLang(lang)) notFound();

  const dict = getDictionary(lang);
  const t = dict.todayPage;

  return (
    <>
      <header className="px-[34px] pt-[80px] pb-[46px] max-[920px]:px-[22px] max-[920px]:pt-14 max-[920px]:pb-9">
        <div className="max-w-[1200px] mx-auto">
          <p className="font-mono text-[10.5px] font-bold tracking-[0.18em] text-terracotta uppercase mb-[22px]">
            {"//"} {t.kicker}
          </p>
          <h1 className="normal-case font-black text-[clamp(48px,6vw,104px)] leading-[0.95] tracking-[-0.035em] mb-[26px]">
            {t.h1}
          </h1>
          <div className="grid grid-cols-1 min-[920px]:grid-cols-[1.3fr_1fr] gap-12 items-end">
            <p className="text-[17px] leading-[1.6] text-black/60 m-0 max-w-[560px]">
              {t.introBody}
            </p>
            <div className="font-mono text-[11px] tracking-[0.14em] text-black/60 uppercase leading-[1.7] min-[920px]:text-right">
              <span>{t.updatedNote}</span>
              <br />
              <Link href={`/${lang}/sources`} className="text-black underline underline-offset-4 hover:text-terracotta">
                {t.allSourcesCta}
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="px-[34px] pb-24 max-[920px]:px-[22px]">
        <div className="max-w-[1200px] mx-auto">
          <Suspense
            fallback={
              <p role="status" aria-live="polite" className="font-mono text-[12px] tracking-[0.12em] uppercase text-black/60 py-10">
                {t.loading}
              </p>
            }
          >
            <TodayPicks lang={lang} strings={t} digestStrings={dict.digest} />
          </Suspense>
        </div>
      </div>
    </>
  );
}

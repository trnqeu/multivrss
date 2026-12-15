export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqCategory {
  /** Stable, untranslated key (e.g. "product") — used for DOM ids and the
   *  <details name="…"> grouping attribute, never rendered as text. */
  id: string;
  title: string;
  items: FaqItem[];
}

export interface Dictionary {
  nav: {
    openApp: string;
    githubLabel: string;
  };
  hero: {
    kicker: string;
    headline1: string;
    headline2: string;
    bodyIntro: string;
    bodyBold1: string;
    bodyMid: string;
    bodyBold2: string;
    bodySuffix: string;
    bodyReclaim: string;
    cta: string;
    subCta?: string;
  };
  blog: {
    kicker: string;
    title: string;
    subtitle: string;
    feedLabel: string;
    feedHint: string;
    seeAll: string;
  };
  sources: {
    kicker: string;
    title: string;
    subtitle: string;
    seeAll: string;
    add: string;
    footer: string;
  };
  sourcesPage: {
    kicker: string;
    h1: string;
    introBody: string;
    statsSourcesLabel: string;
    statsCategoriesLabel: string;
    searchLabel: string;
    searchPlaceholder: string;
    allChipLabel: string;
    resultsLabel: string;
    selectAllLabel: string;
    emptyState: string;
    bulkCountLabel: string;
    bulkDeselect: string;
    bulkAddButton: string;
    closingKicker: string;
    closingHeadlinePre: string;
    closingHeadlineAccent: string;
    closingHeadlineSuffix: string;
    closingBody: string;
    closingCta: string;
  };
  faqPage: {
    kicker: string;
    h1: string;
    introBody: string;
    aiDisclaimer: string;
    categories: FaqCategory[];
  };
  openSource: {
    kicker: string;
    title: string;
    body: string;
    facts: { label: string; value: string }[];
    githubCta: string;
    selfHostCta: string;
    newTabHint: string;
  };
  closing: {
    kicker: string;
    headlinePre: string;
    headlineAccent: string;
    headlineSuffix: string;
    body: string;
    cta: string;
    secondaryCta: string;
  };
  // "Today's picks" page (/[lang]/today, src/lib/daily-picks.ts).
  todayPage: {
    kicker: string;
    h1: string;
    introBody: string;
    editionLabel: string;
    picksLabel: string;
    updatedNote: string;
    loading: string;
    emptyState: string;
    allSourcesCta: string;
  };
  // Button/status strings for the digest-item cards rendered inside
  // "MultivRSS Digest" blog posts — see DigestItem in src/lib/blog.ts and
  // src/components/marketing/DigestCard.tsx.
  digest: {
    saveLabel: string;
    savedLabel: string;
    addFeedLabel: string;
    alreadySubscribedLabel: string;
    saveErrorMessage: string;
    addFeedErrorMessage: string;
  };
  footer: {
    tagline: string;
    partOf: string;
    madeBy: string;
  };
  meta: {
    home: {
      title: string;
      description: string;
    };
  };
}

import type { Dictionary } from "./types";

export const en: Dictionary = {
  nav: {
    openApp: "OPEN MULTIVRSS →",
    githubLabel: "MultivRSS source code on GitHub (opens in a new tab)",
  },
  hero: {
    kicker: "Read the web. Skip the noise.",
    headline1: "Feeds",
    headline2: "Bookmarks",
    bodyIntro:
      "MultivRSS is your Internet Reading Room. A minimalist workspace designed to manage the ",
    bodyBold1: "feeds you follow ",
    bodyMid: " and the ",
    bodyBold2: "links you save. ",
    bodySuffix: "",
    bodyReclaim: "",
    cta: "→ START HERE",
    subCta: "FREE & OPEN SOURCE",
  },
  blog: {
    kicker: "JOURNAL",
    title: "Thoughts from the MultivRSS.",
    subtitle:
      "Guides, product notes and short field manuals.",
    feedLabel: "Subscribe to feed",
    feedHint: "FEED: /blog/en.xml · /blog/it.xml",
    seeAll: "SEE ALL POSTS →",
  },
  sources: {
    kicker: "CURATED SOURCES",
    title: "Our favourite sources.",
    subtitle:
      "A hand-picked shelf to start from: no sponsorships, no rankings. Add any one to your reader; you'll be asked to sign up first.",
    seeAll: "SEE ALL SOURCES →",
    add: "ADD",
    footer: "PUBLIC SHELF · /sources · UPDATED WEEKLY · NO ACCOUNT NEEDED TO BROWSE",
  },
  sourcesPage: {
    kicker: "CURATED SOURCES · PUBLIC",
    h1: "The shelf.",
    introBody:
      "These are the feeds we actually read at MultivRSS: hand-picked, no sponsorships, no rankings. Search by name or topic, jump to a category, select multiple sources, and add them all at once.",
    statsSourcesLabel: "SOURCES",
    statsCategoriesLabel: "CATEGORIES · UPDATED WEEKLY",
    searchLabel: "Search sources",
    searchPlaceholder: "search source, domain, or topic…",
    allChipLabel: "ALL",
    resultsLabel: "results",
    selectAllLabel: "SELECT ALL",
    emptyState: "No sources found. Try a different search term.",
    bulkCountLabel: "sources selected",
    bulkDeselect: "DESELECT",
    bulkAddButton: "→ ADD SELECTED",
    closingKicker: "READY_TO_READ",
    closingHeadlinePre: "Add the whole ",
    closingHeadlineAccent: "shelf",
    closingHeadlineSuffix: ".",
    closingBody:
      "Create your reading room and import every source above in one move, then make it yours: add, remove, organize by category.",
    closingCta: "→ START FREE",
  },
  faqPage: {
    kicker: "QUESTIONS · ANSWERED",
    h1: "FAQ.",
    introBody:
      "Everything people ask us before signing up, in one place: what MultivRSS does, how your data is handled, what's free, and how the technical bits work.",
    aiDisclaimer:
      "This FAQ was drafted with AI assistance and reviewed by our team. If anything here looks off or out of date, let us know.",
    categories: [
      {
        id: "product",
        title: "Product & features",
        items: [
          {
            question: "What is MultivRSS?",
            answer:
              "An RSS reader and a reading list in one calm dashboard: subscribe to the feeds you follow, save any link you want to read later, and search across both.",
          },
          {
            question: "What's the difference between the Front Page and the River?",
            answer:
              "The Front Page is a personalized digest of what's worth reading right now. The River is the full chronological stream of everything from your feeds, oldest or newest first.",
          },
          {
            question: "How does the Front Page decide what to show me?",
            answer:
              "It rebuilds once a day. It leads with your For You strip, then groups the rest by category: for each category we first pull in articles from the sources you've been reading or saving from lately, then top up with the freshest unread articles from that category's other sources so it's never empty. Nothing you've already been shown there gets repeated.",
          },
          {
            question: "How is the For You strip picked?",
            answer:
              "For You looks at what you've actually read and saved over the last 30 days to figure out which sources you care about most, saved articles count more than ones you've just read. It then pulls the freshest unread articles from those sources, ranks them by how strong that signal is, and shuffles the top picks into the strip so it's not in the same order every day.",
          },
          {
            question: "What is Reader Mode?",
            answer:
              "A clean, in-app view of the full article — no ads, no distracting layout — extracted directly from the source page so you never have to leave MultivRSS to read.",
          },
          {
            question: "Does search cover my saved links too, or just my feeds?",
            answer:
              "Both. Search is unified across everything you subscribe to and everything you've saved, and you can filter results by category, time range, source, or read status.",
          },
          {
            question: "How often are my feeds updated?",
            answer:
              "Feeds sync automatically in the background. If you don't want to wait, there's also a manual sync button that refreshes everything right away.",
          },
        ],
      },
      {
        id: "account",
        title: "Account & privacy",
        items: [
          {
            question: "How do I create an account?",
            answer:
              "With an email and password (you'll verify your email first), or by continuing with your Google or GitHub account.",
          },
          {
            question: "Do you sell or share my data?",
            answer:
              "No. MultivRSS doesn't run ads or analytics trackers, and doesn't sell or rent your data. A short list of service providers (like our error-monitoring tool) help us run the product — see the Privacy Policy for the full list.",
          },
          {
            question: "Is MultivRSS open source? Can I self-host it?",
            answer:
              "Yes. The code is on GitHub (github.com/trnqeu/multivrss) under the MIT license, and SELF_HOSTING.md in the repository explains how to run your own copy with Docker.",
          },
          {
            question: "Can I delete my account and my data?",
            answer:
              "Yes: go to Settings → Account in the dashboard and use Delete account in the danger zone. Your account and all its data are deleted immediately and cannot be recovered.",
          },
        ],
      },
      {
        id: "saved-fading",
        title: "Saved items & fading",
        items: [
          {
            question: "Do my saved items stay forever?",
            answer:
              "Not if fading is on for your account. Saved items you never come back to slowly fade: first they lose their description, then their title, and in the end they disappear. Anything you keep returning to stays. New accounts start with fading on; accounts created before it existed have it off until you turn it on in Settings → Account.",
          },
          {
            question: "How fast do saved items fade?",
            answer:
              "An item you never touch again loses its description after about ten weeks. After about five months it becomes a trace: no title, only the site it came from, the month you saved it and its tags. After about nine months it is gone. Every time you come back to an item, the clock slows down for it.",
          },
          {
            question: "How do I keep something?",
            answer:
              "Use it. Opening a saved item, finding it with search, reading it in Reader Mode or editing its title and tags all give it more life, and reading counts the most. Coming back to something that was about to fade counts more than clicking it again and again while it is fresh. Each week, the Fading soon section at the top of your saved list shows what is about to lose something, with a Keep button for each item. There is no keep all: you choose one item at a time. Reading, searching or keeping an item also gives a little life to the saved items most closely related to it, by tags or words.",
          },
          {
            question: "Can a faded item come back?",
            answer:
              "No. What fades is deleted from our database, with no undo and no hidden copy. Coming back to a faded item stops it from fading further, but it doesn't bring back what it already lost. One honest caveat: our database backups are kept for 30 days, so a forgotten link can still exist in a backup for up to 30 days before it is gone for good.",
          },
          {
            question: "What happens to a saved article from one of my feeds?",
            answer:
              "Its text belongs to the feed, so fading never deletes it: it only changes how the article shows in your saved list. When the save itself is forgotten, the article goes back to being an ordinary feed item and follows the usual rule for unsaved articles.",
          },
          {
            question: "Can I turn fading off?",
            answer:
              "Yes, in Settings → Account. Turning it off stops all fading; anything already faded stays as it is. Turning it on later starts every saved item fresh. Links you import from Pocket, Instapaper or a CSV file also start fresh, whatever their original date.",
          },
          {
            question: "Why would a reading list forget things?",
            answer:
              "Because we save everything, reread little and forget nothing, and a list that only grows stops being read. Knowing that an item can fade is what makes you come back to the ones that matter. MultivRSS is part of Undurable (undurable.com), a lab that takes infinity away from machines and observes what the end gives back.",
          },
        ],
      },
      {
        id: "pricing",
        title: "Pricing & limits",
        items: [
          {
            question: "How much does MultivRSS cost?",
            answer: "MultivRSS is free to use. There's no paid plan today.",
          },
          {
            question: "Are there any limits on the free plan?",
            answer:
              "Two, and we'd rather tell you upfront: a maximum of 200 feeds per account, and an unsaved article is cleared about 90 days after it drops out of its source feed. What you save to your reading list stays for as long as you come back to it: see Saved items & fading above.",
          },
          {
            question: "How long do unsaved articles stay?",
            answer:
              "As long as the source feed still lists them, plus roughly 90 days after they fall off it. Save an article to your reading list any time before then and it stays saved for as long as you come back to it.",
          },
          {
            question: "Will there be a paid plan in the future?",
            answer:
              "Possibly, but nothing is decided or live yet — the free tier isn't a time-limited trial. If that changes, we'll announce it clearly, here and elsewhere.",
          },
        ],
      },
      {
        id: "technical",
        title: "Technical",
        items: [
          {
            question: "What kinds of feeds can I subscribe to?",
            answer:
              "Any standard RSS or Atom feed URL. Plenty of sites without an obvious feed still expose one — see our Tips & Tricks page for URL tricks covering Google News, Substack, Reddit, YouTube, Medium, WordPress, GitHub, and more.",
          },
          {
            question: "Can I subscribe to a YouTube channel?",
            answer:
              "Yes — paste a channel URL (or a @handle) and MultivRSS resolves it to that channel's video feed automatically.",
          },
          {
            question: "Can I import or export my feed list?",
            answer:
              "Yes, from Settings: export all your feed sources to CSV any time, or import a CSV file to bulk-add feeds (a URL column is required; category and title columns are optional).",
          },
          {
            question: "Is there a browser extension?",
            answer:
              "Not yet — it's on our roadmap. The API it will use to add feeds and save articles already exists today.",
          },
          {
            question: "Can I install MultivRSS on my phone or desktop?",
            answer:
              "Yes — MultivRSS is an installable app. On Android and desktop Chrome or Edge, look for \"Install\" in the browser menu. On iOS, use Safari's Share menu and choose \"Add to Home Screen\".",
          },
        ],
      },
    ],
  },
  openSource: {
    kicker: "OPEN SOURCE",
    title: "You want it? Host it yourself!",
    body:
      "MultivRSS is open source under the MIT license. Use the hosted version, or install your own copy for free on any server with Docker: the code, the setup guide and the issue tracker are all on GitHub.",
    facts: [
      { label: "LICENSE", value: "MIT" },
      { label: "STACK", value: "Next.js · PostgreSQL · Redis" },
      { label: "DEPLOY", value: "Docker Compose" },
    ],
    githubCta: "→ VIEW ON GITHUB ↗",
    selfHostCta: "SELF-HOSTING GUIDE ↗",
    newTabHint: "(opens in a new tab)",
  },
  closing: {
    kicker: "END_OF_FEED",
    headlinePre: "Reclaim your ",
    headlineAccent: "attention",
    headlineSuffix: ".",
    body: "Remember when the internet was good? MultivRSS is where you come to read the internet in peace: just your updates and your bookmarks, in an open format that's yours and built to last.",
    cta: "→ CREATE YOUR ACCOUNT",
    secondaryCta: "READ THE BLOG ↗",
  },
  todayPage: {
    kicker: "TODAY'S PICKS",
    h1: "Worth reading today.",
    introBody:
      "Every morning we pick a few fresh articles from the sources we suggest, a handful per topic. Nothing here is tailored to you or ranked by clicks: just recent pieces from feeds we trust, picked a little differently each day. Save the ones you like, or add their source to your feeds.",
    editionLabel: "EDITION",
    picksLabel: "PICKS",
    updatedNote: "NEW EDITION EVERY DAY AT 05:00 UTC · NO ACCOUNT NEEDED TO BROWSE",
    loading: "Loading today's picks…",
    emptyState: "Today's edition isn't ready yet. Come back in a little while.",
    allSourcesCta: "Browse all sources →",
  },
  digest: {
    saveLabel: "Save",
    savedLabel: "Saved",
    addFeedLabel: "Add feed",
    alreadySubscribedLabel: "Already in your feeds",
    saveErrorMessage: "Couldn't save. Try again.",
    addFeedErrorMessage: "Couldn't add. Try again.",
  },
  footer: {
    tagline: "An RSS aggregator and reading list in one open-format dashboard. Ad-free, calm, yours.",
    partOf: "PART OF",
    madeBy: "MADE BY",
  },
  meta: {
    home: {
      title: "MultivRSS · Read the open web. Save what matters.",
      description:
        "Your Internet Reading Room. All your RSS feeds and bookmarks in one calm, minimal dashboard.",
    },
  },
};

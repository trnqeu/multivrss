-- CreateTable
CREATE TABLE "DailyPick" (
    "id" TEXT NOT NULL,
    "editionDate" DATE NOT NULL,
    "rank" INTEGER NOT NULL,
    "category" TEXT NOT NULL,
    "sourceName" TEXT NOT NULL,
    "feedUrl" TEXT NOT NULL,
    "lang" TEXT NOT NULL DEFAULT 'en',
    "title" TEXT NOT NULL,
    "link" TEXT NOT NULL,
    "urlKey" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL,
    "pubDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DailyPick_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DailyPick_editionDate_rank_idx" ON "DailyPick"("editionDate", "rank");

-- CreateIndex
CREATE UNIQUE INDEX "DailyPick_editionDate_urlKey_key" ON "DailyPick"("editionDate", "urlKey");

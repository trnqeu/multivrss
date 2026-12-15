import { Worker } from 'bullmq'
import { connection, dailyPicksQueue, feedScanQueue, savedFadingQueue, type FeedSyncJobData, type SavedEncounterJobData } from '@/lib/queue'
import { syncFeed } from '@/lib/rss'
import { DomainGate } from '@/lib/domain-gate'
import { triggerRevalidate, triggerRevalidateDailyPicks } from '@/lib/revalidate'
import { runFeedSyncScan } from '@/lib/feed-sync-scheduler'
import { runSavedFading } from '@/lib/saved-fading'
import { applyEncounters, backfillUrlKeys } from '@/lib/fading-encounters'
import { buildDailyEdition } from '@/lib/daily-picks'

const gate = new DomainGate(2)

const SCAN_INTERVAL_MS = 5 * 60 * 1000

const worker = new Worker<FeedSyncJobData>(
  'feed-sync',
  async (job) => {
    const { sourceId, userId, url } = job.data
    await gate.run(url, () => syncFeed(sourceId))
    await triggerRevalidate(userId)
  },
  {
    connection,
    concurrency: 10,
  }
)

const scanWorker = new Worker(
  'feed-scan',
  async () => {
    const { enqueued, purged } = await runFeedSyncScan()
    console.log(`Feed scan: enqueued ${enqueued} sync jobs, purged ${purged} old items`)
  },
  { connection }
)

// Nightly saved-item fading. SAVED_FADING_DRY_RUN=1 counts without writing:
// run it that way on staging first.
const fadingWorker = new Worker(
  'saved-fading',
  async () => {
    const dryRun = process.env.SAVED_FADING_DRY_RUN === '1'
    if (!dryRun) {
      const keyed = await backfillUrlKeys()
      if (keyed > 0) console.log(`Saved fading: backfilled ${keyed} URL keys`)
    }
    const { faded, traced, forgotten, userIds } = await runSavedFading({ dryRun })
    console.log(
      `Saved fading${dryRun ? ' (dry run)' : ''}: faded ${faded}, traced ${traced}, forgotten ${forgotten}, users ${userIds.length}`,
    )
    for (const userId of userIds) await triggerRevalidate(userId)
  },
  { connection }
)

// Fading encounters (SAVED_FADING_ENCOUNTERS=1): queued on save, applied here.
const encounterWorker = new Worker<SavedEncounterJobData>(
  'saved-encounters',
  async (job) => {
    const touched = await applyEncounters(job.data)
    if (touched > 0) console.log(`Saved encounters: ${touched} items touched`)
  },
  { connection, concurrency: 5 }
)

// Nightly "Today's picks" edition from the suggested feeds (/[lang]/today).
// Feeds that fail or come back empty are logged by name: that's the cue to
// fix or drop them in src/lib/suggested-feeds.ts.
const dailyPicksWorker = new Worker(
  'daily-picks',
  async () => {
    const { editionDate, picked, feedsOk, feedsFailed } = await buildDailyEdition()
    console.log(`Daily picks ${editionDate.toISOString().slice(0, 10)}: ${picked} picks from ${feedsOk} feeds`)
    if (feedsFailed.length > 0) {
      console.warn(`Daily picks: ${feedsFailed.length} suggested feeds failed or empty:`)
      for (const { name, reason } of feedsFailed) console.warn(`  - ${name}: ${reason}`)
    }
    await triggerRevalidateDailyPicks()
  },
  { connection }
)

const shutdown = async () => {
  await worker.close()
  await scanWorker.close()
  await fadingWorker.close()
  await encounterWorker.close()
  await dailyPicksWorker.close()
  process.exit(0)
}

process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)

Promise.all([
  feedScanQueue.upsertJobScheduler('stale-feed-scan', { every: SCAN_INTERVAL_MS }),
  savedFadingQueue.upsertJobScheduler('saved-fading-daily', { pattern: '30 4 * * *' }),
  dailyPicksQueue.upsertJobScheduler('daily-picks-daily', { pattern: '0 5 * * *' }),
])
  .then(() => console.log('Feed sync worker started'))
  .catch((err: unknown) => {
    console.error('Failed to register job schedulers:', err)
    process.exit(1)
  })

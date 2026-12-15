// Builds today's "Today's picks" edition by hand (the worker does it nightly).
//
//   npx tsx --env-file=.env --tsconfig tsconfig.test.json scripts/build-daily-picks.ts
import { buildDailyEdition } from "../src/lib/daily-picks";

buildDailyEdition()
  .then(({ editionDate, picked, feedsOk, feedsFailed }) => {
    console.log(`Edition ${editionDate.toISOString().slice(0, 10)}: ${picked} picks from ${feedsOk} feeds`);
    for (const { name, reason } of feedsFailed) console.log(`  failed: ${name}: ${reason}`);
    process.exit(0);
  })
  .catch((err: unknown) => {
    console.error(err);
    process.exit(1);
  });

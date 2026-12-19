import { runPendingWatchesScan } from '../lib/worker/crawler-worker';
import { sendDailyDigests } from '../lib/notifications/digest';

const POLL_INTERVAL_MS = parseInt(process.env.WORKER_POLL_INTERVAL_MS || '60000', 10); // Check every 60s
let isRunning = true;

async function startWorkerLoop() {
  console.log(`=========================================`);
  console.log(`[Notice Watch] Background Worker Started`);
  console.log(`Polite User-Agent: ${process.env.BOT_USER_AGENT || 'NoticeWatchBot/1.0'}`);
  console.log(`Poll interval: ${POLL_INTERVAL_MS / 1000}s`);
  console.log(`Scope: STRICTLY user-added websites only.`);
  console.log(`=========================================`);

  let lastDigestCheck = 0;

  while (isRunning) {
    try {
      console.log(`[Worker] Checking for due watches...`);
      const results = await runPendingWatchesScan(10);

      if (results.length > 0) {
        console.log(`[Worker] Processed ${results.length} watches:`);
        for (const r of results) {
          console.log(
            `  - Watch "${r.watchName}": ${r.status} (${r.pagesScanned} pages scanned, ${r.newAlertsCreated} new alerts) in ${r.durationMs}ms`
          );
        }
      } else {
        console.log(`[Worker] No watches currently due.`);
      }

      // Check daily digest once every 24 hours or on schedule
      const now = Date.now();
      if (now - lastDigestCheck > 24 * 60 * 60 * 1000) {
        lastDigestCheck = now;
        await sendDailyDigests();
      }
    } catch (err) {
      console.error(`[Worker Loop Error]`, err);
    }

    if (!isRunning) break;
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }

  console.log(`[Notice Watch] Background Worker Stopped cleanly.`);
}

process.on('SIGINT', () => {
  console.log(`\nStopping background worker...`);
  isRunning = false;
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log(`\nStopping background worker...`);
  isRunning = false;
  process.exit(0);
});

startWorkerLoop().catch((err) => {
  console.error(`Worker startup failure:`, err);
  process.exit(1);
});

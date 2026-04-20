// src/lib/smsRetryWorker.js
// Retries failed SMS messages every 5 minutes, up to 3 attempts total.
const prisma = require("./prisma");
const { sendViaGateway, isEnabled, formatPhone } = require("./smsGateway");

const RETRY_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_ATTEMPTS = 3;

let timer = null;

async function retryFailed() {
  if (!isEnabled()) return;

  const failed = await prisma.smsQueue.findMany({
    where: {
      status: "FAILED",
      attempts: { lt: MAX_ATTEMPTS },
    },
    take: 50,
    orderBy: { createdAt: "asc" },
  });

  if (failed.length === 0) return;

  console.log(`SMS retry worker: retrying ${failed.length} failed message(s)`);

  await Promise.allSettled(
    failed.map(async (sms) => {
      try {
        await sendViaGateway(formatPhone(sms.phone), sms.message);
        await prisma.smsQueue.update({
          where: { id: sms.id },
          data: {
            status: "SENT",
            attempts: { increment: 1 },
            sentAt: new Date(),
            error: null,
          },
        });
      } catch (err) {
        const nextAttempts = sms.attempts + 1;
        await prisma.smsQueue.update({
          where: { id: sms.id },
          data: {
            attempts: { increment: 1 },
            // After max attempts, mark as permanently failed
            status: nextAttempts >= MAX_ATTEMPTS ? "FAILED" : "FAILED",
            error: err.message,
          },
        });
      }
    }),
  );
}

function start() {
  if (timer) return;
  // Run once shortly after startup, then every 5 minutes
  setTimeout(async () => {
    await retryFailed().catch((e) =>
      console.error("SMS retry error:", e.message),
    );
    timer = setInterval(async () => {
      await retryFailed().catch((e) =>
        console.error("SMS retry error:", e.message),
      );
    }, RETRY_INTERVAL_MS);
  }, 30_000); // first run 30s after boot

  console.log("SMS retry worker started (interval: 5 min, max attempts: 3)");
}

function stop() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

module.exports = { start, stop };

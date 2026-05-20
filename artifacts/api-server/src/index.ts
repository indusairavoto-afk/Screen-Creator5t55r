import app from "./app.js";
import { logger } from "./lib/logger.js";
import { runMigrations } from "stripe-replit-sync";
import { getStripeSync } from "./stripeClient.js";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

async function initStripe(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    logger.warn("DATABASE_URL not set — skipping Stripe init");
    return;
  }

  logger.info("Initializing Stripe schema...");
  await runMigrations({ databaseUrl });
  logger.info("Stripe schema ready");

  const stripeSync = await getStripeSync();

  const webhookDomain = process.env.REPLIT_DOMAINS?.split(",")[0];
  if (webhookDomain) {
    const webhookUrl = `https://${webhookDomain}/api/stripe/webhook`;
    await stripeSync.findOrCreateManagedWebhook(webhookUrl);
    logger.info({ webhookUrl }, "Stripe webhook configured");
  }

  stripeSync.syncBackfill()
    .then(() => logger.info("Stripe backfill sync complete"))
    .catch((err: unknown) => logger.error({ err }, "Stripe backfill sync error"));
}

app.listen(port, async (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");

  try {
    await initStripe();
  } catch (err: unknown) {
    logger.warn({ err }, "Stripe init skipped (integration not yet connected)");
  }
});

import { getDb } from './db';

/**
 * Boot-time bootstrap: seeds demo data ONLY when the database has no businesses.
 * Safe to run on every start — on an ephemeral disk (Render free tier) it repopulates
 * after a cold start; on a persistent disk it is a no-op once data exists.
 * Run via tsx (npm run seed:once); not part of the Next.js build.
 */
async function main() {
  const db = getDb();
  const hasTable = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='businesses'")
    .get();
  const count = hasTable
    ? (db.prepare('SELECT COUNT(*) AS c FROM businesses').get() as { c: number }).c
    : 0;

  if (count === 0) {
    console.log('[seed-once] empty database — seeding demo data…');
    await import('./seed');
    console.log('[seed-once] seed complete.');
  } else {
    console.log(`[seed-once] database already has ${count} business(es) — skipping seed.`);
  }
}

main();

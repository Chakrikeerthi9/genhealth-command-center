// One-time setup script: inserts the 3 real GenHealth content pieces from
// seed-data.ts. Run with `npm run seed` after DATABASE_URL is set and
// db/schema.sql has been applied.
import "dotenv/config";
import postgres from "postgres";
import { SEED_ITEMS } from "./seed-data";

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Copy .env.local.example to .env.local and fill it in.");
  }

  const isLocal = /(localhost|127\.0\.0\.1)/.test(connectionString);
  const sql = postgres(connectionString, { prepare: false, ssl: isLocal ? false : "require" });

  for (const item of SEED_ITEMS) {
    if (item.title.startsWith("TODO:")) {
      throw new Error(`scripts/seed-data.ts still has placeholder text for "${item.title}" — fill in the real content first.`);
    }
    await sql`
      insert into content (title, channel, status, scheduled_date, body, created_by, updated_at)
      values (${item.title}, ${item.channel}, ${item.status}, ${item.scheduled_date}, ${item.body}, ${item.created_by}, now())
    `;
    console.log(`Seeded: [${item.channel}] ${item.title}`);
  }

  await sql.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

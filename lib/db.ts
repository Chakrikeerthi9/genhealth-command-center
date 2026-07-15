import postgres from "postgres";

// Reuse the client across invocations in the same serverless instance.
// `prepare: false` is required for Supabase's pooled (pgbouncer, port 6543)
// connection since transaction-mode pgbouncer doesn't support prepared statements.
const globalForDb = globalThis as unknown as { sql?: ReturnType<typeof postgres> };

// Lazily constructed so importing this module (e.g. during `next build`'s
// route analysis) never fails just because DATABASE_URL isn't set yet —
// the error only surfaces when a query actually runs.
export function getSql() {
  if (globalForDb.sql) return globalForDb.sql;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. See .env.local.example.");
  }

  const isLocal = /(localhost|127\.0\.0\.1)/.test(connectionString);

  const client = postgres(connectionString, {
    prepare: false,
    ssl: isLocal ? false : "require",
    max: 1,
    idle_timeout: 20,
  });

  globalForDb.sql = client;
  return client;
}

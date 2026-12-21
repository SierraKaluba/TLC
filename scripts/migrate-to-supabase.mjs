import postgres from "postgres";

const sourceUrl = process.env.SOURCE_DATABASE_URL || process.env.DATABASE_URL;
const targetUrl = process.env.SUPABASE_DATABASE_URL;

if (!sourceUrl) throw new Error("DATABASE_URL or SOURCE_DATABASE_URL must point to the PostgreSQL database whose data should be kept.");
if (!targetUrl) throw new Error("SUPABASE_DATABASE_URL must contain the Supabase Session pooler connection string.");
if (sourceUrl === targetUrl) throw new Error("Source and destination connection strings must be different.");

const source = postgres(sourceUrl, { max: 1, connect_timeout: 10, idle_timeout: 10 });
const target = postgres(targetUrl, { max: 1, connect_timeout: 10, idle_timeout: 10, ssl: "require" });

try {
  const records = await source`SELECT seq, collection, id, data, created_at, updated_at FROM records ORDER BY seq`;
  const migrations = await source`SELECT name, applied_at FROM tlc_migrations ORDER BY name`;

  await target.begin(async (tx) => {
    await tx`CREATE TABLE IF NOT EXISTS records (
      seq BIGSERIAL PRIMARY KEY,
      collection TEXT NOT NULL,
      id TEXT NOT NULL,
      data JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (collection, id)
    )`;
    await tx`CREATE TABLE IF NOT EXISTS tlc_migrations (
      name TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;

    const existing = await tx`SELECT
      (SELECT COUNT(*)::int FROM records) AS records,
      (SELECT COUNT(*)::int FROM tlc_migrations) AS migrations`;
    if (existing[0].records !== 0 || existing[0].migrations !== 0) {
      throw new Error("Supabase already contains TLC records or migration markers. Nothing was changed.");
    }

    for (const row of records) {
      await tx`INSERT INTO records (seq, collection, id, data, created_at, updated_at)
        VALUES (${row.seq}, ${row.collection}, ${row.id}, ${tx.json(row.data)}, ${row.created_at}, ${row.updated_at})`;
    }
    for (const row of migrations) {
      await tx`INSERT INTO tlc_migrations (name, applied_at) VALUES (${row.name}, ${row.applied_at})`;
    }

    if (records.length > 0) {
      await tx`SELECT setval(pg_get_serial_sequence('records', 'seq'), ${records.at(-1).seq}, true)`;
    }
  });

  console.log(`Migration complete: ${records.length} records and ${migrations.length} migration markers copied.`);
  console.log("The source database was not changed. Set DATABASE_URL to the Supabase URL only after checking the copied data.");
} finally {
  await Promise.all([source.end(), target.end()]);
}

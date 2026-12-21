# TLC production deployment

TLC is a Next.js application using PostgreSQL. Supabase can host the production database while the app remains on Hostinger.

The `records` table stores `collection`, `id`, `data` (JSONB), `seq`, and timestamps. The app initializes this schema and imports seed files only if the seed migration marker is absent.

For a new Supabase project, use the Session pooler connection string from the dashboard's Connect panel. Set `DATABASE_URL`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` in Hostinger's private environment settings. Supabase database credentials must never be committed.

For a local-to-Supabase migration, leave `DATABASE_URL` pointing to the current local database and put the Supabase Session pooler URI in `SUPABASE_DATABASE_URL` in `.env.local`, then run `pnpm migrate:supabase`. Set `SOURCE_DATABASE_URL` only if the data to preserve is in a different database. The script copies all rows in `records` and `tlc_migrations` in one transaction and refuses to write if the destination already has records or migration markers. After confirming the copied data, change `DATABASE_URL` to the Supabase URI locally and in Hostinger, then redeploy.

Keep a backup of the source database before migration. The legacy SQLite backup utility does not back up the PostgreSQL database.

## Admin image uploads

The admin image picker uploads local JPEG, PNG, WebP, AVIF, or GIF files (up to 5 MB) to a public Supabase Storage bucket named `tlc-media`. The upload API creates that bucket on the first upload if it does not exist. Configure `SUPABASE_SERVICE_ROLE_KEY` as a private server-side environment variable in `.env.local` and Hostinger. You may set `SUPABASE_URL` explicitly; otherwise the app derives the project URL from its Supabase database connection string. Never prefix the service role key with `NEXT_PUBLIC_` or commit its value.

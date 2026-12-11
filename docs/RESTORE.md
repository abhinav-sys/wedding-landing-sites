# Restoring Kalash Database Backups

Nightly encrypted PostgreSQL custom-format dumps (`kalash-*.dump.gpg`) are created by [`.github/workflows/db-backup.yml`](../.github/workflows/db-backup.yml) and stored as GitHub Actions artifacts for 14 days.

## Prerequisites

- `gpg` (GnuPG)
- PostgreSQL 17 client tools (`pg_restore`, `psql`)
- The `BACKUP_PASSPHRASE` used by the GitHub Action
- Target Supabase project's **direct** Postgres connection string (`postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres` or direct IPv6 host)

## 1. Download & Decrypt

1. Open GitHub → **Actions** → **Nightly Database Backup** → select the latest green run → download the `kalash-db-backup-<run_id>` artifact zip.
2. Unzip it to get `kalash-<timestamp>.dump.gpg`.
3. Decrypt the dump:

```bash
gpg --decrypt --batch --passphrase "<BACKUP_PASSPHRASE>" \
  -o kalash.dump kalash-<timestamp>.dump.gpg
```

(Or omit `--batch --passphrase ...` to be prompted interactively.)

## 2. Restore into a Fresh Free Supabase Project

1. Create a new Supabase project and apply the repository's schema migrations first if needed, or restore directly into an empty `postgres` database.
2. Set `TARGET_DB_URL` to the new project's Postgres connection string (session mode / port 5432, not transaction pooler 6543).
3. Run `pg_restore`:

```bash
pg_restore \
  --dbname="$TARGET_DB_URL" \
  --no-owner \
  --no-privileges \
  --clean \
  --if-exists \
  --verbose \
  kalash.dump
```

> **Note:** On a managed Supabase instance, `pg_restore` may emit harmless warnings about `auth`, `storage`, or `supabase_admin` schemas/extensions that already exist. Verify your `public` tables afterwards:
> ```bash
> psql "$TARGET_DB_URL" -c "\dt public.*"
> ```

4. Delete the decrypted `kalash.dump` from disk when finished:

```bash
rm -f kalash.dump
```

## 3. Local Throwaway Restore Drill (Docker)

To verify a backup file without touching production:

```bash
# 1. Start throwaway Postgres 17
docker run -d --name kalash-restore-drill \
  -e POSTGRES_PASSWORD=drillpass \
  -e POSTGRES_DB=kalash_drill \
  -p 55432:5432 \
  postgres:17-alpine

# 2. Restore decrypted dump
pg_restore \
  --dbname="postgresql://postgres:drillpass@127.0.0.1:55432/kalash_drill" \
  --no-owner \
  --no-privileges \
  kalash.dump

# 3. Verify row counts
psql "postgresql://postgres:drillpass@127.0.0.1:55432/kalash_drill" \
  -c "SELECT schemaname, relname, n_live_tup FROM pg_stat_user_tables ORDER BY relname;"

# 4. Tear down throwaway container
docker rm -f kalash-restore-drill
rm -f kalash.dump
```

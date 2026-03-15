# Deployment Runbook for kuna.my

This runbook covers the first manual deployment for `https://kuna.my` on `jhserver`. It stays focused on the production stack, database seed, backup, restore smoke test, rollback, and certificate renewal.

## Production env file

1. Copy the template and fill in real values on the server only.
2. Keep `.env.production.example` in git as placeholders only.

```bash
cp .env.production.example .env
```

Required production values:

- `NEXTAUTH_URL=https://kuna.my`
- `AUTH_TRUST_HOST=true` because Auth.js is behind nginx and must trust forwarded host/proto headers
- `DATABASE_URL=postgresql://nakyung:<db-password>@db:5432/nakyung_museum`
- `POSTGRES_USER=nakyung`
- `POSTGRES_PASSWORD=<db-password>`
- `POSTGRES_DB=nakyung_museum`
- `NEXTAUTH_SECRET=<generate a fresh value with openssl rand -base64 32>`
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`
- `UPLOAD_DIR=./public/uploads`
- `MAX_FILE_SIZE=10485760`

The admin dashboard lives at `/dashboard`. Unauthenticated requests are redirected to `/api/auth/signin?callbackUrl=/dashboard`.

## First deploy

Transfer the repository without local build artifacts:

```bash
rsync -avz --exclude node_modules --exclude .next --exclude .git /mnt/c/Project/Naboong/ jhserver:~/nakyung-museum/
```

Connect to the host and prepare the production env file:

```bash
ssh jhserver
cd ~/nakyung-museum
cp .env.production.example .env
```

Set real values in `.env`, then bring up the HTTP-first stack:

```bash
docker compose up -d --build
docker compose ps
docker compose exec db pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"
```

Apply schema changes and seed the admin account with the deploy tools profile:

```bash
docker compose --profile tools run --rm tools npx drizzle-kit push
docker compose --profile tools run --rm tools npm run seed:admin
```

Verify the HTTP deploy before TLS cutover:

```bash
curl -I http://kuna.my/
curl -I http://kuna.my/exhibition
curl -I http://kuna.my/about
curl -I http://kuna.my/dashboard
```

Expected admin behavior: `/dashboard` redirects to `/api/auth/signin?callbackUrl=/dashboard` until you sign in.

Issue the certificate and switch to the TLS nginx config:

```bash
docker compose stop nginx
sudo certbot certonly --standalone -d kuna.my --email cbkjh0225@gmail.com --agree-tos --non-interactive
cp nginx/nginx-ssl.conf nginx/nginx.conf
docker compose up -d nginx
curl -I https://kuna.my
curl -I http://kuna.my
```

## Backup

Create a dated PostgreSQL backup on the server in custom format so `pg_restore` can inspect it quickly:

```bash
mkdir -p ~/backups
docker compose exec -T db pg_dump -U "$POSTGRES_USER" -Fc "$POSTGRES_DB" > ~/backups/nakyung-museum-$(date +%Y%m%d-%H%M%S).dump
ls -lh ~/backups/nakyung-museum-*.dump
```

## Restore smoke test

Smoke test the latest backup with `pg_restore`, then restore it into a disposable PostgreSQL container and check that expected tables exist:

```bash
BACKUP_FILE=$(ls -t ~/backups/nakyung-museum-*.dump | sed -n '1p')
pg_restore --list "$BACKUP_FILE"
docker run --rm -v "$HOME/backups:/backups:ro" -e POSTGRES_PASSWORD=restorepass postgres:16-alpine sh -lc 'docker-entrypoint.sh postgres & pid=$! && until pg_isready -U postgres >/dev/null 2>&1; do sleep 1; done && createdb -U postgres restore_smoke && pg_restore -U postgres -d restore_smoke /backups/'"$(basename "$BACKUP_FILE")"' && psql -U postgres -d restore_smoke -c "\\dt" && kill "$pid" && wait "$pid"'
```

If `pg_restore --list` succeeds and `\dt` lists application tables in `restore_smoke`, the backup is readable.

## Rollback

Use rollback if the new release is unhealthy after deployment.

1. Stop the current stack.
2. Re-deploy the last known good checkout with the same `.env` and persistent volumes.
3. Start services again and re-check HTTPS.

```bash
docker compose down
git checkout <last-known-good-commit>
docker compose up -d --build
curl -I https://kuna.my
```

`docker compose down` stops services but keeps the named `db-data` and `uploads` volumes, so database content and uploaded files remain available for the rollback target.

## Certificate renewal

Run the renewal dry run after the first certificate is issued and any time nginx or certbot setup changes:

```bash
sudo certbot renew --dry-run
```

If the dry run succeeds, renewals are ready for `kuna.my`.

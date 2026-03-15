# Deploy Nakyung Museum to jhserver (kuna.my) — First Production Deployment

## TL;DR

> **Quick Summary**: SSH into jhserver (168.107.25.12), stand up the Docker Compose production stack (Next.js + PostgreSQL + Nginx), initialise the database with Drizzle + admin seed, issue a Let's Encrypt TLS certificate for `kuna.my` via certbot, and verify the full HTTPS surface including admin auth and persistence.
>
> **Deliverables**:
> - Live public museum at `https://kuna.my`
> - Live admin CMS at `https://kuna.my/dashboard`
> - HTTPS with auto-renewable Let's Encrypt certificate
> - Persistent PostgreSQL data and upload volumes
> - Documented backup/restore and rollback procedure
>
> **Estimated Effort**: Medium (single-host manual deployment)
> **Parallel Execution**: YES — 3 waves + final verification
> **Critical Path**: Local prep → Server bootstrap → HTTP deploy + DB init → TLS cutover → Post-deploy verification

---

## Context

### Original Request
User wants the completed nakyung-museum project deployed to jhserver for the first time, with HTTPS on the domain `kuna.my`.

### Interview Summary
**Key Decisions**:
- Protocol: HTTPS with Let's Encrypt via certbot
- Domain: `kuna.my` → A record pointing to `168.107.25.12` (TTL 600, already set)
- Certbot email: `cbkjh0225@gmail.com`
- First deployment: full server bootstrap from scratch
- SSH: `ubuntu@168.107.25.12` via configured key in `~/.ssh/config` as `Host jhserver`
- Upload storage: Docker volume (existing `uploads:` volume in docker-compose.yml)
- Downtime policy: brief planned downtime acceptable for first deployment

### Metis Review
**Identified Gaps** (addressed):
- Migration/seed path: production `runner` image lacks `drizzle-kit`/`tsx`; resolved by adding a `tools` Compose profile using the `builder` stage
- TLS bootstrap order: HTTP must be verified before certbot; resolved by staged HTTP-first → TLS-cutover approach
- Persistence proof: no restart survival test; resolved by including explicit restart + re-verify acceptance gates
- Backup gap: no day-1 backup procedure; resolved by including `pg_dump` + restore smoke test
- App healthcheck: Compose only checks Postgres; resolved by adding app readiness verification before TLS cutover

---

## Work Objectives

### Core Objective
Deploy the nakyung-museum stack to jhserver as `https://kuna.my` with persistent data, TLS, and a verified admin login, in a single manual deployment session.

### Concrete Deliverables
- Production stack running on jhserver via Docker Compose
- TLS certificate for `kuna.my` issued by Let's Encrypt
- Database initialised with Drizzle schema + seeded admin user
- All public routes (`/`, `/exhibition`, `/exhibition/[slug]`, `/about`) serving over HTTPS
- Admin dashboard accessible at `https://kuna.my/dashboard` behind NextAuth
- Documented manual backup, restore, and rollback commands

### Definition of Done
- [ ] `curl -I https://kuna.my` returns `200`
- [ ] `curl -I http://kuna.my` redirects to `https://kuna.my`
- [ ] `openssl s_client` confirms valid Let's Encrypt certificate for `kuna.my`
- [ ] Admin login succeeds at `https://kuna.my/dashboard` with seeded credentials
- [ ] Data survives `docker compose restart db app`
- [ ] `certbot renew --dry-run` succeeds on jhserver
- [ ] `pg_dump` backup file is successfully created and restore-tested

### Must Have
- Docker Compose production stack (app + db + nginx) running
- TLS via certbot with HTTP→HTTPS redirect
- Database migration via Drizzle push + admin seed
- Production secrets (NEXTAUTH_SECRET, DB password) not using defaults
- Upload volume persistence
- At least one tested backup + restore cycle

### Must NOT Have (Guardrails)
- No CI/CD pipeline, GitHub Actions, or automated deploy triggers
- No blue-green, rolling, or zero-downtime deployment complexity
- No Kubernetes, load balancer, or multi-host setup
- No monitoring platform, log aggregation, or observability stack rollout
- No CDN, image offload, or object storage migration
- No firewall hardening beyond minimum ports (80, 443, 22)
- No staging environment
- No `.env.example` defaults used as production secrets
- No public database port exposure
- No changes to application source code (deploy only)

---

## Verification Strategy

> **ZERO HUMAN INTERVENTION** — ALL verification is agent-executed. No exceptions.

### Test Decision
- **Infrastructure exists**: N/A (deployment plan, not application code)
- **Automated tests**: None (application tests already passed in museum plan)
- **Framework**: N/A

### QA Policy
Every task MUST include agent-executed QA scenarios.
Evidence saved to `.sisyphus/evidence/deploy-{N}-{scenario-slug}.{ext}`.

- **Server operations**: Use Bash via `ssh jhserver` — run commands, check output, verify state
- **HTTP/HTTPS**: Use Bash with `curl` — check status codes, headers, redirects, certificate
- **Admin auth**: Use Playwright if available, otherwise `curl` with cookie/session verification
- **Persistence**: Use Bash — restart services, re-check data, compare before/after

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1 (Local prep — 3 parallel tasks):
├── Task 1: Add tools Compose profile for migration/seed [quick]
├── Task 2: Prepare nginx TLS config (certbot challenge + HTTPS) [quick]
└── Task 3: Create production .env documentation [quick]

Wave 2 (Server bootstrap — sequential):
├── Task 4: SSH into jhserver, install Docker + verify prerequisites [unspecified-high]
├── Task 5: Transfer repo to jhserver + configure production .env [unspecified-high]
└── Task 6: HTTP-only deploy + DB init + verify routes [deep]

Wave 3 (TLS cutover + hardening — sequential):
├── Task 7: Verify DNS + run certbot + enable HTTPS [unspecified-high]
└── Task 8: Post-deploy verification: persistence, backup, renewal [deep]

Wave FINAL (After ALL tasks — 4 parallel reviews):
├── F1: Deployment compliance audit (oracle)
├── F2: HTTPS + security review (unspecified-high)
├── F3: Live site QA (unspecified-high)
└── F4: Scope fidelity check (deep)

Critical Path: Task 1 → Task 5 → Task 6 → Task 7 → Task 8 → F1-F4
Parallel Speedup: ~30% faster than fully sequential
Max Concurrent: 3 (Wave 1)
```

### Dependency Matrix

| Task | Depends On | Blocks |
|------|-----------|--------|
| 1 | — | 5, 6 |
| 2 | — | 7 |
| 3 | — | 5 |
| 4 | — | 5 |
| 5 | 1, 3, 4 | 6 |
| 6 | 5 | 7 |
| 7 | 2, 6 | 8 |
| 8 | 7 | F1-F4 |

### Agent Dispatch Summary

- **Wave 1**: **3** — T1 → `quick`, T2 → `quick`, T3 → `quick`
- **Wave 2**: **3** — T4 → `unspecified-high`, T5 → `unspecified-high`, T6 → `deep`
- **Wave 3**: **2** — T7 → `unspecified-high`, T8 → `deep`
- **FINAL**: **4** — F1 → `oracle`, F2 → `unspecified-high`, F3 → `unspecified-high`, F4 → `deep`

---

## TODOs

- [x] 1. Add tools Compose profile for migration and seed

  **What to do**:
  - Add a `tools` service to `docker-compose.yml` that builds from the `builder` stage of the existing `Dockerfile` (which has all dev dependencies including `drizzle-kit` and `tsx`)
  - Use Docker Compose `profiles: ["tools"]` so it only runs when explicitly invoked
  - The `tools` service must connect to the same `default` network as `db` and use the same `DATABASE_URL` pattern but pointing to `db` hostname
  - Verify locally: `docker compose --profile tools run --rm tools npx drizzle-kit push` and `docker compose --profile tools run --rm tools npm run seed:admin` should be valid command shapes

  **Must NOT do**:
  - Do not modify the `Dockerfile` runner stage
  - Do not add dev dependencies to the production image
  - Do not change the existing `app`/`db`/`nginx` service definitions

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 2, 3)
  - **Blocks**: Tasks 5, 6
  - **Blocked By**: None

  **References**:
  - `docker-compose.yml:1-47` — existing service definitions and volume declarations
  - `Dockerfile:8-13` — builder stage with full `npm ci` (includes dev deps like `drizzle-kit`, `tsx`)
  - `Dockerfile:15-33` — runner stage (production only, no dev deps)
  - `package.json:11` — `seed:admin` script definition
  - `drizzle.config.ts` — Drizzle configuration file

  **Acceptance Criteria**:
  - [ ] `docker compose --profile tools config --quiet` exits 0
  - [ ] `tools` service uses `target: builder` in build config
  - [ ] `tools` service has `profiles: ["tools"]`
  - [ ] `tools` service `depends_on` db with `condition: service_healthy`

  **QA Scenarios**:
  ```
  Scenario: Tools service config validates
    Tool: Bash
    Steps:
      1. Run `docker compose --profile tools config --quiet`
      2. Assert exit code 0
      3. Run `docker compose --profile tools config` and grep for `tools:` service
      4. Assert `target: builder` appears in tools build config
    Expected Result: Config validates and tools service targets builder stage
    Evidence: .sisyphus/evidence/deploy-1-tools-config.txt
  ```

  **Commit**: YES
  - Message: `chore(deploy): add tools compose profile for migration and seed`
  - Files: `docker-compose.yml`

- [x] 2. Prepare nginx TLS config for certbot + HTTPS

  **What to do**:
  - Create `nginx/nginx-ssl.conf` with: HTTPS server block on 443 with ssl_certificate/key paths for certbot (`/etc/letsencrypt/live/kuna.my/`), HTTP→HTTPS redirect block on port 80, and `/.well-known/acme-challenge/` location for certbot HTTP-01 challenge
  - Keep the existing `nginx/nginx.conf` as the HTTP-only bootstrap config (used before TLS issuance)
  - Add certbot volumes to the `nginx` service in `docker-compose.yml`: `/etc/letsencrypt:/etc/letsencrypt:ro` and `certbot-webroot:/var/www/certbot:ro`
  - Add `server_name kuna.my;` to both config files

  **Must NOT do**:
  - Do not delete `nginx/nginx.conf` (needed for HTTP-first bootstrap)
  - Do not add certbot as a Compose service (run on host via apt)
  - Do not add HSTS or complex security headers yet

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1, 3)
  - **Blocks**: Task 7
  - **Blocked By**: None

  **References**:
  - `nginx/nginx.conf:1-18` — existing HTTP-only config to preserve
  - `docker-compose.yml:33-43` — existing nginx service definition with port 80/443 and cert volume mount

  **Acceptance Criteria**:
  - [ ] `nginx/nginx-ssl.conf` exists with HTTPS server block, HTTP redirect, and ACME challenge location
  - [ ] `docker-compose.yml` nginx service has certbot-related volumes
  - [ ] `server_name kuna.my;` present in both nginx configs
  - [ ] `docker compose config --quiet` still exits 0

  **QA Scenarios**:
  ```
  Scenario: SSL config has required blocks
    Tool: Bash (grep)
    Steps:
      1. Grep `nginx/nginx-ssl.conf` for `listen 443 ssl`
      2. Grep for `ssl_certificate /etc/letsencrypt/live/kuna.my/fullchain.pem`
      3. Grep for `location /.well-known/acme-challenge/`
      4. Grep for `return 301 https://$host$request_uri`
      5. Grep for `server_name kuna.my`
    Expected Result: All 5 patterns found
    Evidence: .sisyphus/evidence/deploy-2-nginx-ssl.txt
  ```

  **Commit**: YES
  - Message: `feat(deploy): add nginx tls config for kuna.my`
  - Files: `nginx/nginx-ssl.conf`, `docker-compose.yml`

- [x] 3. Create production env documentation and deployment runbook

  **What to do**:
  - Create `.env.production.example` with all required production variables, placeholder values (not real secrets), and comments explaining each:
    - `DATABASE_URL=postgresql://nakyung:<STRONG_PASSWORD>@db:5432/nakyung_museum`
    - `NEXTAUTH_SECRET=<GENERATE: openssl rand -base64 32>`
    - `NEXTAUTH_URL=https://kuna.my`
    - `ADMIN_EMAIL`, `ADMIN_PASSWORD` (with note to change after first login)
    - `UPLOAD_DIR`, `MAX_FILE_SIZE`
  - Create `docs/deploy-runbook.md` with step-by-step first-deployment instructions, backup/restore commands, rollback procedure, and certbot renewal notes
  - Include exact commands for: `pg_dump` backup, `pg_restore` smoke test, `docker compose down` rollback, `certbot renew --dry-run`

  **Must NOT do**:
  - Do not include real secrets or passwords
  - Do not write CI/CD or automated pipeline instructions
  - Do not include SSH key paths (secret material)

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1, 2)
  - **Blocks**: Task 5
  - **Blocked By**: None

  **References**:
  - `.env.example:1-15` — local env template (reference for variable names)
  - `docker-compose.yml:1-47` — service names and env var patterns
  - `Dockerfile:1-33` — build stages for understanding deployment flow
  - `package.json:11` — seed:admin script
  - `drizzle.config.ts` — migration config

  **Acceptance Criteria**:
  - [ ] `.env.production.example` exists with all required variables and no real secrets
  - [ ] `docs/deploy-runbook.md` exists with backup, restore, rollback, and renewal sections
  - [ ] Runbook references exact `docker compose` and `pg_dump` commands

  **QA Scenarios**:
  ```
  Scenario: Production env has no leaked secrets
    Tool: Bash (grep)
    Steps:
      1. Grep `.env.production.example` for `changeme|devpassword|your-secret-here`
      2. Assert zero matches (no default secrets carried over)
      3. Grep for `NEXTAUTH_URL=https://kuna.my`
      4. Assert found
    Expected Result: No default secrets, correct NEXTAUTH_URL
    Evidence: .sisyphus/evidence/deploy-3-env-safety.txt

  Scenario: Runbook has required operations sections
    Tool: Bash (grep)
    Steps:
      1. Grep `docs/deploy-runbook.md` for `pg_dump`
      2. Grep for `pg_restore` or `psql.*<`
      3. Grep for `certbot renew`
      4. Grep for `docker compose down`
    Expected Result: All 4 operations documented
    Evidence: .sisyphus/evidence/deploy-3-runbook-check.txt
  ```

  **Commit**: YES
  - Message: `docs(deploy): add production env template and deployment runbook`
  - Files: `.env.production.example`, `docs/deploy-runbook.md`

- [x] 4. SSH into jhserver — install Docker Engine + Compose and verify prerequisites

  **What to do**:
  - SSH into jhserver: `ssh jhserver`
  - Check if Docker is installed: `docker --version && docker compose version`
  - If not installed: follow official Docker apt install for Ubuntu (add Docker GPG key, add repo, `apt-get install docker-ce docker-ce-cli containerd.io docker-compose-plugin`)
  - Add `ubuntu` user to `docker` group if not already: `sudo usermod -aG docker ubuntu`
  - Verify ports 80 and 443 are free: `ss -ltnp | grep -E ':80|:443'`
  - Verify sufficient disk space: `df -h /` (need at least 5GB free)
  - Verify sufficient memory: `free -h` (need at least 1GB free)
  - Create deployment directory: `mkdir -p ~/nakyung-museum`
  - Create backup directory: `mkdir -p ~/backups`

  **Must NOT do**:
  - Do not configure UFW/iptables beyond verifying ports are free
  - Do not install Node.js on the server (Docker handles it)
  - Do not set up monitoring or log aggregation

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 2 (sequential)
  - **Blocks**: Task 5
  - **Blocked By**: None

  **References**:
  - SSH config: `Host jhserver`, `HostName 168.107.25.12`, `User ubuntu`

  **Acceptance Criteria**:
  - [ ] `ssh jhserver 'docker --version'` returns Docker version
  - [ ] `ssh jhserver 'docker compose version'` returns Compose version
  - [ ] `ssh jhserver 'ss -ltnp | grep -cE ":80|:443"'` returns `0` (ports free)
  - [ ] `ssh jhserver 'df -h / | tail -1'` shows ≥5GB available
  - [ ] `ssh jhserver 'test -d ~/nakyung-museum && echo OK'` returns `OK`

  **QA Scenarios**:
  ```
  Scenario: Server prerequisites verified
    Tool: Bash (ssh)
    Steps:
      1. ssh jhserver 'docker --version' — capture version
      2. ssh jhserver 'docker compose version' — capture version
      3. ssh jhserver 'ss -ltnp | grep -cE ":80|:443"' — assert 0
      4. ssh jhserver 'df -h / | tail -1' — assert ≥5GB
      5. ssh jhserver 'free -h | head -2' — assert ≥1GB
    Expected Result: Docker installed, ports free, resources sufficient
    Evidence: .sisyphus/evidence/deploy-4-server-prereqs.txt
  ```

  **Commit**: NO (server-side only)

- [x] 5. Transfer repo to jhserver + configure production .env

  **What to do**:
  - From local machine, transfer the repository to jhserver: `rsync -avz --exclude node_modules --exclude .next --exclude .git /mnt/c/Project/Naboong/ jhserver:~/nakyung-museum/`
  - SSH into jhserver and create production `.env` file at `~/nakyung-museum/.env`:
    - Generate a strong `NEXTAUTH_SECRET`: `openssl rand -base64 32`
    - Generate a strong DB password: `openssl rand -base64 16`
    - Set `NEXTAUTH_URL=https://kuna.my`
    - Set `DATABASE_URL=postgresql://nakyung:<generated_password>@db:5432/nakyung_museum`
    - Set `POSTGRES_USER=nakyung`, `POSTGRES_PASSWORD=<same_generated_password>`, `POSTGRES_DB=nakyung_museum`
    - Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` for initial seed
    - Set `UPLOAD_DIR=./public/uploads`, `MAX_FILE_SIZE=10485760`
  - Verify the `.env` file does NOT contain any default/example passwords

  **Must NOT do**:
  - Do not commit production secrets to the repository
  - Do not use `.env.example` passwords in production
  - Do not transfer `node_modules` or `.next` build artifacts

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 2 (sequential, after Task 4)
  - **Blocks**: Task 6
  - **Blocked By**: Tasks 1, 3, 4

  **References**:
  - `.env.production.example` (created in Task 3) — variable template
  - `docker-compose.yml:4-8` — app service environment variables
  - `docker-compose.yml:19-23` — db service environment variables

  **Acceptance Criteria**:
  - [ ] `ssh jhserver 'ls ~/nakyung-museum/docker-compose.yml'` succeeds
  - [ ] `ssh jhserver 'test -f ~/nakyung-museum/.env && echo OK'` returns `OK`
  - [ ] `ssh jhserver 'grep -c "changeme\|devpassword\|your-secret-here" ~/nakyung-museum/.env'` returns `0`
  - [ ] `ssh jhserver 'grep NEXTAUTH_URL ~/nakyung-museum/.env'` shows `https://kuna.my`

  **QA Scenarios**:
  ```
  Scenario: Repo transferred and env configured
    Tool: Bash (ssh)
    Steps:
      1. ssh jhserver 'ls ~/nakyung-museum/Dockerfile ~/nakyung-museum/docker-compose.yml ~/nakyung-museum/package.json'
      2. ssh jhserver 'grep NEXTAUTH_URL ~/nakyung-museum/.env' — assert contains https://kuna.my
      3. ssh jhserver 'grep -cE "changeme|devpassword|your-secret-here" ~/nakyung-museum/.env' — assert 0
    Expected Result: Repo present, production env set, no default secrets
    Evidence: .sisyphus/evidence/deploy-5-transfer-env.txt

  Scenario: No secrets leaked in committed files
    Tool: Bash (ssh)
    Steps:
      1. ssh jhserver 'grep -rn "NEXTAUTH_SECRET=.*[^<]" ~/nakyung-museum/.env.example ~/nakyung-museum/.env.production.example 2>/dev/null || echo CLEAN'
      2. Assert CLEAN or only placeholder patterns
    Expected Result: No real secrets in example files
    Evidence: .sisyphus/evidence/deploy-5-secret-safety.txt
  ```

  **Commit**: NO (server-side only)

- [x] 6. HTTP-only deploy + DB init + verify routes

  **What to do**:
  - On jhserver, `cd ~/nakyung-museum`
  - Build and start with HTTP-only config: `docker compose up -d --build`
  - Wait for all 3 services to be healthy: `docker compose ps` (app, db, nginx all running)
  - Wait for db healthcheck to pass: `docker compose exec db pg_isready -U nakyung -d nakyung_museum`
  - Run Drizzle schema push via tools container: `docker compose --profile tools run --rm tools npx drizzle-kit push`
  - Run admin seed via tools container: `docker compose --profile tools run --rm tools npm run seed:admin`
  - Verify HTTP routes work: `curl -I http://kuna.my/` → 200, `curl -I http://kuna.my/exhibition` → 200, `curl -I http://kuna.my/about` → 200
  - Verify admin auth gate: `curl -I http://kuna.my/dashboard` → redirect to signin
  - Note: if DNS hasn't propagated yet, use `curl -H "Host: kuna.my" http://168.107.25.12/` as fallback

  **Must NOT do**:
  - Do not enable HTTPS yet (that's Task 7)
  - Do not expose database port to host
  - Do not skip the tools profile for migration/seed

  **Recommended Agent Profile**:
  - **Category**: `deep`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 2 (sequential, after Task 5)
  - **Blocks**: Task 7
  - **Blocked By**: Task 5

  **References**:
  - `docker-compose.yml` — full service stack definition
  - `drizzle.config.ts` — migration config
  - `scripts/seed-admin.ts` — admin user seeding logic

  **Acceptance Criteria**:
  - [ ] `ssh jhserver 'cd ~/nakyung-museum && docker compose ps'` shows 3 services running
  - [ ] `ssh jhserver 'cd ~/nakyung-museum && docker compose exec db pg_isready -U nakyung'` says `accepting connections`
  - [ ] `curl -I http://kuna.my/` returns `200`
  - [ ] `curl -I http://kuna.my/exhibition` returns `200`
  - [ ] `curl -I http://kuna.my/about` returns `200`
  - [ ] `curl -I http://kuna.my/dashboard` redirects to `/api/auth/signin`

  **QA Scenarios**:
  ```
  Scenario: HTTP routes serve correctly
    Tool: Bash (curl)
    Steps:
      1. curl -sI http://kuna.my/ — assert HTTP 200
      2. curl -sI http://kuna.my/exhibition — assert HTTP 200
      3. curl -sI http://kuna.my/about — assert HTTP 200
      4. curl -s http://kuna.my/ | grep -o 'public-page-shell' — assert FOUND
      5. curl -sI http://kuna.my/dashboard — assert redirect to signin
    Expected Result: All public routes return 200, admin redirects to auth
    Evidence: .sisyphus/evidence/deploy-6-http-routes.txt

  Scenario: DB initialized and seeded
    Tool: Bash (ssh)
    Steps:
      1. ssh jhserver 'cd ~/nakyung-museum && docker compose exec db psql -U nakyung -d nakyung_museum -c "SELECT count(*) FROM users;"'
      2. Assert count ≥ 1 (seeded admin exists)
    Expected Result: Admin user exists in database
    Evidence: .sisyphus/evidence/deploy-6-db-seed.txt
  ```

  **Commit**: NO (server-side only)

- [x] 7. Verify DNS + run certbot + enable HTTPS (cert issued, HTTPS live, renewal webroot fix pending in Task 8)

  **What to do**:
  - Verify DNS propagation: `dig +short kuna.my` should return `168.107.25.12`
  - If DNS not ready, wait and re-check (TTL 600 = max 10 min)
  - Install certbot on jhserver: `sudo apt-get update && sudo apt-get install -y certbot`
  - Stop nginx temporarily to free port 80 for standalone certbot: `ssh jhserver 'cd ~/nakyung-museum && docker compose stop nginx'`
  - Issue certificate: `ssh jhserver 'sudo certbot certonly --standalone -d kuna.my --email cbkjh0225@gmail.com --agree-tos --non-interactive'`
  - Copy the SSL nginx config into place: swap `nginx.conf` for `nginx-ssl.conf` (or update the volume mount)
  - Add certbot certificate and webroot volumes to nginx in docker-compose if not already done
  - Restart nginx with TLS: `ssh jhserver 'cd ~/nakyung-museum && docker compose up -d nginx'`
  - Verify HTTPS: `curl -I https://kuna.my` → 200
  - Verify HTTP→HTTPS redirect: `curl -I http://kuna.my` → 301/308 to https
  - Verify certificate: `openssl s_client -connect kuna.my:443 -servername kuna.my </dev/null 2>/dev/null | openssl x509 -noout -subject -dates`
  - Set up auto-renewal cron: `ssh jhserver 'echo "0 3 * * * certbot renew --quiet --deploy-hook \"docker compose -f ~/nakyung-museum/docker-compose.yml restart nginx\"" | sudo tee /etc/cron.d/certbot-renew'`

  **Must NOT do**:
  - Do not use self-signed certificates
  - Do not skip the HTTP verification step before running certbot
  - Do not add HSTS headers in this task (can be a follow-up)

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 3 (sequential, after Task 6)
  - **Blocks**: Task 8
  - **Blocked By**: Tasks 2, 6

  **References**:
  - `nginx/nginx-ssl.conf` (created in Task 2) — TLS nginx config
  - `nginx/nginx.conf` — existing HTTP-only config (bootstrap)
  - `docker-compose.yml:33-43` — nginx service with port 80/443 and cert volume

  **Acceptance Criteria**:
  - [ ] `dig +short kuna.my` returns `168.107.25.12`
  - [ ] `curl -I https://kuna.my` returns `200`
  - [ ] `curl -I http://kuna.my` returns `301` or `308` redirecting to `https://kuna.my`
  - [ ] `openssl s_client` confirms Let's Encrypt certificate for `kuna.my`
  - [ ] `ssh jhserver 'sudo certbot renew --dry-run'` succeeds

  **QA Scenarios**:
  ```
  Scenario: HTTPS is live and valid
    Tool: Bash (curl + openssl)
    Steps:
      1. curl -sI https://kuna.my — assert HTTP 200
      2. curl -sI http://kuna.my — assert 301/308 Location: https://kuna.my
      3. openssl s_client -connect kuna.my:443 -servername kuna.my </dev/null 2>/dev/null | openssl x509 -noout -subject -issuer -dates
      4. Assert subject contains CN=kuna.my, issuer contains Let's Encrypt
    Expected Result: Valid TLS, redirect working, cert from Let's Encrypt
    Evidence: .sisyphus/evidence/deploy-7-tls-verify.txt

  Scenario: Renewal mechanism ready
    Tool: Bash (ssh)
    Steps:
      1. ssh jhserver 'sudo certbot renew --dry-run'
      2. Assert "Congratulations" or "success" in output
      3. ssh jhserver 'cat /etc/cron.d/certbot-renew'
      4. Assert cron entry exists
    Expected Result: Renewal dry-run passes, cron configured
    Evidence: .sisyphus/evidence/deploy-7-renewal.txt
  ```

  **Commit**: NO (server-side only; nginx-ssl.conf committed in Task 2)

- [ ] 8. Post-deploy verification: persistence, backup, admin auth, and rollback

  **What to do**:
  - **Persistence test**: restart services and verify data survives
    - `ssh jhserver 'cd ~/nakyung-museum && docker compose restart db app'`
    - Wait for services to recover, then re-check routes and DB content
  - **Upload persistence test**:
    - Create a probe file: `ssh jhserver 'cd ~/nakyung-museum && docker compose exec app sh -c "touch public/uploads/_probe.txt"'`
    - Restart app: `ssh jhserver 'cd ~/nakyung-museum && docker compose restart app'`
    - Verify probe survives: `ssh jhserver 'cd ~/nakyung-museum && docker compose exec app ls public/uploads/_probe.txt'`
    - Clean up: `ssh jhserver 'cd ~/nakyung-museum && docker compose exec app rm public/uploads/_probe.txt'`
  - **Backup test**:
    - Create backup: `ssh jhserver 'cd ~/nakyung-museum && docker compose exec db pg_dump -U nakyung nakyung_museum | gzip > ~/backups/nakyung-museum-$(date +%Y%m%d).sql.gz'`
    - Verify backup file exists and is non-empty
    - Restore smoke test in a disposable container: `ssh jhserver 'docker run --rm -i postgres:16-alpine sh -c "gunzip -c ~/backups/nakyung-museum-*.sql.gz | psql -U nakyung -d nakyung_museum" 2>&1 | tail -5'` (or equivalent verification)
  - **Admin auth verification**:
    - `curl -sI https://kuna.my/dashboard` → redirect to signin
    - Attempt login with seeded credentials via curl or Playwright
  - **Rollback documentation verification**:
    - Confirm `docs/deploy-runbook.md` has rollback steps that match the actual deployed stack

  **Must NOT do**:
  - Do not automate backup scheduling (day-1 is manual only)
  - Do not modify application code
  - Do not test with real user data beyond the seeded admin

  **Recommended Agent Profile**:
  - **Category**: `deep`
  - **Skills**: [`playwright`]

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 3 (sequential, after Task 7)
  - **Blocks**: F1-F4
  - **Blocked By**: Task 7

  **References**:
  - `docs/deploy-runbook.md` (created in Task 3) — backup/restore/rollback commands
  - `docker-compose.yml:24-30` — db healthcheck config
  - `docker-compose.yml:14-15` — upload volume mount

  **Acceptance Criteria**:
  - [ ] After `docker compose restart db app`, `curl -sI https://kuna.my` returns 200
  - [ ] After restart, seeded admin still exists in DB
  - [ ] Upload probe file survives app restart
  - [ ] Backup `.sql.gz` file exists and is non-empty at `~/backups/`
  - [ ] Restore smoke test does not error
  - [ ] Admin auth gate works over HTTPS

  **QA Scenarios**:
  ```
  Scenario: Data survives restart
    Tool: Bash (ssh + curl)
    Steps:
      1. ssh jhserver 'cd ~/nakyung-museum && docker compose restart db app'
      2. Wait 15s for services to recover
      3. curl -sI https://kuna.my — assert 200
      4. ssh jhserver 'cd ~/nakyung-museum && docker compose exec db psql -U nakyung -d nakyung_museum -c "SELECT count(*) FROM users;"' — assert ≥ 1
    Expected Result: Site serves, admin user persists after restart
    Evidence: .sisyphus/evidence/deploy-8-persistence.txt

  Scenario: Backup and restore succeeds
    Tool: Bash (ssh)
    Steps:
      1. ssh jhserver 'cd ~/nakyung-museum && docker compose exec db pg_dump -U nakyung nakyung_museum | gzip > ~/backups/nakyung-museum-test.sql.gz'
      2. ssh jhserver 'ls -la ~/backups/nakyung-museum-test.sql.gz' — assert file exists, size > 0
      3. ssh jhserver 'gunzip -c ~/backups/nakyung-museum-test.sql.gz | head -5' — assert SQL content
    Expected Result: Backup created, non-empty, contains valid SQL
    Evidence: .sisyphus/evidence/deploy-8-backup.txt

  Scenario: Admin login rejected with wrong password
    Tool: Bash (curl)
    Steps:
      1. POST to https://kuna.my/api/auth/callback/credentials with wrong password
      2. Assert response is not a successful redirect to /dashboard
    Expected Result: Invalid credentials rejected
    Evidence: .sisyphus/evidence/deploy-8-auth-reject.txt
  ```

  **Commit**: NO (server-side verification only)

---

## Final Verification Wave (4 parallel agents, ALL must APPROVE)

- [ ] F1. **Deployment Compliance Audit** — `oracle`
  Read the plan end-to-end. For each "Must Have": verify via `ssh jhserver` that the deployment exists. For each "Must NOT Have": search for forbidden patterns. Check evidence files exist in `.sisyphus/evidence/deploy-*`. Output: `Must Have [N/N] | Must NOT Have [N/N] | VERDICT: APPROVE/REJECT`

- [ ] F2. **HTTPS + Security Review** — `unspecified-high`
  Verify TLS certificate validity, HTTP→HTTPS redirect, no exposed DB port, production secrets not defaults, HSTS headers if present. Run `openssl s_client`, `curl`, `ssh jhserver docker compose ps`, `ssh jhserver docker compose exec db env`. Output: `TLS [PASS/FAIL] | Redirect [PASS/FAIL] | Secrets [PASS/FAIL] | VERDICT`

- [ ] F3. **Live Site QA** — `unspecified-high` (+ `playwright` skill if available)
  Navigate all public routes over HTTPS. Verify admin login flow. Check not-found behavior. Test empty/populated states. Output: `Routes [N/N pass] | Auth [PASS/FAIL] | Edge Cases [N tested] | VERDICT`

- [ ] F4. **Scope Fidelity Check** — `deep`
  Compare plan deliverables against live server state. Verify no CI/CD was added, no extra services running, no public DB port, no monitoring stack. Check backup file exists. Output: `Deliverables [N/N] | Scope Creep [CLEAN/N issues] | VERDICT`

---

## Commit Strategy

- `chore(deploy): add tools compose profile for migration and seed` — docker-compose.yml
- `feat(deploy): add nginx tls config for kuna.my` — nginx/nginx.conf, nginx/nginx-ssl.conf
- `docs(deploy): add production env and deployment runbook` — docs/deploy-runbook.md, .env.production.example

---

## Success Criteria

### Verification Commands
```bash
# HTTPS works
curl -I https://kuna.my  # Expected: 200
# HTTP redirects
curl -I http://kuna.my  # Expected: 301/308 → https://kuna.my
# Valid TLS cert
openssl s_client -connect kuna.my:443 -servername kuna.my </dev/null 2>/dev/null | openssl x509 -noout -subject -dates
# Admin auth gate
curl -I https://kuna.my/dashboard  # Expected: redirect to /api/auth/signin
# DB ready
ssh jhserver 'docker compose exec db pg_isready -U nakyung -d nakyung_museum'  # Expected: accepting connections
# Services healthy
ssh jhserver 'docker compose ps'  # Expected: 3 services running
# Renewal ready
ssh jhserver 'sudo certbot renew --dry-run'  # Expected: success
# Backup exists
ssh jhserver 'ls -la ~/backups/nakyung-museum-*.sql.gz'  # Expected: file present
```

### Final Checklist
- [ ] All "Must Have" present
- [ ] All "Must NOT Have" absent
- [ ] All public routes serve over HTTPS
- [ ] Admin login works with seeded credentials
- [ ] Data persists across service restart
- [ ] Backup created and restore-tested
- [ ] Certbot renewal dry-run succeeds

---

## Session Progress (2026-03-15 ses_30fad7404ffegl21DsrxrdlEcb)

### Completed (7/12 top-level tasks)
| Task | Status | Notes |
|------|--------|-------|
| 1. Tools Compose profile | ✅ | `profiles: ["tools"]`, `target: builder`, verified locally + remote |
| 2. Nginx TLS config | ✅ | `nginx-ssl.conf` created, certbot volumes added to compose |
| 3. Production env docs | ✅ | `.env.production.example` + `docs/deploy-runbook.md` |
| 4. Server prerequisites | ✅ | Docker 28.2.2, Compose 2.37.1, host nginx stopped/disabled, dirs created |
| 5. Repo transfer + .env | ✅ | rsync (excl .env/.git), production secrets generated on server |
| 6. HTTP deploy + DB init | ✅ | 3 services running, Drizzle push done, admin seeded, routes 200, auth gate 307/401 |
| 7. DNS + certbot + HTTPS | ✅ | Cert issued (expires 2026-06-13), HTTPS 200, HTTP→301→HTTPS, Let's Encrypt R12 |

### Remaining (5/12 top-level tasks)
| Task | Status | Blockers / Notes |
|------|--------|-----------------|
| 8. Post-deploy verification | ⬜ | Persistence restart test, backup/restore, admin login, **certbot renewal webroot volume fix** |
| F1. Compliance audit | ⬜ | Depends on Task 8 |
| F2. HTTPS + security review | ⬜ | Depends on Task 8 |
| F3. Live site QA | ⬜ | Depends on Task 8 |
| F4. Scope fidelity check | ⬜ | Depends on Task 8 |

### Known Blockers for Next Session
1. **Certbot renewal webroot volume mismatch**: certbot runs on HOST writing to `/var/www/certbot`, but nginx reads from a named Docker volume `certbot-webroot`. Fix: change compose nginx volume from `certbot-webroot:/var/www/certbot:ro` to `/var/www/certbot:/var/www/certbot:ro` (bind mount). Then re-run `certbot renew --dry-run`.
2. **Admin login end-to-end verification**: Auth boundary confirmed via curl headers (307 redirect + 401 API), but actual credential-based login not yet tested via browser/Playwright.
3. **Persistence test**: `docker compose restart db app` survival not yet verified.
4. **Backup/restore**: `pg_dump` + restore smoke test not yet executed.

### Deployment Fixes Applied (not in original plan)
- **Dockerfile**: Added `COPY --from=builder /app/node_modules/typescript ./node_modules/typescript` to fix `next.config.ts` runtime loading
- **docker-compose.yml**: Added `AUTH_TRUST_HOST: ${AUTH_TRUST_HOST:-false}` to app environment for Auth.js behind nginx
- **.env.production.example + runbook**: Added `AUTH_TRUST_HOST=true` documentation
- **Server .env**: Generated with URL-safe hex passwords (learned from base64 `/` character breaking DATABASE_URL parsing)
- **rsync**: Added `--exclude .env` to prevent local dev secrets from overwriting production

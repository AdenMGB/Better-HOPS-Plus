# Deploying Better HOPS Plus

## Target

- Worker name: `better-hops-plus`
- Custom domain: `bh.adenmgb.com`
- D1: `better-hops-db`

## Bootstrap D1

```bash
export CLOUDFLARE_API_TOKEN=...
export CLOUDFLARE_ACCOUNT_ID=...
pnpm exec wrangler d1 create better-hops-db
```

Copy the returned `database_id` using **one** of:

- **GitHub Actions (no extra commit):** repository variable or secret `D1_DATABASE_ID` — the deploy workflow patches the placeholder in both `wrangler.toml` files on the runner before Wrangler runs.
- **In repo:** replace `database_id` in `apps/web/wrangler.toml` and `packages/db/wrangler.toml`.

## Wrangler secrets (production)

```bash
cd apps/web
wrangler secret put HOPS_SERVICE_USERNAME
wrangler secret put HOPS_SERVICE_PASSWORD
wrangler secret put SESSION_SIGNING_SECRET
```

Set `[vars] HOPS_USE_FIXTURES = "false"` in `apps/web/wrangler.toml` when live HOPS paths are wired in `hops-client.ts`.

## CI

- PRs: `.github/workflows/quality.yml`
- `main` push: `.github/workflows/deploy.yml`

The deploy workflow fails early (before `pnpm install` / Wrangler):

1. Job **Verify Cloudflare GitHub secrets** — exits if `CLOUDFLARE_API_TOKEN` or `CLOUDFLARE_ACCOUNT_ID` repo secrets are unset.
2. Step **Resolve D1 database_id** — if `D1_DATABASE_ID` (repository variable or secret) is set, replaces the bootstrap placeholder in both `wrangler.toml` files; otherwise requires the real id committed. Exits if either file still has the placeholder `database_id`.

## Deploy blockers (Cloud Agent / CI)

Production deploy **does not run** until these are configured:

| Blocker | Evidence |
|--------|----------|
| Missing `CLOUDFLARE_API_TOKEN` or `CLOUDFLARE_ACCOUNT_ID` in GitHub repo secrets | Deploy workflow job **Verify Cloudflare GitHub secrets** |
| Placeholder D1 `database_id` and no `D1_DATABASE_ID` in GitHub | Deploy workflow **Resolve D1 database_id** step; set variable/secret or commit id after `wrangler d1 create better-hops-db` (see Bootstrap D1) |
| Optional Wrangler secrets | `SESSION_SIGNING_SECRET`, `HOPS_SERVICE_USERNAME`, `HOPS_SERVICE_PASSWORD` via dashboard or `wrangler secret put` |
| DNS for `bh.adenmgb.com` | Custom domain route on the Worker |

Rotate any credentials that were ever pasted into chat (see README).

## DNS

Ensure `bh.adenmgb.com` is attached to the Worker route in Cloudflare (Wrangler `routes` custom_domain or dashboard).
# Deploying Better HOPS Plus

## Target

- Worker name: `better-hops-plus`
- Custom domain: `bh.adenmgb.com`
- D1: `better-hops-db`

## Cloudflare API token (GitHub `CLOUDFLARE_API_TOKEN`)

Create a **Custom token** in the [Cloudflare dashboard](https://dash.cloudflare.com/profile/api-tokens) with at least:

| Permission | Scope |
|------------|--------|
| Account → **D1** → Edit | Your account |
| Account → **Workers Scripts** → Edit | Your account |
| Account → **Workers KV Storage** → Edit | Your account (Wrangler may validate bindings) |
| Zone → **Workers Routes** → Edit | `adenmgb.com` (if routing via zone; optional if using dashboard custom domains only) |

Include **Account Resources** → your account. Paste the token value only into [GitHub Actions secrets](https://github.com/AdenMGB/Better-HOPS-Plus/settings/secrets/actions) as `CLOUDFLARE_API_TOKEN`, and set `CLOUDFLARE_ACCOUNT_ID` to the account id from the dashboard URL or **Workers & Pages** overview.

## Bootstrap D1

```bash
export CLOUDFLARE_API_TOKEN=...
export CLOUDFLARE_ACCOUNT_ID=...
pnpm exec wrangler d1 create better-hops-db
```

Copy the returned `database_id` using **one** of:

- **GitHub Actions auto-provision (simplest):** with only `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` set, the deploy workflow looks up or creates remote D1 `better-hops-db` and patches both `wrangler.toml` files on the runner (logs the uuid; save it as variable `D1_DATABASE_ID` to avoid re-listing each deploy).
- **GitHub Actions (no create):** repository variable or secret `D1_DATABASE_ID` — patches the placeholder before Wrangler runs.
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
2. Step **Resolve D1 database_id** — uses `D1_DATABASE_ID` when set; otherwise, with Cloudflare credentials, lists or creates remote `better-hops-db` and patches both `wrangler.toml` files. Exits if a real id cannot be resolved.

After deploy, step **Verify production health** polls `https://bh.adenmgb.com/api/health` until HTTP 200 (fails if DNS/custom domain is not wired).

After a successful Worker deploy, step **Sync optional GitHub secrets to Worker** (`continue-on-error: true`) pushes any configured repository secrets `SESSION_SIGNING_SECRET`, `HOPS_SERVICE_USERNAME`, and `HOPS_SERVICE_PASSWORD` to the Worker via `wrangler secret put` (values are never logged). Omit a secret in GitHub to skip it; set secrets manually with the Wrangler CLI below if you prefer not to store them in Actions.

## Deploy blockers (Cloud Agent / CI)

Production deploy **does not run** until these are configured:

| Blocker | Evidence |
|--------|----------|
| Missing `CLOUDFLARE_API_TOKEN` or `CLOUDFLARE_ACCOUNT_ID` in GitHub repo secrets | Deploy workflow job **Verify Cloudflare GitHub secrets** |
| Placeholder D1 `database_id` and auto-provision failed | Deploy workflow **Resolve D1 database_id** — usually fixed by valid CF API token with D1 permissions; or set `D1_DATABASE_ID` / commit id (see Bootstrap D1) |
| Optional Worker secrets | Add repo secrets `SESSION_SIGNING_SECRET` (recommended), and optionally `HOPS_SERVICE_USERNAME` / `HOPS_SERVICE_PASSWORD` — CI syncs them after deploy; or use dashboard / `wrangler secret put` (see Wrangler secrets above) |
| DNS for `bh.adenmgb.com` | Custom domain route on the Worker |

Rotate any credentials that were ever pasted into chat (see README).

## DNS

Ensure `bh.adenmgb.com` is attached to the Worker route in Cloudflare (Wrangler `routes` custom_domain or dashboard).

After a successful deploy, run the production checks in [verification.md](./verification.md).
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

Copy the returned `database_id` into:

- `apps/web/wrangler.toml`
- `packages/db/wrangler.toml`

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
- `main` push: `.github/workflows/deploy.yml` (requires GitHub secrets above)

## Deploy blockers (Cloud Agent / CI)

Production deploy **does not run** until these are configured:

| Blocker | Evidence |
|--------|----------|
| Missing `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in GitHub repo secrets | Deploy workflow: empty env vars; Wrangler errors with “set CLOUDFLARE_API_TOKEN” |
| Placeholder D1 `database_id` in `wrangler.toml` (`00000000-0000-4000-8000-0000000b0001`) | Replace after `wrangler d1 create better-hops-db` |
| Optional Wrangler secrets | `SESSION_SIGNING_SECRET`, `HOPS_SERVICE_USERNAME`, `HOPS_SERVICE_PASSWORD` via dashboard or `wrangler secret put` |
| DNS for `bh.adenmgb.com` | Custom domain route on the Worker |

Rotate any credentials that were ever pasted into chat (see README).

## DNS

Ensure `bh.adenmgb.com` is attached to the Worker route in Cloudflare (Wrangler `routes` custom_domain or dashboard).
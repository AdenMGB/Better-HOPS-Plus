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

## DNS

Ensure `bh.adenmgb.com` is attached to the Worker route in Cloudflare (Wrangler `routes` custom_domain or dashboard).
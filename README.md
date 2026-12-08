# Better HOPS Plus

Read-only volunteer roster experience for Steam Ranger / HOPS: web (Vue + Vite on Cloudflare Workers), Tauri desktop, and native iOS.

## Stack

- **API**: Cloudflare Worker + D1 at `https://bh.adenmgb.com`
- **Web**: `apps/web` — Vue 3, Tailwind 4, Pinia
- **Desktop**: `apps/desktop` — Tauri v2 + Vue
- **iOS**: `apps/ios` — SwiftUI, xtool ([setup](apps/ios/README.md))
- **Shared**: `packages/shared` — types, HOPS mappers, glossary

## Development

```bash
pnpm install
pnpm test
pnpm dev                    # web Vite (proxies /api → :8787)
cd apps/web && pnpm worker:dev   # Worker + D1 local
```

Set `apps/web/.dev.vars` from `.dev.vars.example` (never commit secrets).

## GitHub Actions secrets (production deploy)

| Secret | Purpose |
|--------|---------|
| `CLOUDFLARE_API_TOKEN` | Wrangler deploy + D1 migrations |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account |
| `SESSION_SIGNING_SECRET` | Worker session cookies (Wrangler secret) |
| `HOPS_SERVICE_USERNAME` | Optional server-side HOPS login (Wrangler secret) |
| `HOPS_SERVICE_PASSWORD` | Optional server-side HOPS login (Wrangler secret) |

Rotate any credentials that were ever pasted into chat.

## Quick deploy unblock

Until GitHub repository secrets **`CLOUDFLARE_API_TOKEN`** and **`CLOUDFLARE_ACCOUNT_ID`** are set, `.github/workflows/deploy.yml` cannot deploy or run D1 migrations; replace the placeholder `database_id` in `apps/web/wrangler.toml` and `packages/db/wrangler.toml` after `wrangler d1 create better-hops-db`, then add Wrangler secrets **`SESSION_SIGNING_SECRET`**, **`HOPS_SERVICE_USERNAME`**, and **`HOPS_SERVICE_PASSWORD`** as needed. Step-by-step: [docs/deploy.md](docs/deploy.md).

## HOPS

Read-only by design. See `docs/hops-api/endpoints.md`. Local dev defaults to fixtures (`HOPS_USE_FIXTURES=true` in `wrangler.toml`).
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

## GitHub Actions secrets and variables (production deploy)

| Name | Kind | Purpose |
|------|------|---------|
| `CLOUDFLARE_API_TOKEN` | Secret | Wrangler deploy + D1 migrations |
| `CLOUDFLARE_ACCOUNT_ID` | Secret | Cloudflare account |
| `D1_DATABASE_ID` | Variable or secret | Optional: production D1 uuid; CI patches placeholder `wrangler.toml` so you can skip a follow-up commit |
| `SESSION_SIGNING_SECRET` | Wrangler secret | Worker session cookies |
| `HOPS_SERVICE_USERNAME` | Wrangler secret | Optional server-side HOPS login |
| `HOPS_SERVICE_PASSWORD` | Wrangler secret | Optional server-side HOPS login |

Rotate any credentials that were ever pasted into chat.

## Quick deploy unblock

Until GitHub repository secrets **`CLOUDFLARE_API_TOKEN`** and **`CLOUDFLARE_ACCOUNT_ID`** are set, `.github/workflows/deploy.yml` cannot deploy or run D1 migrations. After `wrangler d1 create better-hops-db`, set repository variable or secret **`D1_DATABASE_ID`** *or* commit the real `database_id` in `apps/web/wrangler.toml` and `packages/db/wrangler.toml`, then add Wrangler secrets **`SESSION_SIGNING_SECRET`**, **`HOPS_SERVICE_USERNAME`**, and **`HOPS_SERVICE_PASSWORD`** as needed. Step-by-step: [docs/deploy.md](docs/deploy.md).

## HOPS

Read-only by design. See `docs/hops-api/endpoints.md`. Local dev defaults to fixtures (`HOPS_USE_FIXTURES=true` in `wrangler.toml`).
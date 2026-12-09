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
| `SESSION_SIGNING_SECRET` | Secret (optional) | Worker session cookies; CI syncs to Worker after deploy when set |
| `HOPS_SERVICE_USERNAME` | Secret (optional) | Server-side HOPS login; CI syncs to Worker when set |
| `HOPS_SERVICE_PASSWORD` | Secret (optional) | Server-side HOPS login; CI syncs to Worker when set |

Rotate any credentials that were ever pasted into chat — see [docs/SECURITY.md](docs/SECURITY.md).

## Quick deploy unblock

Until GitHub repository secrets **`CLOUDFLARE_API_TOKEN`** and **`CLOUDFLARE_ACCOUNT_ID`** are set, `.github/workflows/deploy.yml` cannot deploy. With only those two secrets, CI can **create or reuse** remote D1 `better-hops-db` automatically (optional variable **`D1_DATABASE_ID`** skips lookup). Add **`SESSION_SIGNING_SECRET`** (recommended) and optional **`HOPS_*`** secrets for Worker sync, attach **`bh.adenmgb.com`** to the Worker, then run deploy — CI verifies **`/api/health` → 200**. Step-by-step: [docs/deploy.md](docs/deploy.md).

## HOPS

Read-only by design. See `docs/hops-api/endpoints.md`. Local dev defaults to fixtures (`HOPS_USE_FIXTURES=true` in `wrangler.toml`).
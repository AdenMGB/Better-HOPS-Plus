# Verification checklist (goal / release)

## CI (no Cloudflare credentials)

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm run wrangler-policy
```

Quality workflow on `main` also runs Playwright smoke, gitleaks, semgrep, and Trivy.

## Production (required for live BFF)

After [deploy.md](./deploy.md) bootstrap and a **green** [Deploy to Cloudflare Workers](https://github.com/AdenMGB/Better-HOPS-Plus/actions/workflows/deploy.yml) run:

```bash
curl -fsS https://bh.adenmgb.com/api/health
```

Expected: HTTP **200** and JSON containing `"ok":true` under `data` (see `apps/web/src/worker/health.test.ts`).

Optional smoke:

```bash
curl -fsS https://bh.adenmgb.com/
```

## Local BFF (fixtures)

```bash
cd apps/web
pnpm exec wrangler d1 migrations apply better-hops-db --local
pnpm worker:dev
# another terminal:
curl -fsS http://localhost:8787/api/health
```
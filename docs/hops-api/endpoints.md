# HOPS API (read-only discovery)

Discovery against `hops.org.au` is empirical; shapes below are **redacted** and served from fixtures in CI (`HOPS_USE_FIXTURES=true`).

## BFF mapping (Better HOPS Plus)

| BFF route | Upstream (fixture mode) | Notes |
|-----------|-------------------------|--------|
| `POST /api/auth/login` | Fixture session | Does not call HOPS mutation APIs |
| `GET /api/me` | Profile fixture | |
| `GET /api/roster/me` | `fixtures/roster-me.json` | GET-only |
| `GET /api/roster/gaps` | `fixtures/roster-gaps.json` | Vacant slots |
| `GET /api/calendar?from&to` | `fixtures/calendar.json` | Ops calendar |
| `GET /api/services/today` | `fixtures/services-today.json` | Dashboard aggregate |

## READ_ONLY guard

`packages/shared/src/hops/readOnly.ts` blocks non-GET upstream calls and known mutation paths. Worker enforces `assertHopsReadOnly` before upstream fetch.

## Live discovery (manual)

Run locally with credentials in `apps/web/.dev.vars` (never commit):

```bash
pnpm hops:smoke
```

Requires `HOPS_SERVICE_USERNAME`, `HOPS_SERVICE_PASSWORD`, and `HOPS_USE_FIXTURES=false`.
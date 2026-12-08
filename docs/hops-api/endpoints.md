# HOPS upstream API — read-only catalog (AU)

Empirical discovery from `www.hops.org.au` SPA (`main.*.js`), webpack source maps (`Rosters/UserAccountTurnsService.js`, `UserAccounts/UserAccountService.js`, `Auth/AuthService.js`), and probes against **`https://api.hops.org.au`** (Dec 2026).

Credentials were **not** available in the Cloud Agent env during discovery; roster JSON shapes are from HOPS source. Calendar/cover remain **legacy PHP** in the SPA route table.

## Transport

| Item | Value |
|------|--------|
| Web | `https://www.hops.org.au` |
| JSON API (AU) | `https://api.hops.org.au` |
| Client | Axios; `withCredentials` on auth; roster calls use `Hops-Auth: <jwt>` |
| Auth | `POST /api/auth` → JWT; `GET /api/account/info` with `Hops-Auth` |

Unauthenticated probe example:

```http
GET https://api.hops.org.au/api/account/rosters/future
→ 403 application/json {"hops.auth":{"at":false,...}}
```

## BFF mapping (Better HOPS Plus)

| BFF route | Upstream (authenticated) | Method |
|-----------|--------------------------|--------|
| `POST /api/auth/login` | `/api/auth` | `POST` |
| `POST /api/auth/logout` | `/api/auth` | `DELETE` |
| `GET /api/me` | `/api/account/info` | `GET` |
| `GET /api/roster/me` | `/api/account/rosters/future` (or `/all`) | `GET` |
| `GET /api/roster/gaps` | *pending* — legacy `/short_notice_cover_menu.php` or `/api/raildays/*` | — |
| `GET /api/calendar` | *pending* — legacy `/operations_date.php` or `/api/raildays/calendar` (403 without auth) | — |
| `GET /api/services/today` | `/api/account/rosters` filtered to today (Adelaide) | `GET` |

Fixture mode (`HOPS_USE_FIXTURES=true`) uses `docs/hops-api/fixtures/*.json` (BFF-shaped rows) plus `fixtures/upstream/*.redacted.json` (raw HOPS).

## Session & profile

| Path | Method | Body / headers |
|------|--------|----------------|
| `/api/auth` | `POST` | `{ username, password, totp?, prolonged?, totp_trusted_device? }` |
| `/api/auth` | `DELETE` | End session (logout log) |
| `/api/auth/ping` | `POST` | Refresh token |
| `/api/account/info` | `GET` | `Hops-Auth` optional; response uses `railways[]` (orgs) |
| `/api/auth/permissions/mine/has` | `GET` | `Permissions` = JSON array of `[pid, pvar?]` |
| `/api/notices` | `GET` | Public `{ HopsSystemNotice }` |

## My roster (turns)

| Path | Query | Notes |
|------|-------|-------|
| `/api/account/rosters` | — | Future turns + shifts; includes today |
| `/api/account/rosters/future` | `userId`, `departmentId`, `userDepartmentId` | SPA “Future” tab |
| `/api/account/rosters/past` | same | Past |
| `/api/account/rosters/all` | same | All |
| `/api/account/rosters/totals` | same | Hours/turn totals |

SPA routes: `/user_roster`, `/user_roster.php`.

Upstream fixture: `fixtures/upstream/rosters-future.redacted.json`.

## Gaps / vacancies

- Legacy menu: `/short_notice_cover_menu.php` (permission-gated; not in React service layer).
- Candidate JSON (403 unauthenticated): `/api/raildays/calendar`, `/api/raildays/rosters`, etc.
- BFF fixture until capture: `fixtures/roster-gaps.json`.

## Operations calendar

- Linked from roster UI: `/operations_date.php?d=YYYYMMDD`, `/timetable_detail.php?t={id}`.
- Candidate: `/api/raildays/calendar` (403 without auth).
- BFF fixture: `fixtures/calendar.json`.

## READ_ONLY guard

`packages/shared/src/hops/readOnly.ts`:

- Permits `GET`/`HEAD`/`OPTIONS` for all paths.
- Permits session mutations only: `POST`/`DELETE` `/api/auth`, `POST` `/api/auth/ping`.
- Blocks known HOPS volunteer/mutation path patterns.

## Live capture (local only)

```bash
cp .dev.vars.example apps/web/.dev.vars   # HOPS_SERVICE_USERNAME/PASSWORD
HOPS_API_BASE_URL=https://api.hops.org.au pnpm hops:smoke
```

Never run with production creds in CI.

## Blockers

1. No `HOPS_SERVICE_*` secrets in Cloud Agent environment.
2. Calendar and short-notice cover need authenticated capture (legacy PHP + `/api/raildays/*`).
3. Worker `hops-client.ts` still supports fixture mode; live path uses JSON API login (this branch).
# Multi-agent playbook

## Merge order

1. `packages/shared` + `packages/db`
2. `apps/web` Worker BFF
3. `apps/web` Vue UI
4. `apps/desktop`
5. `apps/ios`
6. `.github/workflows`

## Tracks

| Branch pattern | Owner |
|----------------|--------|
| `cursor/hops-api-discovery-2175` | Fixtures, mappers, READ_ONLY |
| `cursor/better-hops-plus-2175` | Worker, web, CI |
| `cursor/ios-swift-2175` | SwiftUI + xtool |

Integrator merges into `cursor/better-hops-plus-2175` then PR → `main`.

## Invariants

- HOPS integration is **read-only** (GET upstream; BFF login/logout only mutates local session).
- No secrets in git; `.dev.vars` is gitignored.
- CI uses fixtures, not live HOPS creds.
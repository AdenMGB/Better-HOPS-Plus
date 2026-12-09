# Security

## Secrets storage

| Surface | Names | Notes |
|---------|--------|--------|
| Local dev | `apps/web/.dev.vars` | Copy from [`.dev.vars.example`](../.dev.vars.example); gitignored |
| GitHub Actions | `CLOUDFLARE_*`, `D1_DATABASE_ID`, `SESSION_SIGNING_SECRET`, `HOPS_*` | [Repository secrets/variables](https://github.com/AdenMGB/Better-HOPS-Plus/settings/secrets/actions) |
| Cloudflare Worker | Same optional HOPS + session secrets | CI sync after deploy, or `wrangler secret put` |

Never commit real credentials. CI runs [gitleaks](https://github.com/gitleaks/gitleaks) on every PR (config: [`.gitleaks.toml`](../.gitleaks.toml)).

## Credential rotation

If any of the following were exposed in chat, logs, or a public fork, **rotate immediately** and revoke the old values:

1. **Cloudflare API token** — create a new token (Workers + D1 + Account read), update GitHub `CLOUDFLARE_API_TOKEN`, delete the old token.
2. **R2 or other Cloudflare keys** — rotate in dashboard; update wherever they were stored.
3. **HOPS service password** — change in HOPS admin; update GitHub `HOPS_SERVICE_PASSWORD` and Worker secret.
4. **Session signing** — generate a new `SESSION_SIGNING_SECRET` (e.g. `openssl rand -base64 32`); update GitHub + Worker. Existing user sessions will invalidate.

After rotation, redeploy via [Deploy workflow](https://github.com/AdenMGB/Better-HOPS-Plus/actions/workflows/deploy.yml).

## READ_ONLY guard

The BFF refuses mutating HOPS routes. See `packages/shared` and `docs/hops-api/endpoints.md`.
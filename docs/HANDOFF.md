# TITAN-RAW: Session Handoff

> Read this first in a new Claude Code session. Last updated 2026-11-30.
> State marked **verified** was observed; **configured** means set up but not yet seen working.

## Goal
Ship TITAN-RAW, a structured 100% raw vegan app, live on Vercel with a Neon Postgres database, with sign-in observed working.

## Current state
| Area | State |
|---|---|
| Code | `main` is green on CI (tsc, lint, build, 150 Vitest, 6 Playwright) and CodeQL: **verified** |
| Repo | `kanders252/github.com-kanders252-titan-raw` (public). Draft PR #1 has base `baseline`, head `main` |
| Security | CodeQL, Dependabot (skips major bumps), CODEOWNERS, SECURITY.md, read-only CI: **verified** |
| Vercel project | Team `cyber-titan1`, project **`titan-raw`** (renamed from `github-com-kanders252-titan-raw`, which Chrome flags as a lookalike), Node 22.x, Git-connected: **verified** |
| Live site | Builds, but every page returns 500 because there's no DB and no `NEXTAUTH_SECRET` yet: **verified** |
| Database | Not created. **Blocked:** Neon marketplace terms not yet accepted by the owner |
| Auth | Google OAuth / magic link: **not configured, not observed** |

## Blocker (owner action)
Accept Neon terms: https://vercel.com/cyber-titan1/~/integrations/accept-terms/neon?source=cli

## Remaining queue (in order)
1. **Vercel CLI:** `npm i -g vercel@latest`, then `vercel login` (device flow; the owner approves in the browser). Then `vercel link --yes --project titan-raw`.
2. **Create the DB:** `vercel integration add neon --name titan-raw-db --meta region=iad1 --no-env-pull`
3. **Production env vars** (`vercel env add <NAME> production`):
   - `DIRECT_URL` = the value of `DATABASE_URL_UNPOOLED`
   - `NEXTAUTH_SECRET` = `openssl rand -base64 32`
   - `NEXTAUTH_URL` = the final `https://titan-raw….vercel.app` (check with `vercel project inspect titan-raw`)
   - **Never** set `ENABLE_DEV_LOGIN`.
4. **Migrate + seed** (migrations never run on deploy), using either route:
   - `vercel env pull .env.production.local`, then `npx prisma migrate deploy && npx prisma db seed` with those vars
   - GitHub Actions → **db-migrate** → Run workflow. It needs the GitHub environment `production` with secrets `DATABASE_URL` and `DIRECT_URL`.
   - Expect "All 18 recipes pass validateRawCompliance" and 3 "✓ Template" lines.
5. **Deploy:** `vercel deploy --prod`. Verify `/`, `/recipes` and `/plans` return 200 and that `/api/auth/providers` has **no** `dev-login`.
6. **Google OAuth (owner):**
   - Create an OAuth client with redirect URI `https://<domain>/api/auth/callback/google`.
   - Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, then redeploy.
   - The owner runs `docs/AUTH_EXERCISE.md`.
7. **Owner decisions:**
   - repo visibility
   - PR #1 merge path (keep `baseline`, or force-push `main` with explicit approval)
   - whether logout must revoke JWTs server-side
   - closing the failing major-version Dependabot PRs (#5, #8, #9, #10)

## Cloud environment notes
- The personal environment **titan-raw** allows: `github.com`, `api.vercel.com`, `console.neon.tech`, `vercel.com`, `github-com-kanders252-titan-raw.vercel.app`.
- To verify the renamed site, the new `*.vercel.app` hostname must be added to that list.
- Installing the Vercel plugin and the Vercel MCP server was refused by the permission classifier (both change Claude's own config). The CLI is enough.

## Non-negotiables (from the original spec)
- 8 meal slots, fixed order: Infused Water, Breakfast, Morning Snack, Lunch, Afternoon Snack, Dinner, Evening Snack, Dessert.
- Every seed recipe must pass `validateRawCompliance`; the seed throws otherwise.
- Shopping list lives only in localStorage (`titan-raw-shopping-list`).
- HOME progress = `completedSlots.length / 8`.
- Usable at 375px width; abundance-oriented copy, no calorie counting.
- No secrets in chat or git.
- Report verified vs configured; never claim auth works until it has been observed.
- Model routing: Opus 5.5 is the backbone, Sonnet 5.5 does review/UI/E2E, Haiku only for bulk text, Fable 5.1 only as an async escalation.

## Update 2026-11-30
- Neon `titan-raw-db` provisioned and connected (iad1). Production env: DATABASE_URL (Neon), DIRECT_URL (unpooled), NEXTAUTH_SECRET, NEXTAUTH_URL=https://titan-raw.vercel.app. ENABLE_DEV_LOGIN is NOT set.
- Production builds run `prisma migrate deploy` via `scripts/vercel-build.sh` (the cloud container can't reach Postgres :5432). Both migrations are applied and 18 recipes are seeded (compliance-gated).
- `SEED_ON_BUILD=true` is still set in production, so every prod deploy re-runs the seed. Remove it (needs human approval): `vercel env rm SEED_ON_BUILD production --confirm-name SEED_ON_BUILD`
- Verified on github-com-kanders252-titan-raw.vercel.app: `/`, `/recipes` and `/login` return 200; `/plans` sends signed-out users to /login; `/api/auth/providers` is `{}` (no providers yet, no dev-login).
- titan-raw.vercel.app is assigned to the project but not yet checked from the container (not in its network allowlist).
- Next: Google OAuth (redirect https://titan-raw.vercel.app/api/auth/callback/google), add GOOGLE_CLIENT_ID/SECRET, redeploy, then run docs/AUTH_EXERCISE.md.

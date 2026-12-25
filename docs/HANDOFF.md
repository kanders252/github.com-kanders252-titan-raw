# TITAN-RAW: Session Handoff

> Read this first in a new Claude Code session. Last updated 2026-12-24.
> State marked **verified** was observed; **configured** means set up but not yet seen working.

## Goal
Ship TITAN-RAW, a structured 100% raw vegan app, live on Vercel with a Neon Postgres database, with sign-in observed working.

## Current state (2026-12-24)
| Area | State |
|---|---|
| Live site | https://titan-raw-cyber-titan1.vercel.app is **public** (Vercel Authentication now protects previews only). `/`, `/recipes` (18 recipes) and `/login` return 200 to anonymous visitors: **verified** |
| Database | Neon (free plan, `iad1`) connected via the Vercel Marketplace. Migrated and seeded: **verified** (live `/recipes` lists all 18) |
| Production env vars | `DATABASE_URL` (from Neon), `DIRECT_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL` set for Production. `SEED_ON_BUILD` exists but no code reads it |
| Sign-in | **Not configured.** `/api/auth/providers` returns `{}`, and `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` aren't in Vercel |
| PR #19 | Fixes `/plans` (the public list) wrongly redirecting to `/login`. CI green, draft, waiting for the owner to merge |
| Previews | Fail with a NextAuth "server configuration" error because `NEXTAUTH_SECRET` is Production-only. Also, Neon's `DATABASE_URL` targets Preview too, so previews would share the **production** database |
| Lookalike domain | `github-com-kanders252-titan-raw.vercel.app` is still attached (Chrome flags it as fake). Remove it in Vercel → titan-raw → Settings → Domains |

## Remaining queue (in order)
1. **Owner:** merge PR #19, then confirm `/plans` returns 200 when logged out.
2. **Owner:** Google OAuth client.
   - Redirect URI: `https://titan-raw-cyber-titan1.vercel.app/api/auth/callback/google`.
   - Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` (Production), then redeploy.
   - Verify `/api/auth/providers` lists `google`, then run `docs/AUTH_EXERCISE.md`.
3. **Owner:** remove the lookalike domain (above).
4. Previews: give them their own Neon branch (per-preview branching) and a Preview-only `NEXTAUTH_SECRET` before relying on them.
5. Owner decisions:
   - repo visibility
   - PR #1 merge path
   - JWT logout revocation
   - closing the failing major-version Dependabot PRs

## Cloud environment notes
- The personal environment **titan-raw** allows: `github.com`, `api.vercel.com`, `console.neon.tech`, `vercel.com`, `titan-raw.vercel.app`, `titan-raw-cyber-titan1.vercel.app`, `github-com-kanders252-titan-raw.vercel.app`.
- The Vercel MCP tools (when connected) can read the project, env var names, deployments and protected URLs. Use them before the CLI.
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

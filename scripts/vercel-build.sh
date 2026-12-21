#!/usr/bin/env bash
# Vercel build entrypoint.
# Production builds apply pending Prisma migrations before building.
# The compliance-gated seed runs only when SEED_ON_BUILD=true is set (one-off).
set -euo pipefail
if [ "${VERCEL_ENV:-}" = "production" ]; then
  npx prisma migrate deploy
  if [ "${SEED_ON_BUILD:-}" = "true" ]; then
    npx prisma db seed
  fi
fi
npx next build

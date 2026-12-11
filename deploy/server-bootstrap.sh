#!/bin/bash
# Run once in cPanel Terminal (~/repositories/afriosh after git clone).
set -euo pipefail
REPO=~/repositories/afriosh
cd "$REPO/Backend"
npm ci --omit=dev
npx prisma generate
# Create Backend/.env manually before migrate (see deploy/DEPLOY.md).
echo "Next: edit Backend/.env, run: npx prisma migrate deploy"
echo "Then configure cPanel Setup Node.js App -> $REPO/Backend, startup src/server.js"
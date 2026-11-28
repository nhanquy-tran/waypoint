#!/usr/bin/env bash
# Vercel "Ignored Build Step": exit 0 skips the build, exit 1 builds.
# Only main deploys (Hobby plan build quota), and only when the web app, shared code or dependencies change.
REF="${VERCEL_GIT_COMMIT_REF:-main}"
[ "$REF" = "main" ] || { echo "skip: $REF is not main"; exit 0; }
cd "$(git rev-parse --show-toplevel)" || exit 1
git rev-parse -q --verify HEAD^ >/dev/null || exit 1
if git diff --quiet HEAD^ HEAD -- apps/web packages package.json package-lock.json .github/scripts/vercel-ignore.sh; then
  echo "skip: no changes in apps/web, packages or dependencies"; exit 0
fi
exit 1

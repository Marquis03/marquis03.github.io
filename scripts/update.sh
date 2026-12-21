#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR/.."

SKIP_METRICS=0
AUTO_PUSH=0

for arg in "$@"; do
  case "$arg" in
    --skip-metrics) SKIP_METRICS=1 ;;
    --push) AUTO_PUSH=1 ;;
    *)
      echo "Unknown option: $arg"
      echo "Usage: ./scripts/update.sh [--skip-metrics] [--push]"
      exit 1
      ;;
  esac
done

echo "========================================"
echo " Homepage One-Click Update"
echo "========================================"

if [[ -z "${GITHUB_TOKEN:-}" ]] && command -v gh >/dev/null 2>&1; then
  GITHUB_TOKEN="$(gh auth token 2>/dev/null || true)"
  export GITHUB_TOKEN
fi

echo
echo "[1/5] Syncing with origin/main..."
node scripts/sync.cjs

if [[ "$SKIP_METRICS" -eq 0 ]]; then
  echo
  echo "[2/5] Updating GitHub stars and Google Scholar citations..."
  node scripts/update-metrics.cjs
else
  echo
  echo "[2/5] Skipping metrics update (--skip-metrics)."
fi

echo
echo "[3/5] Building static site and SEO/GEO files..."
node scripts/build.cjs

echo
echo "[4/5] Running validation checks..."
node scripts/build.cjs --check
node scripts/check.cjs

echo
echo "[5/5] Git status:"
git status -s

if [[ -z "$(git status --porcelain)" ]]; then
  echo "No uncommitted changes."
  exit 0
fi

DO_PUSH="n"
if [[ "$AUTO_PUSH" -eq 1 ]]; then
  DO_PUSH="y"
else
  echo
  read -r -p "Commit and push all changes to origin/main? [y/N]: " DO_PUSH
fi

if [[ "$DO_PUSH" =~ ^[Yy]$ ]]; then
  COMMIT_MSG="chore: update homepage"
  if [[ "$AUTO_PUSH" -eq 0 ]]; then
    read -r -p "Commit message [default: chore: update homepage]: " CUSTOM_MSG
    if [[ -n "$CUSTOM_MSG" ]]; then
      COMMIT_MSG="$CUSTOM_MSG"
    fi
  fi
  git add -A
  git commit -m "$COMMIT_MSG"
  git push origin main
  echo
  echo "[OK] Pushed to origin/main successfully."
else
  echo
  echo "[OK] Local build complete (not pushed)."
fi

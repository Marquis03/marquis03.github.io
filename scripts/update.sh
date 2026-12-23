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

if [[ "$SKIP_METRICS" -eq 0 ]]; then
  echo
  echo "[1/4] Updating GitHub stars and Google Scholar citations..."
  node scripts/update-metrics.cjs
else
  echo
  echo "[1/4] Skipping metrics update (--skip-metrics)."
fi

echo
echo "[2/4] Building static site and SEO/GEO files..."
node scripts/build.cjs

echo
echo "[3/4] Running validation checks..."
node scripts/build.cjs --check
node scripts/check.cjs

echo
echo "[4/4] Git status:"
git status -s

HAS_CHANGES=0
if [[ -n "$(git status --porcelain)" ]]; then
  HAS_CHANGES=1
fi

AHEAD_COUNT="$(git rev-list --count origin/main..HEAD 2>/dev/null || echo 0)"

if [[ "$HAS_CHANGES" -eq 0 && "$AHEAD_COUNT" -eq 0 ]]; then
  echo "Working tree clean and up to date with origin/main."
  exit 0
fi

if [[ "$HAS_CHANGES" -eq 0 ]]; then
  echo "No uncommitted changes, but local branch is $AHEAD_COUNT commit(s) ahead of origin/main."
fi

DO_PUSH="n"
if [[ "$AUTO_PUSH" -eq 1 ]]; then
  DO_PUSH="y"
else
  echo
  if [[ "$HAS_CHANGES" -eq 1 ]]; then
    read -r -p "Commit and push all changes to origin/main? [y/N]: " DO_PUSH
  else
    read -r -p "Push $AHEAD_COUNT pending commit(s) to origin/main? [y/N]: " DO_PUSH
  fi
fi

if [[ "$DO_PUSH" =~ ^[Yy]$ ]]; then
  if [[ "$HAS_CHANGES" -eq 1 ]]; then
    COMMIT_MSG="chore: update homepage"
    if [[ "$AUTO_PUSH" -eq 0 ]]; then
      read -r -p "Commit message [default: chore: update homepage]: " CUSTOM_MSG
      if [[ -n "$CUSTOM_MSG" ]]; then
        COMMIT_MSG="$CUSTOM_MSG"
      fi
    fi
    git add -A
    git commit -m "$COMMIT_MSG"
  fi

  PUSH_ATTEMPT=0
  while true; do
    PUSH_ATTEMPT=$((PUSH_ATTEMPT + 1))
    if git push origin main; then
      echo
      echo "[OK] Pushed to origin/main successfully."
      break
    fi

    if [[ "$AUTO_PUSH" -eq 1 ]]; then
      if [[ "$PUSH_ATTEMPT" -lt 3 ]]; then
        echo "[WARN] git push failed (attempt $PUSH_ATTEMPT/3). Retrying in 3s..."
        sleep 3
        continue
      fi
      exit 1
    else
      echo
      read -r -p "git push failed (timeout or network error). Retry? [Y/n]: " RETRY_PUSH
      if [[ -z "$RETRY_PUSH" || "$RETRY_PUSH" =~ ^[Yy]$ ]]; then
        continue
      fi
      exit 1
    fi
  done
else
  echo
  echo "[OK] Local build complete (not pushed)."
fi

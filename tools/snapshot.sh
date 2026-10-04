#!/usr/bin/env bash
# Commit the current state of the project, and send it to the user's git server when one is configured:
#   tools/snapshot.sh "<message>"
# Run it before a daily run starts (picks up anything changed by hand) and again when it ends.
# Tracked: the project itself (engine, tools, docs, demo) and each episode's episode.json — the record of past topics.
# Not tracked: the rest of episodes/ (hero scenes, publish notes, films), flux3/, secrets, build output (see .gitignore).
# Prints which engine/ tools/ docs/ files changed, because a daily run is not supposed to touch them.
# Pushes only the main branch to "origin"; an unreachable server is reported and never fails the run.
set -euo pipefail
cd "$(dirname "$0")/.."
MSG=${1:?usage: tools/snapshot.sh "<message>"}
git rev-parse --git-dir >/dev/null 2>&1 || { echo "SNAPSHOT SKIPPED: not a git repository (run: git init)"; exit 0; }

git add -A
if git diff --cached --quiet; then
  echo "SNAPSHOT: nothing changed"
else
  CORE=$(git diff --cached --name-status -- engine tools docs | grep -v 'engine/calendar.json' || true)
  git commit -q -m "$MSG"
  echo "SNAPSHOT $(git rev-parse --short HEAD): $MSG"
  git show --stat --format= HEAD | tail -n 1
  if [[ -n "$CORE" ]]; then
    echo "ENGINE CHANGED in this snapshot (report these to the user; undo with: git revert $(git rev-parse --short HEAD)):"
    echo "$CORE" | sed 's/^/  /'
  fi
fi

if [[ "$(git branch --show-current)" == main ]] && git remote get-url origin >/dev/null 2>&1; then
  if [[ "$(git rev-parse HEAD)" == "$(git rev-parse -q --verify refs/remotes/origin/main || true)" ]]; then
    echo "SYNC: server already up to date"
  elif git push -q origin main 2>/dev/null; then
    echo "SYNC: pushed main to $(git remote get-url origin | sed 's#.*@##')"
  else
    echo "SYNC FAILED: could not reach the git server; the commit is safe locally and goes up with the next snapshot"
  fi
fi

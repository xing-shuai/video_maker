#!/usr/bin/env bash
# Commit the current state of the project to the local repository:
#   tools/snapshot.sh "<message>"
# Run it before a daily run starts (picks up anything changed by hand) and again when it ends.
# Tracked: the project itself (engine, tools, docs, demo) and each episode's episode.json — the record of past topics.
# Not tracked: the rest of episodes/ (hero scenes, publish notes, films), flux3/, secrets, build output (see .gitignore).
# Prints which engine/ tools/ docs/ files changed, because a daily run is not supposed to touch them.
# Never pushes: the user decides when the server is synced (git push origin main). It only says how far ahead the local branch is.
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

if git rev-parse -q --verify refs/remotes/origin/main >/dev/null 2>&1; then
  AHEAD=$(git rev-list --count refs/remotes/origin/main..HEAD)
  [[ "$AHEAD" -gt 0 ]] && echo "NOT PUSHED: $AHEAD commit(s) are only on this machine (the user syncs the server by hand)"
fi
exit 0

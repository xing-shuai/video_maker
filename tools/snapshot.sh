#!/usr/bin/env bash
# Commit the current state of the project so every run can be inspected and undone:
#   tools/snapshot.sh "<message>"
# Run it before a daily run starts (picks up anything changed by hand) and again when it ends.
# Prints which engine/ and tools/ files changed, because a daily run is not supposed to touch them.
# episodes/ is not tracked (see .gitignore), so this records changes to the project itself.
# Never pushes: the user decides when the remote is synced.
set -euo pipefail
cd "$(dirname "$0")/.."
MSG=${1:?usage: tools/snapshot.sh "<message>"}
git rev-parse --git-dir >/dev/null 2>&1 || { echo "SNAPSHOT SKIPPED: not a git repository (run: git init)"; exit 0; }

git add -A
if git diff --cached --quiet; then echo "SNAPSHOT: nothing changed"; exit 0; fi
CORE=$(git diff --cached --name-status -- engine tools docs | grep -v 'engine/calendar.json' || true)
git commit -q -m "$MSG"
echo "SNAPSHOT $(git rev-parse --short HEAD): $MSG"
git show --stat --format= HEAD | tail -n 1
if [[ -n "$CORE" ]]; then
  echo "ENGINE CHANGED in this snapshot (report these to the user; undo with: git revert $(git rev-parse --short HEAD)):"
  echo "$CORE" | sed 's/^/  /'
fi

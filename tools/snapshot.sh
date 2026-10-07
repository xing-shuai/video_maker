#!/usr/bin/env bash
# Commit the current state of the project to the local repository, then push main to origin:
#   tools/snapshot.sh "<message>"
# Run it before a daily run starts (picks up anything changed by hand) and again when it ends.
# Tracked: the project itself (engine, tools, docs, demo) and each episode's text — episode.json, hero.js, out/publish.md,
# assets/assets.json — plus episodes/index.md.
# Not tracked: films, covers, audio and photos under episodes/, flux3/, secrets, build output (see .gitignore).
# Prints which engine/ tools/ docs/ files changed, because a daily run is not supposed to touch them.
# Then pushes main to origin (plain push: never forced, never another branch or remote). A push that fails — no network, remote ahead —
# is only reported: the commits stay on this machine and go up with the next snapshot. SNAPSHOT_NO_PUSH=1 skips the push.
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

ahead() { git rev-parse -q --verify refs/remotes/origin/main >/dev/null 2>&1 && git rev-list --count refs/remotes/origin/main..HEAD || echo '?'; }
AHEAD=$(ahead)
if [[ "$AHEAD" == 0 ]]; then
  :
elif [[ "$(git branch --show-current)" != main ]]; then
  echo "NOT PUSHED: on branch $(git branch --show-current), only main is pushed"
elif ! git remote get-url origin >/dev/null 2>&1; then
  echo "NOT PUSHED: no remote named origin"
elif [[ -n "${SNAPSHOT_NO_PUSH:-}" ]]; then
  echo "NOT PUSHED: $AHEAD commit(s) are only on this machine (SNAPSHOT_NO_PUSH is set)"
elif OUT=$(timeout 60 git push -q origin main 2>&1); then
  echo "PUSHED: $AHEAD commit(s) to origin/main ($(git rev-parse --short HEAD))"
else
  echo "PUSH FAILED: $(ahead) commit(s) are only on this machine; they go up with the next snapshot (tell the user)"
  echo "$OUT" | tail -n 3 | sed 's/^/  /'
fi
exit 0

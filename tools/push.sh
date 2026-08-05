#!/usr/bin/env bash
# One command to clear stale locks, run the quality gates, commit and push.
#
#   ./tools/push.sh "Batch 5: abdominal anatomy"
#
# Why this exists: Claude writes into this folder over a sandboxed mount that
# cannot delete files. Git creates .git/index.lock during those writes and it
# gets orphaned, which blocks the next commit from GitHub Desktop or Terminal.
# This script clears it first, so that never surfaces.

set -uo pipefail
cd "$(dirname "$0")/.." || exit 1

MSG="${1:-}"
if [ -z "$MSG" ]; then
  echo "  Usage: ./tools/push.sh \"your commit message\""
  exit 1
fi

echo "── clearing stale git locks"
find .git -name "*.lock" -delete 2>/dev/null
echo "   locks remaining: $(find .git -name '*.lock' 2>/dev/null | wc -l | tr -d ' ')"

echo "── quality gates"
if ! command -v node >/dev/null 2>&1; then
  echo "   node not installed on this machine — skipping."
  echo "   (Claude runs the full gates before handing the batch over, so this is"
  echo "    a second line of defence, not the only one. To enable it locally:"
  echo "    brew install node)"
elif [ -x ./tools/gates.sh ]; then
  if ! ./tools/gates.sh > /tmp/medkb-gates.log 2>&1; then
    echo "   GATES FAILED — nothing committed. Full log:"
    echo ""
    tail -40 /tmp/medkb-gates.log
    exit 1
  fi
  grep -E 'entries ·|calculators ·' /tmp/medkb-gates.log | head -2
  echo "   all gates passed"
else
  echo "   (gates.sh not executable — skipping; run: chmod +x tools/gates.sh)"
fi

if [ -z "$(git status --porcelain)" ]; then
  echo "── nothing to commit"
else
  echo "── committing"
  git add -A
  git commit -q -m "$MSG"
  echo "   $(git log --oneline -1)"
fi

echo "── pushing"
REMOTES="$(git remote)"
[ -z "$REMOTES" ] && { echo "   no remotes configured"; exit 1; }

FAILED=0
for R in $REMOTES; do
  if git push -q "$R" 2>/tmp/medkb-push.log; then
    echo "   ✓ $R  →  $(git remote get-url "$R" | sed 's|https://||;s|\.git$||')"
  else
    echo "   ✗ $R FAILED:"
    sed 's/^/       /' /tmp/medkb-push.log | head -6
    FAILED=1
  fi
done

if [ "$(echo "$REMOTES" | wc -w | tr -d ' ')" -lt 2 ]; then
  echo ""
  echo "   Only one remote. That is a single point of failure for $(git rev-list --count HEAD) commits."
  echo "   Add a mirror (see RESTORE.md):"
  echo "     git remote add mirror https://codeberg.org/<you>/medkb.git && git push -u mirror main"
fi

if [ "$FAILED" = "1" ]; then
  echo ""
  echo "   The commit is saved locally. Open GitHub Desktop and click Push origin,"
  echo "   or re-authenticate: GitHub Desktop > Settings > Accounts > Sign in."
  exit 1
fi

echo ""
echo "   Live in about a minute: https://pushpakgc.github.io/medkb/"

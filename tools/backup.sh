#!/usr/bin/env bash
# Timestamped backup of the whole knowledge base.
#
#   ./tools/backup.sh              # writes to ../backups/
#   ./tools/backup.sh /Volumes/USB # or anywhere else you like
#
# Produces two things:
#   medkb-YYYY-MM-DD-HHMM.zip         the working tree — data, code, images, docs
#   medkb-YYYY-MM-DD-HHMM.bundle      the complete git history in a single file
#
# The bundle is the important one. A zip preserves today's files; a git bundle
# preserves every commit, and can be cloned from directly:
#     git clone medkb-2026-08-05-0130.bundle recovered-medkb
# So even if GitHub vanished entirely, one file rebuilds the full repository
# with its history intact. See RESTORE.md.

set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
REPO="$(pwd)"
NAME="$(basename "$REPO")"

DEST="${1:-$REPO/../backups}"
mkdir -p "$DEST" || { echo "  cannot create $DEST"; exit 1; }
DEST="$(cd "$DEST" && pwd)"
STAMP="$(date +%Y-%m-%d-%H%M)"

echo "── backing up $NAME"
echo "   to $DEST"

# ---- 1. git bundle: the entire history in one file -------------------------
if [ -d .git ]; then
  find .git -name "*.lock" -delete 2>/dev/null
  if git bundle create "$DEST/$NAME-$STAMP.bundle" --all >/dev/null 2>&1; then
    echo "   ✓ history   $NAME-$STAMP.bundle  ($(du -h "$DEST/$NAME-$STAMP.bundle" | cut -f1))"
  else
    echo "   ! git bundle failed — the zip below is still a complete copy of today's files"
  fi
  UNCOMMITTED="$(git status --porcelain | wc -l | tr -d ' ')"
  [ "$UNCOMMITTED" != "0" ] && echo "   ! $UNCOMMITTED uncommitted change(s) — in the zip, not in the bundle"
  UNPUSHED="$(git rev-list --count @{u}..HEAD 2>/dev/null || echo 0)"
  [ "$UNPUSHED" != "0" ] && echo "   ! $UNPUSHED commit(s) not pushed to any remote"
fi

# ---- 2. zip of the working tree --------------------------------------------
if command -v zip >/dev/null 2>&1; then
  # build in a scratch dir first — some mounted filesystems refuse to replace
  # an existing archive in place, which would otherwise leave a 0-byte file
  TMPZIP="$(mktemp -d)/$NAME-$STAMP.zip"
  if ( cd .. && zip -qr "$TMPZIP" "$NAME" \
        -x "$NAME/node_modules/*" "$NAME/.shots/*" "$NAME/.git/*" "*.DS_Store" ) \
     && mv -f "$TMPZIP" "$DEST/$NAME-$STAMP.zip" 2>/dev/null; then
    echo "   ✓ files     $NAME-$STAMP.zip  ($(du -h "$DEST/$NAME-$STAMP.zip" | cut -f1))"
  else
    rm -f "$DEST/$NAME-$STAMP.zip"          # never leave an empty archive behind
    echo "   ! zip failed — the bundle above is the complete backup; zip is a convenience"
  fi
  rm -rf "$(dirname "$TMPZIP")" 2>/dev/null
else
  echo "   ! zip not found — skipping the file archive"
fi

# ---- 3. a plain copy of the data, readable without any tooling --------------
mkdir -p "$DEST/latest-data"
cp -f data/*.json "$DEST/latest-data/" 2>/dev/null
cp -f CONTENT.md PROGRESS.md "$DEST/latest-data/" 2>/dev/null
echo "   ✓ plain     latest-data/  ($(ls "$DEST/latest-data" | wc -l | tr -d ' ') files, always current)"

# ---- 4. prune: keep the ten most recent of each kind ------------------------
for ext in zip bundle; do
  ls -t "$DEST"/$NAME-*.$ext 2>/dev/null | tail -n +11 | while read -r old; do
    rm -f "$old" && echo "   · pruned $(basename "$old")"
  done
done

echo ""
echo "── verify (do this occasionally, not just when you need it)"
echo "   git bundle verify \"$DEST/$NAME-$STAMP.bundle\""
echo ""
echo "   A backup you have never restored from is a hypothesis. RESTORE.md"
echo "   has the three commands that turn it back into a working repo."

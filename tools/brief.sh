#!/usr/bin/env bash
# One compact snapshot of the whole project, for the start of a new session.
#
#   ./tools/brief.sh
#
# Why this exists: orienting in this repo used to mean reading PROGRESS.md,
# CONTENT.md, data/index.json and grepping every data file for entry ids —
# tens of thousands of tokens before a single line of work got done, and most
# of it boilerplate that repeats seven times over. This prints the same
# information in about sixty lines. Read this instead. Only open CONTENT.md
# when you are about to break one of the rules it explains.

set -uo pipefail
cd "$(dirname "$0")/.." || exit 1

node -e '
const fs = require("fs"), path = require("path");
const idx = JSON.parse(fs.readFileSync("data/index.json", "utf8"));
const pad = (s, n) => String(s).padEnd(n);

let total = 0, corrected = [], unverified = [], calcs = 0;
const files = [];

for (const f of idx.subjects) {
  const d = JSON.parse(fs.readFileSync(path.join("data", f), "utf8"));
  const ids = [];
  for (const s of d.sections || [])
    for (const e of s.entries || []) {
      ids.push(e.id); total++;
      if (e.calc) calcs++;
      const t = e.tags || [];
      if (t.includes("source-corrected")) corrected.push(e.id);
      if (t.includes("unverified")) unverified.push(e.id);
    }
  files.push({ f, title: d.title, ids });
}

console.log("\n  MEDKB — session brief");
console.log("  " + "-".repeat(64));
console.log(`  ${total} entries · ${files.length} data files · ${calcs} calculators`);
console.log(`  service worker ${(fs.readFileSync("sw.js","utf8").match(/VERSION\s*=\s*.([^\x27]+)/)||[])[1]}`);

console.log("\n  FILES AND ENTRY IDS");
for (const { f, title, ids } of files) {
  console.log(`\n  ${f}  —  ${title}  (${ids.length})`);
  let line = "     ";
  for (const id of ids) {
    if ((line + id).length > 76) { console.log(line); line = "     "; }
    line += id + " ";
  }
  if (line.trim()) console.log(line);
}

console.log("\n  DISCIPLINE / SYSTEM VIEWS (all share the same order array)");
console.log("     disciplines: " + idx.views.filter(v => v.match.startsWith("disc:")).map(v => v.id).join(", "));
console.log("     systems:     " + idx.views.filter(v => v.match.startsWith("sys:")).map(v => v.id).join(", "));
console.log("     system view order: Anatomy > Physiology > Pathology > Microbiology > Pharmacology > Conditions > Clinical");

console.log(`\n  SOURCE CORRECTIONS (${corrected.length})`);
console.log("     " + corrected.join(", "));
if (unverified.length) console.log(`\n  UNVERIFIED (${unverified.length}): ` + unverified.join(", "));

console.log("\n  STANDING RULES (full text in CONTENT.md)");
console.log("     1  pre-op is sealed — preop.html only, no sys: tags, no links either way");
console.log("     2  every entry: exactly one disc: tag, zero or more sys:; first sys: wins");
console.log("     3  distinctive terms go in aka — search does not index facts or body");
console.log("     4  flag source errors, tag source-corrected, explain in warning");
console.log("     5  Australian practice — AMH, eTG, ANZCA, RACS; creatinine umol/L");
console.log("     6  ids are permanent; append, never rewrite; summary under 15 words");
console.log("     7  bump VERSION in sw.js every release");
console.log("");
' 2>/dev/null || {
  echo "  node is not installed — falling back to a coarse listing"
  echo ""
  grep -h '"id"' data/*.json | head -200
  exit 0
}

echo "  REMAINING SCREENSHOTS"
sed -n '/^## Remaining screenshots/,/^---/p' PROGRESS.md | sed 's/^/  /'
echo "  OUTSTANDING"
sed -n '/^## Outstanding tasks/,$p' PROGRESS.md | sed 's/^/  /'

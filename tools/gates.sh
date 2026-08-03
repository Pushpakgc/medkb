#!/usr/bin/env bash
# Run every quality gate. Do this before each commit.
set -e
cd "$(dirname "$0")/.."
echo "── node --check app.js"
node --check app.js && echo "  ok"
echo "── schema and link gates"
node tools/check.js
echo "── calculator verification"
node tools/calc-test.js
echo "── view assembly"
node tools/view-test.js
echo "── render and search"
node tools/render-test.js
echo "All gates passed."

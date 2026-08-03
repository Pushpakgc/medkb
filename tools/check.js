#!/usr/bin/env node
/* Quality gates — MEDKB-SPEC section 8.
   Run from the repo root:  node tools/check.js
   Exit code 1 if any gate fails. Warnings do not fail the build. */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA = path.join(ROOT, 'data');
const errors = [];
const warns = [];
const err = m => errors.push(m);
const warn = m => warns.push(m);

/* ---- gate 1: engine parses ---- */
try {
  new Function(fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8'));
} catch (e) {
  err(`app.js does not parse: ${e.message}`);
}

/* ---- gate 2: every data file is valid JSON ---- */
let manifest;
try {
  manifest = JSON.parse(fs.readFileSync(path.join(DATA, 'index.json'), 'utf8'));
} catch (e) {
  err(`data/index.json does not parse: ${e.message}`);
  report();
}

const subjects = [];
for (const file of manifest.subjects || []) {
  const p = path.join(DATA, file);
  if (!fs.existsSync(p)) { err(`index.json lists ${file}, which does not exist`); continue; }
  try {
    subjects.push({ file, data: JSON.parse(fs.readFileSync(p, 'utf8')) });
  } catch (e) {
    err(`data/${file} does not parse: ${e.message}`);
  }
}

/* also flag orphan data files nobody loads */
for (const f of fs.readdirSync(DATA)) {
  if (f.endsWith('.json') && f !== 'index.json' && !(manifest.subjects || []).includes(f))
    warn(`data/${f} exists but is not listed in index.json — it will not load`);
}

/* ---- collect entries ---- */
const entries = [];
const byId = new Map();
for (const { file, data } of subjects) {
  if (!data.id) err(`${file}: subject has no id`);
  for (const sec of data.sections || []) {
    if (!sec.title) err(`${file}: a section has no title`);
    for (const en of sec.entries || []) {
      entries.push({ file, section: sec.title, en });
      if (en.id) {
        if (byId.has(en.id)) err(`duplicate id "${en.id}" — in ${byId.get(en.id).file} and ${file}`);
        else byId.set(en.id, { file, en });
      }
    }
  }
}

/* ---- gate 3: required fields ---- */
for (const { file, en } of entries) {
  const who = `${file} · ${en.title || en.id || '(untitled)'}`;
  if (!en.id) err(`${who}: missing id`);
  if (!en.title) err(`${who}: missing title`);
  if (!en.summary) err(`${who}: missing summary`);
  if (en.id && !/^[a-z0-9-]+$/.test(en.id)) err(`${who}: id "${en.id}" should be lowercase-hyphenated`);
  const words = String(en.summary || '').replace(/\*\*/g, '').split(/\s+/).filter(Boolean).length;
  if (words > 15) warn(`${who}: summary is ${words} words (spec says under 15)`);
}

/* ---- gate 4: no dangling links ---- */
for (const { file, en } of entries)
  for (const id of en.links || [])
    if (!byId.has(id)) err(`${file} · ${en.title}: links to "${id}", which does not exist`);

/* ---- gate 5: tag hygiene and view coverage ---- */
const TONES = ['green', 'amber', 'blue', 'red', 'violet', 'teal', 'gray'];
for (const { file, en } of entries) {
  const tags = en.tags || [];
  if (!tags.some(t => t.startsWith('disc:')))
    warn(`${file} · ${en.title}: no disc: tag — will not appear in any discipline view`);
  if (en.status && !TONES.includes(en.status.tone))
    err(`${file} · ${en.title}: status tone "${en.status.tone}" is not a palette colour`);
  if (en.status && !en.status.label)
    err(`${file} · ${en.title}: status has a tone but no text label (spec: colour plus words, always)`);
  for (const l of en.layers || [])
    if (l.tone && !TONES.includes(l.tone)) err(`${file} · ${en.title}: layer tone "${l.tone}" invalid`);
}

for (const v of manifest.views || []) {
  const n = entries.filter(({ en }) => (en.tags || []).includes(v.match)).length;
  if (n === 0) console.log(`  reserved view "${v.id}" — no entries tagged "${v.match}" yet, card hidden`);
  const groups = new Set();
  const prefix = (v.groupBy || 'disc') + ':';
  entries.forEach(({ en }) => {
    if (!(en.tags || []).includes(v.match)) return;
    const g = (en.tags || []).find(t => t.startsWith(prefix));
    groups.add(g ? g.slice(prefix.length) : '(none)');
  });
  const known = (v.order || []).map(o => typeof o === 'string' ? o.toLowerCase() : o.key);
  for (const g of groups)
    if (g !== '(none)' && !known.includes(g))
      warn(`view "${v.id}": group "${g}" is not in its order array — it will be appended at the end`);
}

/* ---- gate 6: table shape ---- */
for (const { file, en } of entries) {
  if (!en.table) continue;
  const n = (en.table.cols || []).length;
  (en.table.rows || []).forEach((r, i) => {
    if (r.length !== n) err(`${file} · ${en.title}: table row ${i + 1} has ${r.length} cells, header has ${n}`);
  });
}

/* ---- gate 7: calculators ---- */
const SAFE = /^[\s\w.+\-*/()<>=?:,]+$/;
for (const { file, en } of entries) {
  const c = en.calc;
  if (!c) continue;
  const who = `${file} · ${en.title}`;
  const ids = new Set((c.inputs || []).map(i => i.id));
  if (!c.inputs || !c.inputs.length) err(`${who}: calc has no inputs`);
  for (const i of c.inputs || []) {
    if (!i.id || !i.label) err(`${who}: a calc input is missing id or label`);
    if (i.type === 'select' && !(i.options || []).length) err(`${who}: select "${i.id}" has no options`);
  }
  for (const st of c.steps || []) {
    if (!SAFE.test(st.formula)) err(`${who}: step "${st.id}" formula rejected by the evaluator`);
    ids.add(st.id);
  }
  if (c.mode !== 'sum') {
    if (!c.formula) err(`${who}: non-sum calc has no formula`);
    else {
      if (!SAFE.test(c.formula)) err(`${who}: formula rejected by the evaluator`);
      const used = c.formula.match(/[a-z_]\w*/gi) || [];
      for (const u of used)
        if (!ids.has(u) && !['Math'].includes(u)) err(`${who}: formula references "${u}", which is not an input or step`);
    }
  }
  const bands = c.bands || [];
  const capped = bands.filter(b => b.max != null).map(b => b.max);
  for (let i = 1; i < capped.length; i++)
    if (capped[i] <= capped[i - 1]) err(`${who}: bands must be listed in ascending order of max`);
  if (bands.length && bands[bands.length - 1].max != null)
    warn(`${who}: last band has a max — values above it will show no band`);
  if (!c.note) warn(`${who}: calculator has no note — spec requires the citation and unit conversion be recorded`);
  if ((en.tags || []).includes('unverified') && !en.warning)
    err(`${who}: tagged unverified but carries no warning panel`);
}

/* ---- gate 8: service worker version ---- */
const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const m = sw.match(/VERSION\s*=\s*'([^']+)'/);
if (!m) err('sw.js: could not find VERSION');
else console.log(`  service worker VERSION = ${m[1]}`);

/* ---- report ---- */
function report() {
  const files = subjects.length;
  console.log(`\n  ${files} subject files · ${entries.length} entries · ${byId.size} unique ids`);
  const calcs = entries.filter(e => e.en.calc).length;
  const links = entries.reduce((a, e) => a + (e.en.links || []).length, 0);
  console.log(`  ${calcs} calculators · ${links} cross-links\n`);

  if (warns.length) {
    console.log(`  WARNINGS (${warns.length})`);
    warns.forEach(w => console.log(`    · ${w}`));
    console.log('');
  }
  if (errors.length) {
    console.log(`  FAILED (${errors.length})`);
    errors.forEach(e => console.log(`    ✗ ${e}`));
    console.log('');
    process.exit(1);
  }
  console.log('  All gates passed.\n');
  process.exit(0);
}
report();

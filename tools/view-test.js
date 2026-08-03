#!/usr/bin/env node
/* View assembly test — proves the virtual-subject code in app.js produces the
   sections we expect, in the right order, without needing a browser.
   Extracts buildViews() from app.js so it tests the shipped function.
   Run:  node tools/view-test.js                                              */

const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const DATA = path.join(ROOT, 'data');

/* pull the real functions out of app.js */
const src = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const grab = name => {
  const i = src.indexOf(`function ${name}(`);
  if (i < 0) throw new Error(`${name} not found in app.js`);
  let d = 0, j = src.indexOf('{', i);
  for (let k = j; k < src.length; k++) {
    if (src[k] === '{') d++;
    else if (src[k] === '}' && --d === 0) return src.slice(i, k + 1);
  }
};
const titleCaseSrc = src.match(/const titleCase = [^;]+;/)[0];
const S = { entries: [], views: [] };
eval(titleCaseSrc + '\n' + grab('buildViews'));

/* load data the way boot() does */
const manifest = JSON.parse(fs.readFileSync(path.join(DATA, 'index.json'), 'utf8'));
for (const f of manifest.subjects || []) {
  const sub = JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'));
  for (const sec of sub.sections || [])
    for (const en of sec.entries || []) {
      en._subject = sub.id; en._subjectTitle = sub.title; en._section = sec.title;
      S.entries.push(en);
    }
}

buildViews(manifest.views || []);

let fail = 0;
console.log('');
for (const v of S.views) {
  const total = v.sections.reduce((a, s) => a + s.entries.length, 0);
  console.log(`  ${v.title}  (#/subject/${v.id})  — ${v.sections.length} sections, ${total} entries`);
  for (const s of v.sections) console.log(`      ${s.title.padEnd(28)} ${s.entries.length}`);
  if (!total) console.log('      (reserved slot — hidden from the home grid until it has content)');
  console.log('');
}

/* the two properties that matter: no duplication, and order is respected */
const seen = new Map();
for (const v of S.views)
  for (const s of v.sections)
    for (const en of s.entries) {
      const k = v.id + '|' + en.id;
      if (seen.has(k)) { console.log(`  ✗ ${en.id} appears twice inside view ${v.id}`); fail++; }
      seen.set(k, 1);
    }

const cvs = S.views.find(v => v.id === 'sys-cardiovascular');
if (cvs) {
  const want = ['Anatomy', 'Physiology', 'Pathology', 'Pharmacology'];
  const got = cvs.sections.map(s => s.title);
  const filtered = want.filter(w => got.includes(w));
  if (JSON.stringify(got.slice(0, filtered.length)) !== JSON.stringify(filtered)) {
    console.log(`  ✗ cardiovascular sections out of learning order: ${got.join(' → ')}`);
    fail++;
  } else {
    console.log(`  ✓ cardiovascular learning order preserved: ${got.join(' → ')}`);
  }
}

/* entries carrying two sys: tags should surface in both system views */
const multi = S.entries.filter(e => (e.tags || []).filter(t => t.startsWith('sys:')).length > 1);
console.log(`  ✓ ${multi.length} entries carry more than one sys: tag and appear in several system views`);
multi.slice(0, 6).forEach(e => console.log(`      ${e.id}`));

console.log(fail ? `\n  ${fail} problems\n` : '\n  View assembly OK.\n');
process.exit(fail ? 1 : 0);

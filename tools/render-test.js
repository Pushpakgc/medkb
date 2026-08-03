#!/usr/bin/env node
/* Full render + search smoke test. Boots the real index.html and app.js inside
   jsdom, so template errors, broken routes and search misses all surface here
   rather than on your phone in a corridor.

   Needs jsdom:  npm install jsdom      (dev-only; not part of the app)
   Run:          node tools/render-test.js                                    */

const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

let JSDOM;
try { ({ JSDOM } = require('jsdom')); }
catch (e) {
  try { ({ JSDOM } = require('/tmp/node_modules/jsdom')); }
  catch (e2) { console.log('  jsdom not installed — skipping render test\n'); process.exit(0); }
}

const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const consoleErrors = [];

const dom = new JSDOM(html, {
  runScripts: 'outside-only',
  url: 'https://example.test/',
  pretendToBeVisual: true
});
const { window } = dom;

/* fetch() served from the local filesystem */
window.fetch = async url => {
  const p = path.join(ROOT, String(url).replace(/^\.?\//, ''));
  if (!fs.existsSync(p)) throw new Error('404 ' + url);
  const text = fs.readFileSync(p, 'utf8');
  return { ok: true, json: async () => JSON.parse(text), text: async () => text };
};
window.matchMedia = window.matchMedia || (() => ({ matches: false, addListener() {}, removeListener() {} }));
Object.defineProperty(window.navigator, 'onLine', { value: true, configurable: true });
window.console.warn = (...a) => consoleErrors.push('warn: ' + a.join(' '));
window.console.error = (...a) => consoleErrors.push('error: ' + a.join(' '));

window.scrollTo = () => {};

/* app.js declares its state with const, which does not become a window property,
   so expose it for the test without altering the file itself */
window.eval(fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8') +
  '\n;window.__S = S; window.__search = search;');

const S = window.__S;
const search = q => window.__search(q);

const wait = ms => new Promise(r => setTimeout(r, ms));
let fail = 0;
const ok = (cond, msg) => { console.log(`  ${cond ? '✓' : '✗'} ${msg}`); if (!cond) fail++; };

(async () => {
  await wait(300);
  const doc = window.document;
  const view = () => doc.querySelector('#view').innerHTML;

  console.log('\n  RENDER\n');
  ok(S.loaded, 'app booted without throwing');
  ok(S.entries.length > 50, `${S.entries.length} entries loaded`);
  ok(doc.querySelectorAll('.subj').length > 0, `home page shows ${doc.querySelectorAll('.subj').length} subject cards`);
  ok(!view().includes('Could not load'), 'no data-load failure banner');

  const hiddenShown = Array.from(doc.querySelectorAll('.subj h3')).map(e => e.textContent);
  ok(!hiddenShown.some(t => t.startsWith('Pharmacology ·')),
     'hidden storage files stay off the home grid');
  ok(hiddenShown.includes('Pharmacology') && hiddenShown.includes('Cardiovascular'),
     `home grid shows: ${hiddenShown.join(', ')}`);

  /* every entry must render without throwing */
  let rendered = 0, broke = [];
  for (const en of S.entries) {
    try {
      window.location.hash = '#/entry/' + en.id;
      window.dispatchEvent(new window.Event('hashchange'));
      const h = view();
      if (!h.includes('class="detail"')) broke.push(en.id + ' (no detail card)');
      else rendered++;
    } catch (e) { broke.push(en.id + ' — ' + e.message); }
  }
  ok(broke.length === 0, `all ${rendered} entry cards render` + (broke.length ? ` — broken: ${broke.slice(0,5).join(', ')}` : ''));

  /* views route */
  console.log('\n  ROUTING\n');
  for (const id of ['pharmacology', 'sys-cardiovascular', 'sys-autonomic', 'sys-gastrointestinal']) {
    window.location.hash = '#/subject/' + id;
    window.dispatchEvent(new window.Event('hashchange'));
    const rows = (view().match(/class="row"/g) || []).length;
    ok(rows > 0, `#/subject/${id} renders ${rows} rows`);
  }
  window.location.hash = '#/';
  window.dispatchEvent(new window.Event('hashchange'));
  const pageCard = doc.querySelector('a.subj[href="./preop.html"]');
  ok(!!pageCard, 'pre-op renders as a link to its own standalone page, not a routed subject');
  ok(!S.byId['preop-countdown'], 'no pre-op entries are loaded into the knowledge base index');

  window.location.hash = '#/tag/high-yield';
  window.dispatchEvent(new window.Event('hashchange'));
  ok((view().match(/class="row"/g) || []).length > 0, '#/tag/high-yield renders');

  /* search — spec section 8 */
  console.log('\n  SEARCH\n');
  const cases = [
    ['metoprolol', 'beta-blockers', 'agent name inside items[]'],
    ['gerota', null, 'a term with no entry returns nothing (control)'],
    ['dumbbells', 'muscarinic-actions', 'mnemonic via aka'],
    ['epinephrine', 'adrenaline', 'synonym via aka'],
    ['ozempic', 'glp1-agonists', 'brand name via aka'],
    ['cockcroft', 'creatinine-clearance', 'eponym via aka'],
    ['hoffman', 'hofmann-elimination', 'common misspelling captured in aka'],
    ['xanthopsia', 'digoxin', 'distinctive clinical sign, added to aka'],
    ['perioperative', null, 'tag prefix search'],
    ['high-yield', null, 'tag search returns something']
  ];
  for (const [q, expectId, why] of cases) {
    const hits = search(q.toLowerCase());
    const ids = hits.map(h => h.id);
    if (expectId === null) {
      console.log(`      "${q}" → ${hits.length} hits  (${why})`);
    } else {
      ok(ids.includes(expectId), `"${q}" → ${expectId}  (${why})` +
        (ids.includes(expectId) ? '' : `  got: ${ids.slice(0, 3).join(', ') || 'nothing'}`));
    }
  }

  console.log('');
  if (consoleErrors.length) { console.log('  CONSOLE OUTPUT'); consoleErrors.slice(0,10).forEach(e => console.log('    ' + e)); console.log(''); }
  console.log(fail ? `  ${fail} failures\n` : '  Render test passed.\n');
  process.exit(fail ? 1 : 0);
})();

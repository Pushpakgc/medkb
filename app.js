/* Medical Knowledge Base — engine.
   You should not normally need to edit this file. Content lives in data/*.json. */

const S = { subjects: [], views: [], pages: [], entries: [], byId: {}, index: [], hits: [], sel: -1, loaded: false };

const $  = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const tone = t => 't-' + (['green','amber','blue','red','violet','teal','gray'].includes(t) ? t : 'gray');

/* ---------------- LOAD ---------------- */
async function boot() {
  let manifest;
  try {
    manifest = await (await fetch('data/index.json', { cache: 'no-cache' })).json();
  } catch (e) {
    $('#view').innerHTML = '<div class="empty">Could not load <b>data/index.json</b>.<br>' +
      'If you opened this file directly from Finder, browsers block local data files — ' +
      'run a local server or publish to GitHub Pages.</div>';
    return;
  }
  $('#appTitle').textContent = manifest.title || 'Knowledge Base';
  $('#appEyebrow').textContent = manifest.eyebrow || '';
  document.title = manifest.title || 'Knowledge Base';
  if (manifest.footer) $('#footNote').innerHTML = rich(manifest.footer);

  const files = manifest.subjects || [];
  const loaded = await Promise.all(files.map(async f => {
    try { return await (await fetch('data/' + f, { cache: 'no-cache' })).json(); }
    catch (e) { console.warn('skipped', f, e); return null; }
  }));

  S.subjects = loaded.filter(Boolean);
  S.subjects.forEach(sub => {
    (sub.sections || []).forEach(sec => {
      (sec.entries || []).forEach(en => {
        en._subject = sub.id; en._subjectTitle = sub.title;
        en._section = sec.title;
        S.entries.push(en);
        S.byId[en.id] = en;
      });
    });
  });
  S.pages = manifest.pages || [];
  buildViews(manifest.views || []);
  buildIndex();
  S.loaded = true;
  route();
}

/* ---------------- VIRTUAL SUBJECTS (views) ----------------
   Added Aug 2026. Purely additive — nothing above or below was changed.

   Content is stored once, in per-system files marked "hidden": true so they
   stay off the home grid. A view gathers those entries by tag and presents
   them as an ordinary subject, which is what lets the same entry appear under
   both "Pharmacology" and "Cardiovascular" without being written twice.

   Every entry carries two tags: sys:<system> and disc:<discipline>.
   An entry with no sys: tag simply never appears in a system view.

   data/index.json:
     "views": [
       { "id": "cardiovascular", "title": "Cardiovascular", "tone": "red",
         "blurb": "...",
         "match": "sys:cardiovascular",     // tag an entry must carry
         "groupBy": "disc",                  // tag prefix used for sections
         "order": ["Anatomy", "Physiology", "Pathology", "Pharmacology"] }
     ]

   "order" entries are either a plain string (key = its lowercase form) or
   { "key": "cvs", "title": "Cardiovascular" } when the tag is an abbreviation.
   Groups not named in "order" are appended alphabetically, so nothing is ever
   silently dropped from a view.                                             */

function buildViews(defs) {
  S.views = defs.map(def => {
    const order = (def.order || []).map(o =>
      typeof o === 'string' ? { key: o.toLowerCase(), title: o } : o);
    const prefix = (def.groupBy || 'disc') + ':';
    const buckets = {}, titles = {};
    order.forEach(o => { buckets[o.key] = []; titles[o.key] = o.title; });

    S.entries.forEach(en => {
      const tags = en.tags || [];
      if (def.match && !tags.includes(def.match)) return;
      const g = tags.find(t => t.indexOf(prefix) === 0);
      const key = g ? g.slice(prefix.length) : 'other';
      if (!buckets[key]) { buckets[key] = []; titles[key] = titles[key] || titleCase(key); }
      buckets[key].push(en);
    });

    const known = order.map(o => o.key);
    const extra = Object.keys(buckets).filter(k => known.indexOf(k) < 0).sort();
    const sections = known.concat(extra)
      .filter(k => buckets[k] && buckets[k].length)
      .map(k => ({ title: titles[k], entries: buckets[k] }));

    return { id: def.id, title: def.title, blurb: def.blurb || '',
             tone: def.tone || 'blue', image: def.image || '',
             reserved: !!def.reserved, sections, _virtual: true };
  });
}

const titleCase = s => String(s).replace(/[-_]/g, ' ').replace(/^./, c => c.toUpperCase());
const findSubject = id => S.views.find(v => v.id === id) || S.subjects.find(s => s.id === id);

function buildIndex() {
  S.index = [];
  const push = (q, label, sub, id) => { if (q) S.index.push({ q: q.toLowerCase(), label, sub, id }); };
  S.entries.forEach(en => {
    push(en.title, en.title, en._subjectTitle + ' · ' + en._section, en.id);
    (en.aka || []).forEach(a => push(a, a, en.title + ' · ' + en._subjectTitle, en.id));
    (en.items || []).forEach(it => {
      push(it.name, it.name, en.title + ' · ' + en._subjectTitle, en.id);
      String(it.detail || '').split(/,\s*/).forEach(b => {
        b = b.trim(); if (b && !it.noIndex) push(b, b, it.name + ' · ' + en.title, en.id);
      });
    });
    (en.layers || []).forEach(l => push(l.name, l.name, en.title + ' · layer', en.id));
    (en.tags || []).forEach(t => push(t, '#' + t, 'tag · ' + en.title, en.id));
  });
}

/* ---------------- SEARCH ---------------- */
function search(v) {
  const seen = {}, out = [];
  S.index.forEach(e => {
    const p = e.q.indexOf(v);
    if (p < 0) return;
    const k = e.id + '|' + e.label.toLowerCase();
    if (seen[k]) return; seen[k] = 1;
    out.push({ e, rank: p === 0 ? 0 : 1 });
  });
  out.sort((a, b) => a.rank - b.rank || a.e.label.length - b.e.label.length);
  return out.slice(0, 10).map(o => o.e);
}
function hl(text, term) {
  const p = text.toLowerCase().indexOf(term);
  if (p < 0) return esc(text);
  return esc(text.slice(0, p)) + '<mark>' + esc(text.slice(p, p + term.length)) + '</mark>' + esc(text.slice(p + term.length));
}
function drawAC(v) {
  const ac = $('#ac');
  if (!S.hits.length) {
    ac.innerHTML = '<div class="noopt">No match for “' + esc(v) + '”.</div>';
    ac.classList.add('on'); return;
  }
  ac.innerHTML = S.hits.map((e, n) => {
    const en = S.byId[e.id], st = en.status;
    return '<div class="opt' + (n === S.sel ? ' sel' : '') + '" data-n="' + n + '">' +
      '<div><div class="nm">' + hl(e.label, v) + '</div><div class="sub">' + esc(e.sub) + '</div></div>' +
      (st ? '<span class="pill ' + tone(st.tone) + '">' + esc(st.label) + '</span>' : '') + '</div>';
  }).join('');
  ac.classList.add('on');
}

/* ---------------- RENDER ---------------- */
function go(hash) { location.hash = hash; }

function route() {
  if (!S.loaded) return;
  const h = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  const [kind, arg] = h.split('/');
  $('#ac').classList.remove('on');
  window.scrollTo(0, 0);
  if (kind === 'entry' && S.byId[arg]) return renderEntry(S.byId[arg]);
  if (kind === 'subject') return renderSubject(arg);
  if (kind === 'tag') return renderTag(arg);
  renderHome();
}

function renderHome() {
  $('#crumb').innerHTML = '';
  /* a view with no matching entries yet is a reserved slot, not a broken card —
     it stays out of the grid until its first entry is tagged into it */
  /* ...unless it is explicitly marked "reserved": true in index.json, in which
     case it is shown as a non-clickable placeholder card. Used for a subject
     whose artwork and slot are ready before its first entry exists. */
  const shown = S.views.filter(v => v.sections.length || v.reserved)
    .concat(S.subjects.filter(s => !s.hidden));

  /* "pages" in index.json are standalone HTML files that live alongside the app
     and are simply linked from the grid. They have their own CSS, their own
     script and their own data, so nothing here can affect them and nothing in
     them can affect this. Used for the pre-op guide. */
  /* optional banner artwork, set per view as "image" in index.json */
  const banner = s => s.image
    ? '<img class="subj-img" src="' + esc(s.image) + '" alt="" loading="lazy" decoding="async">' : '';

  const pages = (S.pages || []).map(p =>
    '<a class="subj" style="border-top-color:var(--' + (p.tone || 'blue') + ')" href="' + esc(p.href) + '">' +
      banner(p) +
      '<h3>' + esc(p.title) + '</h3>' +
      '<p>' + esc(p.blurb || '') + '</p>' +
      '<div class="meta">' + esc(p.meta || 'Standalone page') + '</div></a>').join('');

  const cards = shown.map(sub => {
    const n = (sub.sections || []).reduce((a, s) => a + (s.entries || []).length, 0);
    const body = banner(sub) +
      '<h3>' + esc(sub.title) + '</h3>' +
      '<p>' + esc(sub.blurb || '') + '</p>';
    /* a reserved slot has nothing to route to yet — render it flat and inert
       rather than as a button that leads to an empty page */
    if (!n) return '<div class="subj reserved" style="border-top-color:var(--' +
      (sub.tone || 'blue') + ')">' + body +
      '<div class="meta">Reserved · no entries yet</div></div>';
    return '<button class="subj" style="border-top-color:var(--' + (sub.tone || 'blue') + ')" ' +
      'onclick="go(\'#/subject/' + sub.id + '\')">' + body +
      '<div class="meta">' + (sub.sections || []).length + ' sections · ' + n + ' entries</div></button>';
  }).join('');
  $('#view').innerHTML = (shown.length || pages)
    ? '<div class="grid">' + cards + pages + '</div>'
    : '<div class="empty">No subjects yet. Add a file to <b>data/</b> and list it in <b>data/index.json</b>.</div>';
}

function renderSubject(id) {
  const sub = findSubject(id);
  if (!sub) return renderHome();
  $('#crumb').innerHTML = '<button onclick="go(\'#/\')">← All subjects</button>';
  $('#view').innerHTML = (sub.sections || []).map((sec, i) => {
    const rows = (sec.entries || []).map(en =>
      '<button class="row" onclick="go(\'#/entry/' + en.id + '\')">' +
        '<span class="rt">' + esc(en.title) + (en.subtitle ? '<small>' + esc(en.subtitle) + '</small>' : '') + '</span>' +
        (en.status ? '<span class="pill ' + tone(en.status.tone) + '">' + esc(en.status.label) + '</span>' : '<span></span>') +
        '<span class="rs">' + rich(en.summary || '') + '</span>' +
      '</button>').join('');
    return '<div class="sec' + (i === 0 ? ' open' : '') + '">' +
      '<button class="sec-head" onclick="this.parentNode.classList.toggle(\'open\')">' +
        '<span class="chev">▶</span><h2>' + esc(sec.title) + '</h2>' +
        '<span class="count">' + (sec.entries || []).length + '</span></button>' +
      '<div class="sec-body">' + rows + '</div></div>';
  }).join('');
}

function renderTag(tag) {
  const list = S.entries.filter(e => (e.tags || []).includes(tag));
  $('#crumb').innerHTML = '<button onclick="go(\'#/\')">← All subjects</button>';
  $('#view').innerHTML = '<div class="sec open"><button class="sec-head">' +
    '<span class="chev">▶</span><h2>#' + esc(tag) + '</h2><span class="count">' + list.length + '</span></button>' +
    '<div class="sec-body">' + list.map(en =>
      '<button class="row" onclick="go(\'#/entry/' + en.id + '\')">' +
      '<span class="rt">' + esc(en.title) + '<small>' + esc(en._subjectTitle) + '</small></span>' +
      (en.status ? '<span class="pill ' + tone(en.status.tone) + '">' + esc(en.status.label) + '</span>' : '<span></span>') +
      '<span class="rs">' + rich(en.summary || '') + '</span></button>').join('') +
    '</div></div>';
}

function renderEntry(en) {
  $('#crumb').innerHTML =
    '<button onclick="go(\'#/\')">All subjects</button> › ' +
    '<button onclick="go(\'#/subject/' + en._subject + '\')">' + esc(en._subjectTitle) + '</button>';

  let h = '<div class="detail">';
  h += '<div class="d-top">' +
    '<div class="d-kicker">' + esc(en._section) + '</div>' +
    (en.status ? '<span class="d-badge ' + tone(en.status.tone) + '">' + esc(en.status.label) + '</span>' : '') +
    '<h2>' + esc(en.title) + '</h2>' +
    (en.subtitle ? '<div class="d-sub">' + rich(en.subtitle) + '</div>' : '') + '</div>';

  if (en.facts && en.facts.length) {
    h += '<div class="facts">' + en.facts.map(f =>
      '<div class="fact"><div class="f-lab">' + esc(f.label) + '</div>' +
      '<div class="f-val">' + rich(f.value) + '</div></div>').join('') + '</div>';
  }
  if (en.body) h += '<div class="d-body">' + rich(en.body) + '</div>';
  if (en.warning) h += '<div class="warn">' + rich(en.warning) + '</div>';

  /* "image" is either one figure or an array of them — an entry may carry a
     verified reference plate and an orientation render side by side. */
  const figs = !en.image ? [] : (Array.isArray(en.image) ? en.image : [en.image]);
  for (const fg of figs) {
    if (!fg || !fg.src) continue;
    h += '<figure class="figure' + (fg.kind ? ' fig-' + esc(fg.kind) : '') + '">' +
      '<img src="' + esc(fg.src) + '" alt="' + esc(fg.caption || en.title) + '" loading="lazy">' +
      (fg.caption ? '<figcaption>' + rich(fg.caption) + '</figcaption>' : '') + '</figure>';
  }

  if (en.layers && en.layers.length) {
    const pal = ['green','blue','amber','red','violet','teal'];
    h += '<div class="layers"><div class="f-lab" style="margin-bottom:8px">' +
      esc(en.layersLabel || 'Layers — tap to explore') + '</div><div class="layer-stack">' +
      en.layers.map((l, i) =>
        '<div class="lay ' + tone(l.tone || pal[i % pal.length]) + (i === 0 ? ' sel' : '') +
        '" data-layer="' + i + '"><span>' + esc(l.name) + '</span></div>').join('') +
      '</div><div class="lay-detail" id="layDetail"></div></div>';
  }

  if (en.flow && en.flow.length) {
    h += '<div class="flow"><div class="f-lab" style="margin-bottom:8px">' +
      esc(en.flowLabel || 'Pathway — tap a step') + '</div>' + flowHTML(en.flow) + '</div>';
  }

  if (en.calc) h += calcHTML(en.calc);

  if (en.table) {
    h += '<div class="tablewrap"><table><thead><tr>' +
      en.table.cols.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' +
      en.table.rows.map(r => '<tr>' + r.map((c, i) =>
        '<td' + (i === 0 ? ' class="k"' : '') + '>' + rich(c) + '</td>').join('') + '</tr>').join('') +
      '</tbody></table></div>';
  }

  if (en.items && en.items.length) {
    h += '<div class="items"><div class="f-lab" style="margin:8px 0 4px">' +
      esc(en.itemsLabel || (en.items.length + ' in this group')) + '</div><ul>' +
      en.items.map(it => '<li><span class="g">' + esc(it.name) + '</span>' +
        '<span class="b">' + esc(it.detail || '') + '</span></li>').join('') + '</ul></div>';
  }

  const links = (en.links || []).filter(id => S.byId[id]);
  if (links.length || (en.tags || []).length) {
    h += '<div class="d-foot">';
    if (links.length) h += '<div class="f-lab">Related</div><div class="chips">' +
      links.map(id => '<button class="chip" onclick="go(\'#/entry/' + id + '\')">' +
        esc(S.byId[id].title) + '</button>').join('') + '</div>';
    if ((en.tags || []).length) h += '<div class="f-lab" style="margin-top:10px">Tags</div><div class="chips">' +
      en.tags.map(t => '<button class="chip" onclick="go(\'#/tag/' + encodeURIComponent(t) + '\')">#' +
        esc(t) + '</button>').join('') + '</div>';
    h += '</div>';
  }
  h += '</div>';
  $('#view').innerHTML = h;

  if (en.layers && en.layers.length) showLayer(en, 0);
  if (en.calc) { bindCalc(en.calc); compute(en.calc); }
}

/* ---------------- CALCULATORS ---------------- */
function calcHTML(c) {
  const field = i => {
    if (i.type === 'select')
      return '<select data-cid="' + esc(i.id) + '">' + i.options.map((o, n) =>
        '<option value="' + esc(o.value) + '"' + (n === 0 ? ' selected' : '') + '>' + esc(o.label) + '</option>').join('') + '</select>';
    if (i.type === 'check')
      return '<label class="chk"><input type="checkbox" data-cid="' + esc(i.id) +
        '" data-val="' + esc(i.value != null ? i.value : 1) + '"><span>' + esc(i.hint || 'Present') + '</span></label>';
    return '<input type="number" inputmode="decimal" step="any" data-cid="' + esc(i.id) + '"' +
      (i.value != null ? ' value="' + esc(i.value) + '"' : '') + ' placeholder="' + esc(i.placeholder || '') + '">';
  };
  return '<div class="calc">' +
    '<div class="f-lab" style="margin-bottom:9px">' + esc(c.label || 'Calculator') + '</div>' +
    '<div class="cgrid">' + c.inputs.map(i =>
      '<div class="cfield"><label>' + esc(i.label) +
      (i.unit ? ' <em>(' + esc(i.unit) + ')</em>' : '') +
      (i.optional ? ' <em>optional</em>' : '') + '</label>' +
      field(i) + '</div>').join('') + '</div>' +
    '<div class="cout" id="cout"><div class="cval" id="cval">—</div><div class="cband" id="cband"></div></div>' +
    '<div class="csteps" id="csteps"></div>' +
    (c.note ? '<div class="cnote">' + rich(c.note) + '</div>' : '') + '</div>';
}

function readCalc(c) {
  const v = {};
  c.inputs.forEach(i => {
    const el = $('[data-cid="' + i.id + '"]');
    if (!el) { v[i.id] = 0; return; }
    if (i.type === 'check') v[i.id] = el.checked ? Number(el.dataset.val) : 0;
    else if (el.value === '') v[i.id] = i.optional ? 0 : NaN;
    else v[i.id] = Number(el.value);
  });
  return v;
}

function evalFormula(expr, vars) {
  if (!/^[\s\w.+\-*/()<>=?:,]+$/.test(expr)) return NaN;
  const keys = Object.keys(vars);
  try { return Function(...keys, '"use strict";return (' + expr + ');')(...keys.map(k => vars[k])); }
  catch (e) { return NaN; }
}

function compute(c) {
  const v = readCalc(c);
  const missing = c.mode !== 'sum' && Object.values(v).some(isNaN);

  // intermediate steps feed later expressions and can be shown to the user
  const shown = [];
  if (!missing) (c.steps || []).forEach(st => {
    v[st.id] = evalFormula(st.formula, v);
    if (st.label && isFinite(v[st.id]))
      shown.push(esc(st.label) + ' <b>' + v[st.id].toFixed(st.decimals != null ? st.decimals : 1) +
        (st.unit ? ' ' + esc(st.unit) : '') + '</b>');
  });

  let out;
  if (c.mode === 'sum') out = c.inputs.reduce((a, i) => a + (isNaN(v[i.id]) ? 0 : v[i.id]), 0);
  else out = evalFormula(c.formula, v);

  const cval = $('#cval'), cband = $('#cband'), cout = $('#cout'), cst = $('#csteps');
  if (cst) cst.innerHTML = missing ? '' : shown.join(' &nbsp;·&nbsp; ');
  if (missing || out == null || isNaN(out) || !isFinite(out)) {
    cval.textContent = '—'; cband.textContent = 'Enter all values';
    cout.className = 'cout'; return;
  }
  const dp = c.decimals != null ? c.decimals : 0;
  cval.textContent = out.toFixed(dp) + (c.unit ? ' ' + c.unit : '');
  const band = (c.bands || []).find(b => out <= (b.max != null ? b.max : Infinity));
  cband.innerHTML = band ? rich(band.label) : '';
  cout.className = 'cout ' + tone(band ? band.tone : 'gray');
}

function bindCalc(c) {
  $$('[data-cid]').forEach(el => {
    el.addEventListener('input', () => compute(c));
    el.addEventListener('change', () => compute(c));
  });
}

function flowHTML(nodes) {
  return nodes.map(n =>
    '<div class="fnode ' + tone(n.tone) + '" style="border-left-color:var(--' + (n.tone || 'blue') + ')">' +
      '<div class="fh">' + (n.step ? '<span>' + esc(n.step) + '</span>' : '') + '<span>' + esc(n.title) + '</span></div>' +
      (n.detail ? '<div class="fd">' + rich(n.detail) + '</div>' : '') +
      (n.children && n.children.length ? '<div class="fkids">' + flowHTML(n.children) + '</div>' : '') +
    '</div>').join('');
}

function showLayer(en, i) {
  const l = en.layers[i];
  $$('.lay').forEach((el, n) => el.classList.toggle('sel', n === i));
  $('#layDetail').innerHTML = '<h4>' + (i + 1) + '. ' + esc(l.name) + '</h4>' + rich(l.detail || '');
}

/* ---------------- EVENTS ---------------- */
const q = $('#q'), ac = $('#ac'), clr = $('#clr');

q.addEventListener('input', () => {
  const v = q.value.trim().toLowerCase();
  clr.style.display = v ? 'block' : 'none';
  if (v.length < 2) { ac.classList.remove('on'); return; }
  S.hits = search(v); S.sel = S.hits.length ? 0 : -1; drawAC(v);
});
q.addEventListener('keydown', e => {
  if (!ac.classList.contains('on')) return;
  const v = q.value.trim().toLowerCase();
  if (e.key === 'ArrowDown') { e.preventDefault(); S.sel = Math.min(S.sel + 1, S.hits.length - 1); drawAC(v); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); S.sel = Math.max(S.sel - 1, 0); drawAC(v); }
  else if (e.key === 'Enter' && S.hits[S.sel]) { e.preventDefault(); go('#/entry/' + S.hits[S.sel].id); }
  else if (e.key === 'Escape') ac.classList.remove('on');
});
clr.addEventListener('click', () => { q.value = ''; ac.classList.remove('on'); clr.style.display = 'none'; q.focus(); });

document.addEventListener('click', e => {
  const opt = e.target.closest('.opt');
  if (opt) { go('#/entry/' + S.hits[+opt.dataset.n].id); return; }
  const lay = e.target.closest('.lay');
  if (lay) {
    const en = S.byId[decodeURIComponent(location.hash.split('/')[2] || '')];
    if (en) showLayer(en, +lay.dataset.layer);
    return;
  }
  const fn = e.target.closest('.fnode');
  if (fn) { fn.classList.toggle('open'); e.stopPropagation(); return; }
  const img = e.target.closest('.figure img');
  if (img) { $('#lbImg').src = img.src; $('#lb').classList.add('on'); return; }
  if (e.target.closest('#lb')) { $('#lb').classList.remove('on'); return; }
  if (document.body.classList.contains('exam')) {
    const blur = e.target.closest('.fact, .d-body, .items, .layers');
    if (blur) { blur.classList.toggle('revealed'); return; }
  }
  if (!e.target.closest('.searchbar')) ac.classList.remove('on');
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { $('#lb').classList.remove('on'); ac.classList.remove('on'); }
  if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); }
});

$('#examBtn').addEventListener('click', () => {
  const on = document.body.classList.toggle('exam');
  $('#examBtn').classList.toggle('on', on);
  localStorage.setItem('medkb-exam', on ? '1' : '');
  $$('.revealed').forEach(el => el.classList.remove('revealed'));
});
$('#revealAll').addEventListener('click', () =>
  $$('.fact, .d-body, .items, .layers').forEach(el => el.classList.add('revealed')));
if (localStorage.getItem('medkb-exam')) { document.body.classList.add('exam'); $('#examBtn').classList.add('on'); }

const off = $('#off');
const net = () => off.classList.toggle('on', !navigator.onLine);
addEventListener('online', net); addEventListener('offline', net); net();
addEventListener('hashchange', route);

if ('serviceWorker' in navigator) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
boot();

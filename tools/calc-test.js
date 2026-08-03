#!/usr/bin/env node
/* Calculator verification — MEDKB-SPEC section 5, step 4.
   Expected values are hand-calculated independently and written down here.
   The test drives the SAME evaluator app.js uses, so it tests the shipped code path.
   Run:  node tools/calc-test.js                                              */

const fs = require('fs');
const path = require('path');
const DATA = path.join(__dirname, '..', 'data');

/* --- evaluator copied verbatim from app.js --- */
function evalFormula(expr, vars) {
  if (!/^[\s\w.+\-*/()<>=?:,]+$/.test(expr)) return NaN;
  const keys = Object.keys(vars);
  try { return Function(...keys, '"use strict";return (' + expr + ');')(...keys.map(k => vars[k])); }
  catch (e) { return NaN; }
}
function run(calc, input) {
  const v = Object.assign({}, input);
  (calc.steps || []).forEach(st => { v[st.id] = evalFormula(st.formula, v); });
  const out = calc.mode === 'sum'
    ? calc.inputs.reduce((a, i) => a + (isNaN(v[i.id]) ? 0 : v[i.id]), 0)
    : evalFormula(calc.formula, v);
  const band = (calc.bands || []).find(b => out <= (b.max != null ? b.max : Infinity));
  return { out, band: band ? band.label.replace(/\*\*/g, '') : null, steps: v };
}

/* --- find a calculator by entry id --- */
const calcs = {};
for (const f of fs.readdirSync(DATA)) {
  if (!f.endsWith('.json') || f === 'index.json') continue;
  const d = JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'));
  for (const sec of d.sections || [])
    for (const en of sec.entries || [])
      if (en.calc) calcs[en.id] = en.calc;
}

/* ------------------------------------------------------------------ *
 * CASES — expected values derived by hand, not by running the code.   *
 * ------------------------------------------------------------------ */
const CASES = [
  {
    calc: 'creatinine-clearance',
    name: 'Typical: 70 y male, 80 kg, 175 cm, Cr 90',
    input: { age: 70, weight: 80, height: 175, scr: 90, sex: 1 },
    /* IBW = 50 + 0.9(175-152.4) = 70.34 kg. 1.2*IBW = 84.4 > 80, so dosing weight = actual = 80.
       CrCl = (140-70)*80 / (0.815*90) = 5600/73.35 = 76.3 mL/min.
       Independent check in mg/dL: Cr 90/88.4 = 1.018; 70*80/(72*1.018) = 76.4. Agrees. */
    expect: 76.3, tol: 0.5, band: 'Mild impairment',
    steps: { ibw: 70.3, dosewt: 80 }
  },
  {
    calc: 'creatinine-clearance',
    name: 'Obese: 55 y male, 120 kg, 170 cm, Cr 80 — adjusted body weight must engage',
    input: { age: 55, weight: 120, height: 170, scr: 80, sex: 1 },
    /* IBW = 50 + 0.9(170-152.4) = 65.84. 1.2*IBW = 79.0 < 120, so adjusted weight applies.
       AdjBW = 65.84 + 0.4(120-65.84) = 65.84 + 21.66 = 87.50 kg.
       CrCl = (140-55)*87.50 / (0.815*80) = 7437.5/65.2 = 114.1 mL/min.
       Using ACTUAL weight instead would give 85*120/65.2 = 156.4 — the spec's worked example. */
    expect: 114.1, tol: 0.6, band: 'Normal',
    steps: { ibw: 65.8, dosewt: 87.5 }
  },
  {
    calc: 'creatinine-clearance',
    name: 'Band boundary: 80 y female, 50 kg, 155 cm, Cr 130 — must land under 30',
    input: { age: 80, weight: 50, height: 155, scr: 130, sex: 0 },
    /* IBW = 45.5 + 0.9(155-152.4) = 47.84. 1.2*IBW = 57.4 > 50, so dosing weight = actual = 50.
       CrCl = (140-80)*50 / (0.815*130) * 0.85 = 3000/105.95 * 0.85 = 28.32*0.85 = 24.1 mL/min. */
    expect: 24.1, tol: 0.4, band: 'Severe impairment — many drugs contraindicated',
    steps: { ibw: 47.8, dosewt: 50 }
  },
  {
    calc: 'creatinine-clearance',
    name: 'Height omitted — must fall back to actual body weight',
    input: { age: 70, weight: 80, height: 0, scr: 90, sex: 1 },
    /* height 0 -> ibw 0 -> dosewt = actual 80. Same as case 1. */
    expect: 76.3, tol: 0.5, band: 'Mild impairment',
    steps: { ibw: 0, dosewt: 80 }
  },
  {
    calc: 'volume-of-distribution',
    name: 'Vd: 500 mg giving 10 mg/L',
    input: { dose: 500, conc: 10 },
    /* 500/10 = 50 L -> total body water band boundary is 50, so 50 <= 50 wins that band. */
    expect: 50, tol: 0.01, band: 'Total body water'
  },
  {
    calc: 'volume-of-distribution',
    name: 'Vd: 500 mg giving 100 mg/L — confined to plasma, dialysable',
    input: { dose: 500, conc: 100 },
    expect: 5, tol: 0.01, band: 'Confined to plasma — dialysable'
  },
  {
    calc: 'volume-of-distribution',
    name: 'Vd: digoxin-like, 0.5 mg at 0.001 mg/L = 500 L',
    input: { dose: 0.5, conc: 0.001 },
    expect: 500, tol: 0.01, band: 'Tissue-sequestered — not removed by dialysis'
  },
  {
    calc: 'agonists-antagonists',
    name: 'Therapeutic index 200/100 = 2 — narrow',
    input: { td50: 200, ed50: 100 },
    expect: 2, tol: 0.01, band: 'Narrow — monitor levels'
  },
  {
    calc: 'agonists-antagonists',
    name: 'Therapeutic index 1000/50 = 20 — wide',
    input: { td50: 1000, ed50: 50 },
    expect: 20, tol: 0.01, band: 'Wide'
  }
];

let pass = 0, fail = 0;
for (const c of CASES) {
  const calc = calcs[c.calc];
  if (!calc) { console.log(`  ✗ ${c.name}\n      no calculator with id "${c.calc}"`); fail++; continue; }
  const r = run(calc, c.input);
  const problems = [];
  if (!isFinite(r.out)) problems.push(`result is ${r.out}`);
  else if (Math.abs(r.out - c.expect) > c.tol)
    problems.push(`expected ${c.expect}, got ${r.out.toFixed(2)}`);
  if (c.band && r.band !== c.band) problems.push(`expected band "${c.band}", got "${r.band}"`);
  for (const [k, want] of Object.entries(c.steps || {}))
    if (Math.abs(r.steps[k] - want) > 0.15) problems.push(`step ${k}: expected ${want}, got ${Number(r.steps[k]).toFixed(2)}`);

  if (problems.length) { console.log(`  ✗ ${c.name}`); problems.forEach(p => console.log(`      ${p}`)); fail++; }
  else { console.log(`  ✓ ${c.name}  →  ${r.out.toFixed(1)}  [${r.band}]`); pass++; }
}

console.log(`\n  ${pass} passed, ${fail} failed\n`);
if (fail) process.exit(1);

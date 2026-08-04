# Progress log — what is done, what is next

Read this first in a new session, alongside `CONTENT.md` (the standard) and
`MEDKB-SPEC.md` (the build spec). It exists so nobody has to re-derive where we got to.

Last updated: August 2026 · **96 entries**

---

## Source material in `Desktop/Pharma/`

**Set A — `pharmaroadmap`** (IMG_7258–7549, ~200 images)
Indian MBBS/NEET-PG pharmacology posters. Reliable on mechanism and classification,
unreliable on current management. Many are MCQ/PYQ drills — **deliberately skipped**,
they test a different exam and add nothing for GSSE or FRACS.

**Set B — `dr.aish_studies`** (IMG_7550–7623, 67 images)
Better quality, "high-yield notes" style, covering cardiology, abdominal anatomy and
upper limb. **Note: the account is a homeopathy studio** (watermark reads AISHA
HOMOEOPATHIC STUDIO). The conventional medical content is sound, but screen every
poster — some in the wider feed are homeopathic and none of that belongs here.

**Books** — Netter's Atlas, Last's Anatomy, Pathoma, Physiology.
**Not to be touched until Pushpak says so.** He wants all screenshots finished first,
then a backup, then the books.

---

## Done

| Area | Entries | Files |
|---|---|---|
| Pharmacology — general, ANS, CVS, resp, GI, CNS, endocrine | 84 | `pharm-*.json` |
| Conditions — cardiovascular | 9 | `cond-cvs.json` |
| Physiology — cardiovascular | 2 | `physio-cvs.json` |
| Clinical — cardiovascular | 2 | `clin-cvs.json` |
| Pre-op guide | — | `preop.html`, standalone, sealed off |

**Condition chapters built:** myocardial infarction, ECG evolution, cardiac biomarkers,
heart failure, hypertension, atrial fibrillation, valvular heart disease,
cardiomyopathies, cardiogenic shock.

---

## Remaining screenshots — 56

**Cardiology (8)** — IMG_7558 congenital heart disease · 7560 cardiac biomarkers
(partly done) · 7561 cardiac drugs · 7562 cardiac emergencies (partly done) ·
7563 high-yield ECG patterns · 7564 mnemonics · 7565 case-based learning ·
7566 rapid review · 7567 femur (lower limb, orphan).

**Abdominal anatomy (14)** — IMG_7575–7588 roughly: nine quadrants, liver, gallbladder,
pancreas, spleen, kidneys, stomach, small intestine, large intestine, adrenals, IVC,
abdominal aorta, peritoneum. **Do these next** — most directly useful to a general
surgical trainee, and they cross-link into the GI pharmacology already built.

**Upper limb (33)** — bones (clavicle, scapula, humerus, radius, ulna, carpals), joints
(shoulder, elbow, wrist, MCP), brachial plexus, nerves (axillary, radial, ulnar, median)
with palsies (carpal tunnel, wrist drop, claw hand, Erb's and Klumpke's), arteries
(subclavian, axillary, brachial, radial, ulnar), cubital fossa, rotator cuff,
anatomical snuff box.

Pushpak will drop future uploads into a **subfolder** so new material is unambiguous.

---

## The chapter format that was approved

Integrated disease chapters, per his master instructions. One entry contains:
definition and risk factors → `flow` for pathophysiology → `table` for classification
or anatomy → `items` listing the drugs used **with why each one** → `calc` where a
score or timing matters → `warning` for the thing that causes harm → `body` for
management sequence and complications → `links` out to the full pharmacology entries.

Myocardial infarction and heart failure are the reference examples. Match them.

---

## Standing rules — do not quietly break these

1. **Pre-op is sealed.** `preop.html` is a separate page with its own CSS and data.
   No links in or out, no `sys:` tags, no pre-op instructions in drug entries.
   `grep '"preop-' data/*.json` must return nothing. See CONTENT.md for why.
2. **Every entry needs one `disc:` tag** and zero or more `sys:` tags. Tag order sets
   the primary home in grouped views.
3. **Distinctive terms go in `aka`** — search does not index `facts` or `body`.
4. **Flag source errors** rather than propagating them. Tag `source-corrected` and
   explain the discrepancy in the `warning`. Fifteen so far.
5. **Australian practice** — AMH, eTG, ANZCA, RACS. Creatinine µmol/L.
6. Run `./tools/push.sh "message"` — it clears git locks, runs gates, commits, pushes.

---

## Outstanding tasks

- [ ] Finish the 56 screenshots
- [ ] **Backup and second remote** — before any book figures go in. Pushpak has accepted
      takedown risk; that only makes sense with a working recovery position.
      Plan: `tools/backup.sh` producing a timestamped zip; `RESTORE.md`; a mirror
      remote on GitLab or Codeberg so `kbpush` sends to both; book figures kept in
      `img/figures/` so one folder can be deleted if ever challenged.
- [ ] Cockcroft–Gault still tagged `unverified` — needs the MDCalc cross-check by hand.
- [ ] Then the books, in order: Pathoma and Physiology (text), then Netter (figures),
      region by region starting with cardiovascular.

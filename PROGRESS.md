# Progress log — what is done, what is next

Read this first in a new session, then run `./tools/brief.sh`. Open `CONTENT.md`
(the standard) and `MEDKB-SPEC.md` (the build spec) only when you need them — see
**Working cheaply** below for why that matters.

Last updated: August 2026 · **165 entries**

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
| Pharmacology — general, ANS, CVS, resp, GI, CNS, endocrine | 90 | `pharm-*.json` |
| Conditions — cardiovascular | 16 | `cond-cvs.json` |
| Conditions — gastrointestinal | 10 | `cond-git.json` + 5 Netter figures |
| Anatomy — abdomen | 13 | `anat-abdo.json` + 13 Netter figures |
| Physiology — cardiovascular | 2 | `physio-cvs.json` |
| Clinical — cardiovascular | 5 | `clin-cvs.json` |
| Anatomy — upper limb (bones, joints, nerves, arteries, regions) | 25 | `anat-upper-limb.json` + 21 Netter figures |
| Conditions — musculoskeletal | 4 | `cond-msk.json` + 2 Netter figures |
| Pre-op guide | — | `preop.html`, standalone, sealed off |

**Condition chapters built:** myocardial infarction, ECG evolution, cardiac biomarkers,
heart failure, hypertension, atrial fibrillation, valvular heart disease,
cardiomyopathies, cardiogenic shock, aortic dissection, cardiac tamponade,
cardiac arrest, electrolyte emergencies, tachyarrhythmias, bradyarrhythmias and
heart block, congenital heart disease.

**ECG entries built (batch 7):** bundle branch and AV block, arrhythmia
recognition, hypertrophy/metabolic/other patterns. These sit in `clin-cvs.json`
alongside the near-empty `cardiac-ecg-basics`, which is now the odd one out and
could absorb or hand off its table.

**Anatomy chapters built:** regions of the abdomen, peritoneum, stomach, liver,
gallbladder and biliary tree, pancreas, spleen, small intestine, large intestine,
kidneys and ureters, adrenal glands, abdominal aorta, inferior vena cava.

**Cardiac drug classes built (batch 6):** antiplatelets, anticoagulants,
thrombolytics, lipid-lowering drugs, antiarrhythmics, inotropes and vasopressors.
These closed a real gap — `pharm-cvs.json` previously had antihypertensives and
antianginals but **no antithrombotic pharmacology at all**, and because `preop.html`
is sealed off, the knowledge base held none anywhere.

**Mnemonics** are now harvested rather than made into entries. The convention:
put the mnemonic in `aka` so search finds it, and write it **in bold** inside a
fact whose label says what it is for. Eleven existing entries carry one.

---

## Screenshots — COMPLETE

**Cardiology (IMG_7558–7566) is closed.** It turned out to be slides 11–19 of a
19-slide carousel, and the yield was smaller than the file count suggested:

- 7559 cardiomyopathies and 7560 biomarkers were **already built** — not "partly
  done" as this file previously recorded.
- 7564 mnemonics, 7565 case vignettes and 7566 rapid review carry **no new facts**;
  they restate the other slides. Per the standing decision on drill material they
  were not made into entries. The **mnemonics were harvested** instead — see below.
- 7558 congenital heart disease, 7562 cardiac emergencies and 7563 ECG patterns
  were built in **batch 7** — ten entries. **Cardiology source material is now
  fully worked through.**
- 7567 femur is a lower-limb orphan, unrelated to cardiology.

**Upper limb — four separate carousels, 35 slides (IMG_7589–7623), not one.**
Mapped with a contact sheet of title strips rather than by reading each slide —
see `tools/prep-shots.py` and the "Working cheaply" note.

| Carousel | Slides | Status |
|---|---|---|
| Nerves (7595–7603) | 9 | **Done — batch 8** |
| Arteries (7604–7609) | 6 | **Done — batch 9** |
| Regions (7621–7623) | 3 | **Done — batch 9** — cubital fossa, rotator cuff, snuff box |
| Bones (7610–7618) | 9 | **Done — batch 10** (7 entries) |
| Joints (7589–7594) | 6 | **Done — batch 11** (5 entries) |

**The screenshot source material is finished.** Both Instagram sets — roughly 470
images across `pharmaroadmap` and `dr.aish_studies` — have been worked through or
deliberately skipped, and every skip is recorded above with its reason.

**The only orphan left is IMG_7567 (femur)** — a single lower-limb slide with no
carousel around it. Not worth a batch on its own; fold it in whenever lower limb
starts.

**`sys-musculoskeletal` is now wired** and visible on the home grid. It still has
no banner image — see the artwork recipe in CONTENT.md.

Pushpak will drop future uploads into a **subfolder** so new material is unambiguous.

---

## Beyond the screenshots — where the gaps are

With the source material finished, the base is lopsided. Coverage by system:

| System | Anatomy | Physiology | Pharmacology | Conditions |
|---|---|---|---|---|
| Cardiovascular | 2 | 2 | 19 | 16 |
| **Gastrointestinal** | 9 | **0** | 13 | **10 — batch 12** |
| Musculoskeletal | 25 | 0 | 0 | 4 |
| **Respiratory** | **0** | **0** | 10 | **0** |

**Batch 12 built the GI condition chapters** — appendicitis, small and large bowel
obstruction, perforated peptic ulcer, mesenteric ischaemia, gallstone disease,
acute pancreatitis, diverticular disease, abdominal hernias, upper GI bleeding.
Written from established practice rather than from a source poster, so **no
`source-corrected` tags** — there was no source to correct.

**Still missing, in order of value:**

1. **GI conditions not yet built** — colorectal cancer, inflammatory bowel disease,
   lower GI bleeding, anorectal conditions (haemorrhoids, fissure, abscess, fistula),
   oesophageal disease. Perhaps 6–8 more chapters.
2. **Physiology — 2 entries in the whole base.** GSSE leans on it heavily.
   Acid–base, fluid and electrolytes, shock, haemostasis, wound healing, nutrition,
   thermoregulation. The `Physiology.pdf` in `Books/` is the source.
3. **Pathology — completely empty**, view reserved. `Pathoma.pdf` is the source.
   Inflammation, neoplasia, healing, haemodynamics.
4. **Respiratory** — has drugs and nothing else.

---

## The chapter format that was approved

Integrated disease chapters, per his master instructions. One entry contains:
definition and risk factors → `flow` for pathophysiology → `table` for classification
or anatomy → `items` listing the drugs used **with why each one** → `calc` where a
score or timing matters → `warning` for the thing that causes harm → `body` for
management sequence and complications → `links` out to the full pharmacology entries.

Myocardial infarction and heart failure are the reference examples. Match them.

---

## Working cheaply — read this before starting a batch

Pushpak asked for the same output at lower cost. Each session was spending most of
its budget before writing a single entry: re-reading the same reference files, and
reading screenshots at four times the resolution needed. Both are now fixed, and the
fix only works if the next session actually follows it.

**1. Orient with `./tools/brief.sh`, not by reading files.** It prints the entry
count, every file with its entry ids, the view structure, the source-correction list
and the standing rules — about sixty lines. It replaces reading `PROGRESS.md` in
full, `CONTENT.md`, `data/index.json` (475 lines, seven near-identical `order`
arrays) and grepping the data files for ids. Open `CONTENT.md` only when you are
about to touch pre-op, tagging or the calculators, and then read only that section.

**2. Prepare screenshots before reading them.**

    python3 tools/prep-shots.py 7558 7567     # then read ./.shots/*.jpg

Images cost roughly in proportion to their area. The raw screenshots are
1170 × 2532 and only the middle ~45% is the poster — the rest is the iOS status bar,
the account header, the like row and the next post bleeding in. The script finds the
poster automatically, crops to it and downscales to 1000px wide: **a 66% cut, and
the result is more legible than the uncropped downscale, not less.** Never read the
originals in `1st batch/`. `.shots/` is gitignored.

**3. Don't verify by re-reading.** `Write` and `Edit` fail loudly if they fail at
all, so re-opening a file you just wrote to check it is pure cost. Let
`./tools/gates.sh` do the checking — that is what it is for.

**4. One carousel per batch, one `Write` per file.** Build the whole data file in a
single write rather than appending entry by entry. Ask the scope question up front,
then work straight through.

**5. Query the data with `node`/`python3`, not by reading JSON.** A one-line script
that prints ids, or greps for a tag, costs a fraction of reading a 60 KB file — and
it is what `brief.sh` already does for the common cases.

Applied to the next batch, this should cut the cost of a session by roughly half
without changing what comes out of it.

---

## Standing rules — do not quietly break these

1. **Pre-op is sealed.** `preop.html` is a separate page with its own CSS and data.
   No links in or out, no `sys:` tags, no pre-op instructions in drug entries.
   `grep '"preop-' data/*.json` must return nothing. See CONTENT.md for why.
2. **Every entry needs one `disc:` tag** and zero or more `sys:` tags. Tag order sets
   the primary home in grouped views.
3. **Distinctive terms go in `aka`** — search does not index `facts` or `body`.
4. **Flag source errors** rather than propagating them. Tag `source-corrected` and
   explain the discrepancy in the `warning`. Nineteen so far — run
   `./tools/brief.sh` for the live count rather than trusting this number.
5. **Australian practice** — AMH, eTG, ANZCA, RACS. Creatinine µmol/L.
6. Run `./tools/push.sh "message"` — it clears git locks, runs gates, commits, pushes.

---

## Outstanding tasks

- [ ] Finish the 41 screenshots — cardiology (8) then upper limb (33)
- [x] **Backup** — done. `tools/backup.sh` writes a git bundle (full history),
      a zip and a plain copy of `data/` to `Desktop/Pharma/backups/`, keeping the
      ten most recent. `RESTORE.md` has the recovery paths. **The bundle was
      test-restored: 14 commits, 116 entries, 10 images came back intact.**
- [ ] **Second remote — still outstanding, and only Pushpak can do it.** Create an
      empty repo on Codeberg or GitLab, then `git remote add mirror <url>`.
      `tools/push.sh` already pushes to every configured remote and nags while
      there is only one.
- [ ] Cockcroft–Gault still tagged `unverified` — needs the MDCalc cross-check by hand.
- [ ] **Six more subject banners** — conditions, clinical skills, respiratory,
      autonomic nervous system, pathology, pre-op. Pushpak is finding the images;
      drop them in and follow the recipe in CONTENT.md ("Subject card artwork").
      Note the provenance caveat there — these are unverified stock images on a
      public site, deliberately confined to `img/` so they can be removed wholesale.
- [ ] Then the books, in order: Pathoma and Physiology (text), then Netter (figures),
      region by region starting with cardiovascular.

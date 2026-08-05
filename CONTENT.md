# Working notes for this repo

Companion to `MEDKB-SPEC.md`. The spec is the durable standard; this file records
decisions specific to *this* app that a future session needs to know.

## The two-axis structure

You wanted both a single Pharmacology subject and per-system study paths that run
Anatomy → Physiology → Pathology → Pharmacology. The engine ships with one axis,
so `app.js` gained a **virtual subjects** block (about 40 lines, additive, clearly
commented). Nothing else in the engine was touched.

**Content is stored once.** Storage files are per system and carry `"hidden": true`,
which keeps them off the home grid:

    data/pharm-general.json     Pharmacology · General principles
    data/pharm-ans.json         Pharmacology · Autonomic
    data/pharm-cvs.json         Pharmacology · Cardiovascular

**Views are assembled at boot** from `views` in `data/index.json`. A view gathers
entries by tag and groups them into sections by a second tag:

```json
{ "id": "sys-cardiovascular", "title": "Cardiovascular", "tone": "red",
  "match": "sys:cardiovascular", "groupBy": "disc",
  "order": ["Anatomy", "Physiology", "Pathology", "Pharmacology"] }
```

`order` items are a plain string (key = its lowercase form) or `{ "key": "cvs",
"title": "Cardiovascular" }` when the tag is an abbreviation. Groups not named in
`order` are appended alphabetically, so content is never silently dropped.

### Pre-op is a separate page — not part of the knowledge base at all

`preop.html` is **Pushpak's original standalone HTML guide, dropped in verbatim.**
It has its own CSS, its own JavaScript and its own data baked into the file. The
engine does not read it, render it, index it or know anything about its contents.

This is deliberate and it is the strongest possible separation: there is no shared
code path, so neither side can break or restyle the other. It also means the layout
Pushpak likes — the horizontal day-column countdown, the badge legend row, the drug
rows with status pills — is preserved exactly, rather than approximated by the
engine's card system.

**How it is wired in.** `data/index.json` gained a `pages` array, and `renderHome`
renders each entry as an ordinary-looking card that is really just a link:

```json
"pages": [
  { "id": "preop", "title": "Pre-op medications", "tone": "amber",
    "href": "./preop.html", "meta": "Standalone guide · own page" }
]
```

`sw.js` caches `./preop.html` so it works offline like everything else.

**The one modification to the original file** is a small "← Knowledge base" link
above the header, with a comment marking it. Delete those lines to restore the file
byte-for-byte.

**The rules:**

| | |
|---|---|
| Editing pre-op | Edit `preop.html` directly. Nothing in `data/` affects it. |
| Editing the knowledge base | Edit `data/*.json`. Nothing there affects `preop.html`. |
| Search | Pre-op content is **not** in the global index. Searching `warfarin` returns pharmacology only. That is intended. |
| Prose | Pharmacology entries carry **no pre-op instructions**. |

Earlier attempts ported pre-op into the schema — first as ten grouped entries, then
as 51 per-drug cards tagged into the system views. Both were reverted. The schema
could hold the content but not the layout, and tagging it into the system views
meant pre-op advice surfaced next to the pharmacology, which is exactly what was
not wanted. If a future session is tempted to "bring pre-op into the knowledge base
properly" — that has been tried twice. Don't.

**Where the line falls inside a drug entry.** Keep facts that are true of the drug
regardless of surgery; remove the instruction about what to do before an operation.

- Keep: abrupt beta-blocker withdrawal causes rebound infarction · clonidine
  withdrawal causes rebound hypertension · SGLT2 inhibitors cause euglycaemic DKA ·
  tamsulosin causes floppy iris · particulate antacid aspiration causes pneumonitis ·
  steroids suppress the HPA axis · SSRIs impair platelet aggregation
- Remove: "continue it through the fasting period" · "withhold for 3 days before
  surgery" · "basal insulin continues through fasting" · "ask about steroid use
  preoperatively" · "held on the morning of surgery"

An earlier version split pre-op into 51 per-drug cards tagged into the system views.
That was reverted — searching `aspirin` should return the cardiovascular antiplatelet
entry, and the pre-op subject should be somewhere you go deliberately, not something
that surfaces alongside it. `grep -c perioperativ data/pharm-*.json` should return 0
for every file.

## Subject card artwork

A view in `data/index.json` may carry an `image`, rendered as a banner across the
top of its card on the home grid:

```json
{ "id": "sys-cardiovascular", "image": "./img/subj-cardiovascular.webp" }
```

Files live in `img/`, named `subj-<slug>.webp`, **640 × 280, WebP, quality 82** —
around 20–50 KB each. That is 2× the rendered size (the CSS box is 104 px tall with
`object-fit:cover`), so they stay sharp on a retina phone without bloating the
offline cache. Every one must also be added to `ASSETS` in `sw.js` or it will not
be available offline.

Six exist: pharmacology, anatomy, physiology, microbiology, cardiovascular,
gastrointestinal. **Still needed:** conditions, clinical skills, respiratory,
autonomic nervous system, pathology, pre-op.

### Reserved cards

`"reserved": true` on a view makes it appear on the home grid **before it has any
entries**, as a flat, non-clickable placeholder reading "Reserved · no entries yet".
Without it, an empty view stays hidden — the original and still-default behaviour,
since a card that routes to an empty page is a bug, not a feature. Microbiology uses
it so the slot and its artwork are visible ahead of the content. **Remove the flag
once the subject has entries**; the card then becomes an ordinary button by itself.

## Entry figures

An entry may carry one `image`, rendered as a captioned figure with a click-to-zoom
lightbox. The engine and CSS for this already existed and were unused until the
abdominal anatomy batch:

```json
"image": { "src": "./img/figures/fig-liver-anatomy.webp",
           "caption": "What the plate shows. **Netter, *Atlas of Human Anatomy* — “Surfaces and Bed of Liver”.**" }
```

Files go in **`img/figures/`**, named `fig-<entry-id>.webp`, **1000 px wide, WebP
quality 80** — 70–160 KB each. Regenerate them from the PDFs with `pdftoppm -r 150`
and the mapping recorded in this file's history.

**Figures are deliberately *not* in the service worker's `ASSETS` list.** Thirteen
plates is 1.5 MB, and putting that in the install shell would make first load slow
for content most people never open. The `fetch` handler already caches same-origin
responses at runtime, so a figure is cached the first time it is viewed and is
available offline from then on. Banner images are small enough to precache; plates
are not.

**An entry may carry more than one figure.** `image` accepts either a single object
or an array, so an entry can hold a verified reference plate *and* an exploded
orientation render. Give the second one `"kind": "render"` — it lands as a CSS hook
(`.fig-render`) for styling them differently later. Reference plate first.

**AI-generated renders are labelled by the prompt, not by the model's judgement.**
`tools/figure-prompts.md` holds one tailored prompt per anatomy entry, each stating
the exact label list to use and forbidding invented labels or numbering. That clause
exists because three of the five example renders carried label errors — invented
numbers, misspellings, and one category error ("cardiac skeletal muscle fibers").
**Proofread every render against its label list before wiring it in**, and discard
any that contradicts an entry's `source-corrected` warning. A picture that
contradicts the entry's own correction is worse than no picture.

**Caption the plate, credit the plate.** Every figure names its source in bold at
the end of the caption. Plate *numbers* are not cited — the text layer of the PDF
returns unreliable ones (two entries came back with the same number, one out of
range), so the running-head title is used instead, which is verifiable.

### Provenance — read this before adding more

The rule elsewhere in this file is that **only images you own belong in `img/`**.
Two categories now break it, both knowingly, and the reasons differ.

**Subject banners** (`img/subj-*.webp`) are stock-style images whose licensing has
not been verified. Decorative, replaceable in minutes.

**Entry figures** (`img/figures/fig-*.webp`) are pages from **Netter's *Atlas of
Human Anatomy*, extracted from a PDF in `Books/` that carries a `mebooksfree.com`
watermark** — that is, a pirated copy. Pushpak was told this explicitly and chose to
publish anyway, having already accepted takedown risk in `PROGRESS.md`. Two things
follow that a future session must not quietly undo:

1. **The watermark is not cropped out.** Removing it would conceal provenance, which
   is worse than the infringement it disguises. If the figures are published at all,
   they are published as they are.
2. **Every figure is credited** to Netter by name in its caption. Uncredited use
   would add passing-off to the copyright problem for no benefit.

The containment is real and is the reason the risk is bounded: **deleting
`img/figures/` and the `image` keys removes every plate without touching a single
entry**, and `tools/backup.sh` now proves the work itself survives independently of
any hosting. If a complaint ever arrives, that is a ten-second remedy.

If any of this is revisited, **Gray's Anatomy (1918) is public domain** and carries
none of these problems — dated labelling, but free to publish, free to mirror, and
free to leave in place.

## Tagging rules — the thing to get right

Every entry carries exactly one `disc:` tag and zero or more `sys:` tags.

| Tag | Meaning |
|---|---|
| `disc:pharmacology` | Discipline. Drives which discipline view it lands in, and which section of a system view. |
| `sys:cardiovascular` | System. Drives which system views it appears in. **Omit it** for content belonging to no system. |

Multiple `sys:` tags are correct and expected. Adrenaline is tagged
`sys:autonomic` *and* `sys:cardiovascular`, so it appears under both — from one
stored copy. Eleven entries currently do this.

**Tag order matters when an entry has several `sys:` tags.** A system view shows
the entry if *any* `sys:` tag matches, but the grouped Pharmacology view files it
under the **first** `sys:` tag in the array. So put the entry's primary home first.
`histamine` is tagged `sys:respiratory` then `sys:inflammation`: it appears in both
system views, but sits under Respiratory in the Pharmacology list. Reorder the tags
to move it.

Adding anatomy or physiology later needs no structural work at all: create
`anat-cvs.json`, tag entries `disc:anatomy` + `sys:cardiovascular`, and the
Cardiovascular view picks them up and files them above the pharmacology.

**Reserved slots.** A view whose `match` tag has no entries yet is hidden from the
home grid rather than rendering an empty card, so slots can be wired ahead of the
content. `microbiology` is currently reserved and appears the moment the first
entry is tagged `disc:microbiology`. Every system view already lists Microbiology
in its `order`, between Pathology and Pharmacology — bug before drug.

### Microbiology, when it arrives

Organisms and drugs are tagged differently, and this is the distinction to hold on to:

| Content | disc: | sys: | Lands in |
|---|---|---|---|
| *Staph aureus*, *C. difficile*, *H. pylori* | `disc:microbiology` | the system it infects | Microbiology **and** that system view |
| Flucloxacillin, metronidazole, gentamicin | `disc:pharmacology` | `sys:micro` | Pharmacology → Antimicrobials |
| A drug with a system-specific role, e.g. rifaximin | `disc:pharmacology` | `sys:micro`, `sys:gastrointestinal` | Antimicrobials **and** the GI view |

So *H. pylori* the organism is microbiology; the eradication regimen is
pharmacology. They cross-link rather than duplicate.

## Search is the product

The engine indexes **titles, `aka`, `items[].name`, comma-separated brands inside
`items[].detail`, layer names and tags**. It does *not* index `facts` values or
`body` prose.

So: if a distinctive term lives only inside a fact — `xanthopsia`, `floppy iris`,
`euglycaemic ketoacidosis` — it is unfindable. **Put it in `aka`.** This was caught
by `tools/render-test.js` and is now a standing rule.

**Mnemonics follow the same rule, plus one.** Put the mnemonic string in `aka` so
search finds it, and write it **in bold** inside a fact whose `label` states what it
is for — `"Mnemonic — stroke risk scoring"`, not `"Mnemonic"`. The label survives
exam mode while the expansion is blurred, which turns every mnemonic into a prompt.
Mnemonics do not get their own entries; a poster that is nothing but mnemonics is
harvested into the entries that already exist. Set `"noIndex": true` on an
item whose `detail` is prose rather than a brand list, or the index fills with
sentence fragments.

## Exam mode

Exam mode blurs `facts` **values**, `body`, `items` and layer detail, leaving labels
visible. So write facts as question → answer:

- Good: `"label": "Why hypokalaemia precipitates digoxin toxicity"` → the mechanism
- Bad: `"label": "Note"` → "Also remember…"

## Quality gates

    ./tools/gates.sh

Runs, in order: `node --check`; schema, duplicate-id, dangling-link, tag, table and
calculator-shape checks; hand-worked calculator cases; view assembly; and a full
jsdom render plus search test. All five must pass before a commit.

`tools/render-test.js` needs `npm install jsdom` — dev-only, not shipped. It skips
itself cleanly if jsdom is absent.

**Bump `VERSION` in `sw.js` on every release** or phones keep serving the old copy.
Currently `medkb-v2`.

## Calculator status

| Calculator | Derived from | Hand-tested | MDCalc cross-check |
|---|---|---|---|
| Volume of distribution | Definition | 3 cases | n/a — trivial |
| Therapeutic index | Definition | 2 cases | n/a — trivial |
| Cockcroft–Gault | Cockcroft & Gault, *Nephron* 1976;16:31–41 | 4 cases | **outstanding** |

Cockcroft–Gault carries a visible `warning` until step 5 of the spec's verification
protocol is done by hand on the phone. Remove the warning and the `unverified` tag
together — `tools/check.js` fails if one is present without the other.

Unit conversion is recorded in `calc.note`: the paper uses mg/dL, Australia uses
µmol/L, 1 mg/dL = 88.4 µmol/L, so the denominator constant is 72 ÷ 88.4 = **0.815**.

Dosing weight follows the spec: actual if below ideal, adjusted (ideal + 40% of the
excess) if more than 20% above. The 120 kg / 170 cm test case reproduces the spec's
worked example exactly — 156 mL/min on actual weight versus 114 on adjusted.

## Source material

Batch 1 came from Instagram infographics by `pharmaroadmap`, an Indian
MBBS/NEET-PG revision account. **No source images are stored** — facts are not
copyrightable, illustrations are, and per spec section 7 only images you own belong
in `img/`.

The source is written for Indian and US practice, at Indian postgraduate entrance
level. It is reliable on mechanism and classification and unreliable on current
management. **Nineteen substantive errors** have been found so far; each correction
carries the `source-corrected` tag and states the discrepancy in its `warning`
panel, so nothing is silently overridden. Search `source-corrected` to review them,
or run `./tools/brief.sh` for the live count — the table below is maintained by hand
and has drifted before.

Batch 5 (`dr.aish_studies`, abdominal anatomy) was a better source than batch 1–2:
sound on structure and relations, but with five hard anatomical errors, all of the
kind that matter in an operation rather than in a viva.

| Batch | Entry | Problem with the source |
|---|---|---|
| 1 | `ph-partition` | pH partition rule stated inverted, contradicting its own diagram |
| 1 | `hofmann-elimination` | spelled "Hoffmann" |
| 1 | `mushroom-poisoning` | thioctic acid for *Amanita phalloides* — obsolete |
| 1 | `dopamine` | low-dose "renal" dopamine — disproven, ANZICS 2000 |
| 1 | `methyldopa` | spurious first step in the metabolic pathway |
| 1 | `hypertensive-emergency` | labetalol "preferred" in phaeochromocytoma |
| 2 | `asthma-management` | SABA-only relief, LABA without ICS — pre-2019 practice |
| 2 | `peptic-ulcer-drugs` | ranitidine listed; withdrawn worldwide 2020 (NDMA) |
| 2 | `laxatives` | liquid paraffin for the elderly; oral sodium phosphate prep |
| 2 | `antitussives` | pholcodine listed; TGA-cancelled 2023, NMBA anaphylaxis risk |
| 2 | `vomiting-physiology` | retching defined as respiratory muscles only |
| 5 | `gallbladder-anatomy` | Calot's triangle borders inverted — cystic duct is **lateral**, common hepatic duct **medial**; also conflates Calot's triangle with the hepatocystic triangle |
| 5 | `pancreas-anatomy` | tail called retroperitoneal — it is **intraperitoneal**, in the splenorenal ligament |
| 5 | `kidney-anatomy` | hilar order given as artery–vein–pelvis; correct front to back is **vein, artery, pelvis** |
| 5 | `large-intestine-anatomy` | three taeniae named "taenia coli, omentalis, libera" — correct is **mesocolica, omentalis, libera** |
| 5 | `abdominal-aorta` | median sacral artery listed as paired (it is **unpaired**); middle suprarenal filed under parietal rather than as the third **paired visceral** branch |
| 5 | `stomach-anatomy` | lesser curvature given as commonest peptic ulcer site — true of gastric ulcers only; **duodenal ulcers are commoner overall** |

The MCQ/PYQ posters are deliberately skipped — they drill Indian entrance-exam
recall and add nothing for GSSE or FRACS.

## Conventions

- Entry `id`s are lowercase-hyphenated and **permanent** once created — things link to them.
- Append, never rewrite. New content goes in new entries or new facts.
- `summary` under 15 words; `tools/check.js` warns above it.
- Australian units throughout: creatinine µmol/L, glucose mmol/L, temperature °C.
- Terse and clinical. Sentence case. No exclamation marks.

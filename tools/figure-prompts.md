# Exploded-anatomy render prompts

One prompt per anatomy entry, adapted to what that structure actually needs.
Generate, **proofread against the label list**, then drop the file into
`Desktop/Pharma/renders/` named `<entry-id>.png` and the next session will crop,
convert and wire it in.

---

## Why the label list matters

The five example renders were checked before this file was written. Three carried
errors, all of them in the **text**, not the forms:

| Render | Error |
|---|---|
| Kidney | Labels numbered **27** and **28** in a 22-item list; "**Mejor** Pelvis"; heading "ORGAN STRUCTURE**i**" |
| Heart | "**Cardian** Connective Tissue"; "**Cardiac Skeletal Muscle Fibers**" — the heart has cardiac muscle; the *cardiac skeleton* is a separate fibrous structure |
| Nose | Vomeronasal organ captioned as detecting pheromones — in humans it is **vestigial and non-functional** |

These models render form well and text badly. So each prompt below **states the
exact labels to use**, in anatomical order. Check the render against that list
before it goes in — anything present that isn't on the list, or spelled
differently, is an error. That turns proofreading into a comparison rather than a
recall test.

Standing rule 4 of this project is that source errors get flagged, not propagated.
Nineteen entries carry a `source-corrected` tag. Introducing new errors through
artwork would quietly undo that.

---

## The base prompt

Every prompt below is this, with the bracketed parts replaced:

> Create an ultra-detailed 3D exploded anatomy illustration of **[STRUCTURE]** in a
> horizontal exploded **[VIEW]**. Show every element separated side-by-side from
> left to right in precise anatomical order, revealing the complete internal
> structure. Include **[ELEMENT LIST]**. Each layer should float with equal spacing
> and realistic depth. Add thin professional medical labels with pointer lines,
> using **exactly and only** these labels, spelled exactly as given, in this order:
> **[LABEL LIST]**. Do not invent additional labels or numbering. Photorealistic
> textures, scientific accuracy, premium CGI render, dark black background,
> cinematic medical lighting, ultra-sharp focus, anatomy atlas quality, 1:1
> composition.

The "exactly and only … do not invent additional labels or numbering" clause is the
one addition to your original. It is what suppresses the invented `27`/`28` problem.

---

# The thirteen prompts

## 1 · abdominal-regions

Not a layered structure — an exploded view is the wrong idiom. Ask for planes instead.

> Create an ultra-detailed 3D medical illustration of the **human abdomen divided into its nine anatomical regions**, anterior view, with a semi-transparent body wall revealing the underlying organs. Show **four translucent dividing planes** cutting through the abdomen: two vertical midclavicular planes and two horizontal planes. Each of the nine regions should be tinted a distinct translucent colour. Add thin professional medical labels with pointer lines, using exactly and only these labels, spelled exactly as given: Right Hypochondrium, Epigastrium, Left Hypochondrium, Right Lumbar, Umbilical, Left Lumbar, Right Iliac, Hypogastrium, Left Iliac, Right Midclavicular Line, Left Midclavicular Line, Subcostal Plane, Transtubercular Plane, Transpyloric Plane. Do not invent additional labels or numbering. Photorealistic textures, scientific accuracy, premium CGI render, dark black background, cinematic medical lighting, ultra-sharp focus, anatomy atlas quality, 1:1 composition.

## 2 · peritoneum

> Create an ultra-detailed 3D exploded anatomy illustration of the **anterior abdominal wall and peritoneum** in a horizontal exploded sagittal cross-sectional view. Show every layer separated side-by-side from left to right, superficial to deep, then the peritoneal cavity and its reflections. Each layer should float with equal spacing and realistic depth. Add thin professional medical labels with pointer lines, using exactly and only these labels, spelled exactly as given, in this order: Skin, Camper's Fascia, Scarpa's Fascia, External Oblique, Internal Oblique, Transversus Abdominis, Transversalis Fascia, Extraperitoneal Fat, Parietal Peritoneum, Peritoneal Cavity, Visceral Peritoneum, Greater Omentum, Lesser Omentum, Omental Bursa, Epiploic Foramen, Mesentery, Retroperitoneum. Do not invent additional labels or numbering. Photorealistic textures, scientific accuracy, premium CGI render, dark black background, cinematic medical lighting, ultra-sharp focus, anatomy atlas quality, 1:1 composition.

## 3 · stomach-anatomy

The stomach genuinely is layered, and uniquely has three muscle coats — worth showing.

> Create an ultra-detailed 3D exploded anatomy illustration of the **wall of the human stomach** in a horizontal exploded cross-sectional view, outer to inner, alongside the arterial arcade along both curvatures. Each layer should float with equal spacing and realistic depth. Add thin professional medical labels with pointer lines, using exactly and only these labels, spelled exactly as given, in this order: Serosa, Subserosa, Longitudinal Muscle, Circular Muscle, Oblique Muscle, Myenteric Plexus, Submucosa, Submucosal Plexus, Muscularis Mucosae, Lamina Propria, Gastric Mucosa, Rugae, Gastric Pits, Left Gastric Artery, Right Gastric Artery, Left Gastroepiploic Artery, Right Gastroepiploic Artery, Short Gastric Arteries. Do not invent additional labels or numbering. Photorealistic textures, scientific accuracy, premium CGI render, dark black background, cinematic medical lighting, ultra-sharp focus, anatomy atlas quality, 1:1 composition.

## 4 · liver-anatomy

Segments and outflow, not skin-to-deep layers.

> Create an ultra-detailed 3D exploded anatomy illustration of the **human liver**, separating the capsule, the parenchyma, and the two independent vascular trees side-by-side from left to right. Show the functional segments as separable blocks, and the inflow and outflow systems as distinct floating structures. Add thin professional medical labels with pointer lines, using exactly and only these labels, spelled exactly as given, in this order: Glisson's Capsule, Hepatic Parenchyma, Couinaud Segments, Caudate Lobe, Portal Vein, Hepatic Artery Proper, Bile Duct, Portal Triad, Right Hepatic Vein, Middle Hepatic Vein, Left Hepatic Vein, Inferior Vena Cava, Falciform Ligament, Ligamentum Teres, Ligamentum Venosum, Bare Area, Gallbladder Fossa. Do not invent additional labels or numbering. Photorealistic textures, scientific accuracy, premium CGI render, dark black background, cinematic medical lighting, ultra-sharp focus, anatomy atlas quality, 1:1 composition.

## 5 · gallbladder-anatomy

> Create an ultra-detailed 3D exploded anatomy illustration of the **human gallbladder and extrahepatic biliary tree**, separating the gallbladder wall layers and the duct system side-by-side from left to right. Show the triangle formed by the cystic duct, the common hepatic duct and the inferior surface of the liver as a distinct highlighted region. Add thin professional medical labels with pointer lines, using exactly and only these labels, spelled exactly as given, in this order: Serosa, Muscularis, Lamina Propria, Mucosa, Rokitansky-Aschoff Sinuses, Fundus, Body, Neck, Hartmann's Pouch, Cystic Duct, Spiral Valve of Heister, Right Hepatic Duct, Left Hepatic Duct, Common Hepatic Duct, Common Bile Duct, Cystic Artery, Right Hepatic Artery, Hepatocystic Triangle, Main Pancreatic Duct, Ampulla of Vater, Sphincter of Oddi, Major Duodenal Papilla. Do not invent additional labels or numbering. Photorealistic textures, scientific accuracy, premium CGI render, dark black background, cinematic medical lighting, ultra-sharp focus, anatomy atlas quality, 1:1 composition.

**Check carefully:** the cystic duct must be the **lateral / right** border and the common hepatic duct the **medial / left** border. The source poster had these inverted and the entry corrects it — do not let the render reinstate the error.

## 6 · pancreas-anatomy

Relations matter more than layers here.

> Create an ultra-detailed 3D exploded anatomy illustration of the **human pancreas and its posterior relations**, separating the gland into its regions and lifting away the vessels that lie behind it, side-by-side from left to right. Show the neck of the pancreas lying directly on the superior mesenteric vessels. Add thin professional medical labels with pointer lines, using exactly and only these labels, spelled exactly as given, in this order: Head, Uncinate Process, Neck, Body, Tail, Duodenal C-Loop, Main Pancreatic Duct, Accessory Pancreatic Duct, Minor Duodenal Papilla, Major Duodenal Papilla, Common Bile Duct, Superior Mesenteric Artery, Superior Mesenteric Vein, Splenic Artery, Splenic Vein, Portal Vein, Splenorenal Ligament, Islets of Langerhans, Acini. Do not invent additional labels or numbering. Photorealistic textures, scientific accuracy, premium CGI render, dark black background, cinematic medical lighting, ultra-sharp focus, anatomy atlas quality, 1:1 composition.

**Check carefully:** the **tail** must sit inside the splenorenal ligament — it is the one intraperitoneal part. The source poster called it retroperitoneal and the entry corrects it.

## 7 · spleen-anatomy

> Create an ultra-detailed 3D exploded anatomy illustration of the **human spleen** in a horizontal exploded cross-sectional view, separating the capsule, the internal pulp architecture and the hilar vessels side-by-side from left to right. Add thin professional medical labels with pointer lines, using exactly and only these labels, spelled exactly as given, in this order: Fibrous Capsule, Trabeculae, Red Pulp, Cords of Billroth, Splenic Sinusoids, White Pulp, Periarteriolar Lymphoid Sheath, Lymphoid Follicle, Marginal Zone, Splenic Artery, Splenic Vein, Hilum, Gastrosplenic Ligament, Splenorenal Ligament, Diaphragmatic Surface, Visceral Surface. Do not invent additional labels or numbering. Photorealistic textures, scientific accuracy, premium CGI render, dark black background, cinematic medical lighting, ultra-sharp focus, anatomy atlas quality, 1:1 composition.

## 8 · small-intestine-anatomy

The best fit of all thirteen — genuinely layered, down to the brush border.

> Create an ultra-detailed 3D exploded anatomy illustration of the **wall of the human small intestine** in a horizontal exploded cross-sectional view, outer to inner, ending with a magnified single villus. Each layer should float with equal spacing and realistic depth. Add thin professional medical labels with pointer lines, using exactly and only these labels, spelled exactly as given, in this order: Serosa, Longitudinal Muscle, Circular Muscle, Myenteric Plexus, Submucosa, Submucosal Plexus, Muscularis Mucosae, Plicae Circulares, Villi, Microvilli, Crypts of Lieberkuhn, Brunner's Glands, Peyer's Patches, Lacteal, Mesentery, Arterial Arcades, Vasa Recta. Do not invent additional labels or numbering. Photorealistic textures, scientific accuracy, premium CGI render, dark black background, cinematic medical lighting, ultra-sharp focus, anatomy atlas quality, 1:1 composition.

## 9 · large-intestine-anatomy

> Create an ultra-detailed 3D exploded anatomy illustration of the **wall of the human large intestine** in a horizontal exploded cross-sectional view, outer to inner, showing the three longitudinal muscle bands as separate structures and the sacculated surface. Add thin professional medical labels with pointer lines, using exactly and only these labels, spelled exactly as given, in this order: Serosa, Appendices Epiploicae, Taenia Mesocolica, Taenia Omentalis, Taenia Libera, Haustra, Semilunar Folds, Circular Muscle, Submucosa, Muscularis Mucosae, Colonic Mucosa, Crypts, Goblet Cells, Marginal Artery of Drummond, Vasa Recta. Do not invent additional labels or numbering. Photorealistic textures, scientific accuracy, premium CGI render, dark black background, cinematic medical lighting, ultra-sharp focus, anatomy atlas quality, 1:1 composition.

**Check carefully:** the three bands are **mesocolica, omentalis and libera**. "Taenia coli" is the collective name for all three and must not appear as one of them — the source poster made exactly this mistake. The colon has **no villi**.

## 10 · kidney-anatomy

You already have this one. If regenerating, this version fixes the numbering fault.

> Create an ultra-detailed 3D exploded anatomy illustration of the **human kidney and its posterior body wall coverings** in a horizontal exploded sagittal cross-sectional view, from skin through to the hilar vessels, separated side-by-side from left to right. Add thin professional medical labels with pointer lines, using exactly and only these labels, spelled exactly as given, in this order: Skin, Subcutaneous Fat, Superficial Fascia, Deep Fascia, Erector Spinae, Thoracolumbar Fascia, Quadratus Lumborum, Psoas Major, Twelfth Rib, Pararenal Fat, Anterior Renal Fascia, Posterior Renal Fascia, Perinephric Fat, Fibrous Renal Capsule, Renal Cortex, Renal Column, Renal Pyramid, Renal Papilla, Minor Calyx, Major Calyx, Renal Pelvis, Proximal Ureter, Renal Vein, Renal Artery, Suprarenal Gland. Do not invent additional labels or numbering. Photorealistic textures, scientific accuracy, premium CGI render, dark black background, cinematic medical lighting, ultra-sharp focus, anatomy atlas quality, 1:1 composition.

**Check carefully:** at the hilum the order front to back must read **Vein, Artery, Pelvis**. The source poster had artery in front and the entry corrects it.

## 11 · adrenal-anatomy

Three cortical zones plus medulla — a natural exploded subject.

> Create an ultra-detailed 3D exploded anatomy illustration of the **human adrenal gland** in a horizontal exploded cross-sectional view, separating the capsule, the three cortical zones and the medulla side-by-side from left to right, with the arterial supply and the single draining vein shown as separate floating structures. Add thin professional medical labels with pointer lines, using exactly and only these labels, spelled exactly as given, in this order: Fibrous Capsule, Zona Glomerulosa, Zona Fasciculata, Zona Reticularis, Adrenal Medulla, Chromaffin Cells, Superior Suprarenal Arteries, Middle Suprarenal Artery, Inferior Suprarenal Artery, Right Suprarenal Vein, Left Suprarenal Vein, Inferior Vena Cava, Left Renal Vein. Do not invent additional labels or numbering. Photorealistic textures, scientific accuracy, premium CGI render, dark black background, cinematic medical lighting, ultra-sharp focus, anatomy atlas quality, 1:1 composition.

## 12 · abdominal-aorta

Branch sequence, not wall layers — the levels are the examinable thing.

> Create an ultra-detailed 3D anatomical illustration of the **human abdominal aorta** shown vertically against the lumbar vertebral column, with every branch separated and fanned outward for clarity, and a magnified exploded section of the arterial wall alongside. Show the branches in correct craniocaudal order at their true vertebral levels. Add thin professional medical labels with pointer lines, using exactly and only these labels, spelled exactly as given, in this order: Tunica Intima, Tunica Media, Tunica Adventitia, Vasa Vasorum, Aortic Hiatus T12, Inferior Phrenic Artery, Celiac Trunk T12, Middle Suprarenal Artery, Superior Mesenteric Artery L1, Renal Artery L1-L2, Gonadal Artery L2, Lumbar Arteries, Inferior Mesenteric Artery L3, Median Sacral Artery, Common Iliac Artery L4. Do not invent additional labels or numbering. Photorealistic textures, scientific accuracy, premium CGI render, dark black background, cinematic medical lighting, ultra-sharp focus, anatomy atlas quality, 1:1 composition.

**Check carefully:** the **median sacral artery is unpaired and midline**. The source poster listed it among the paired branches and the entry corrects it.

## 13 · inferior-vena-cava

> Create an ultra-detailed 3D anatomical illustration of the **human inferior vena cava** shown vertically to the right of the lumbar vertebral column, with every tributary separated and fanned outward, and a magnified exploded section of the venous wall alongside. Show the left gonadal and left suprarenal veins draining into the left renal vein rather than directly into the cava. Add thin professional medical labels with pointer lines, using exactly and only these labels, spelled exactly as given, in this order: Tunica Intima, Tunica Media, Tunica Adventitia, Common Iliac Vein L5, Lumbar Veins, Right Gonadal Vein, Right Renal Vein, Left Renal Vein, Left Gonadal Vein, Right Suprarenal Vein, Left Suprarenal Vein, Inferior Phrenic Vein, Right Hepatic Vein, Middle Hepatic Vein, Left Hepatic Vein, Caval Opening T8, Right Atrium. Do not invent additional labels or numbering. Photorealistic textures, scientific accuracy, premium CGI render, dark black background, cinematic medical lighting, ultra-sharp focus, anatomy atlas quality, 1:1 composition.

---

## Proofreading checklist

For each render, before it goes in:

1. **Every label appears in the list above.** Anything extra is invented.
2. **Spelling matches exactly.** "Mejor", "Cardian", "Lieberkiihn" — these are the failure mode.
3. **No stray numbering.** If numbers appear, they must run 1..n with none skipped or repeated.
4. **The "check carefully" notes are satisfied** where the entry corrects a source error.
5. **Nothing is duplicated** — models often repeat a layer under two names.

If a render fails on 4, discard it. A picture that contradicts the entry's own
warning is worse than no picture.

## Delivery

Save as `Desktop/Pharma/renders/<entry-id>.png` — for example
`renders/gallbladder-anatomy.png`. Entry ids are listed by `./tools/brief.sh`.
Next session crops, converts to WebP and wires them in as a second figure with
`"kind": "render"`, keeping the Netter plate as the reference image.

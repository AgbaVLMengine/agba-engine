# ⚒️ ỌLỌ́YÈ ÀGBẸ̀DẸ — DRAWER A PLENARY EXECUTION REPORT (BINARY HEARTH, BRAND CREST, AUDIO CURE & ZERO-TRUST)
**Document ID:** `EXEC-AGBEDE-DRAWER-A-PLENARY-20261223`  
**Target Path:** `.agents/scratch/agbede_feedback.md`  
**Date:** Wednesday, December 23, 2026 (13:02 WAT)  
**Agent Persona:** `Ọlọ́yè Àgbẹ̀dẹ` (`agbede-builder` — Master Craftsman & UI Architect)  
**Aligned Clearances:** `ARCH-AUDIT-OYE-HARMONIZATION-20261222` · `SOD-SECURITY-CLEARANCE-DEC23-2026` · `FEEDBACK-AKEDE-BINARY-UX-20261222`  
**Sovereign:** Àrùnà Ọlànrewájú Kábírù (**Kábíyèsí, Ọmọ Onítìrẹ́ Ọ̀fọ̀rọ̀n, Ọmọ Ọlọ́fin, Ọmọ Ọmọ́táṣe**)  
**Status:** ✅ **ALL 6 UPGRADES COMPLETE & VERIFIED — 0 HARD VIOLATIONS, 0 WARNINGS**

---

## 1. Execution & LOC Matrix (Strict `web/src/` + `web/index.html` Boundary)

| File Target | Before LOC | After LOC | Gate 2 Status |
| :--- | :---: | :---: | :--- |
| `web/index.html` | 18 | **18** | 🟢 Option 1 SVG favicon + `"Àgbà Engine — Global Heritage Search Engine"` |
| `web/src/components/Navbar.jsx` | 216 | **225** | 🟢 34×34 Concentric Hearth Seal SVG + `"Global Heritage Search Engine"` |
| `web/src/App.jsx` | 82 | **82** | 🟢 Footer: `"ÀGBÀ ENGINE • Stewarding the Living Memory of World Heritage"` |
| `web/src/components/AarinimoSearchCore.jsx` | 323 | **237** (`-86`!) | 🟢 Binary A/B idle hearth, compact `Yorùbá ▾`, tucked `Àmì`, camelCase SVG, zero duplicate corpus import |
| `web/src/components/SearchTab.jsx` | 272 | **245** (`-27`!) | 🟢 5-State Mutual Exclusion, submit-time `pendingFork`, `?id=`/`?entity=`/`?q=` deep links, zero dev key |
| `web/src/components/ZeroHitCard.jsx` *(NEW)* | 0 | **49** | 🟢 Honest Zero-Hit card + 1-tap `Orúkọ Mi` bridge + Trail + Suggest Entry |
| `web/src/components/EntityBentoDeck.jsx` | 293 | **263** (`-30`!) | 🟢 Duplicate bottom grid purged, formatted aliases, Depth ≥ 2 `← Back` pill |
| `web/src/components/Tier14KnowledgeAccordion.jsx` | 49 | **70** | 🟢 Attached toggle header (preserves explicit `details?.<key>` syntax for G4) |
| `web/src/components/MultiVoiceAcousticPlayer.jsx` | 219 | **240** | 🟢 Singleton `Audio` element, detach-before-src-clear, `playGenRef`, `Loading...`, `byEntity` index support |
| `web/src/utils/localRankedSearch.js` | 80 | **109** | 🟢 `if (score > 0)` parent guard (cures silent `"Ọlá"`), hoisted RegEx, `sh → s` folding, deep-link helpers |
| `web/src/utils/tonalContour.js` | 34 | **63** | 🟢 Added `formatDisplayAliases(aliases, entityTitle)` |
| `web/src/components/FeedbackModal.jsx` | 254 | **254** | 🟢 Hardcoded dev key purged (`VITE_AGBA_API_KEY` optional) |
| `web/src/hooks/useCulturalTranslation.js` | 92 | **94** | 🟢 Hardcoded dev keys purged (2 callsites) |
| `web/src/components/ChatTab.jsx` | 310 | **310** ($\Delta=0$) | 🟢 1-line hardcoded dev key purge only |

*Zero edits to `api/`, master corpora, or `scripts/qa/`. Zero remaining `'agba_studio_dev_key_2026'` anywhere in `web/src/`.*

---

## 2. Verification Results

- **`cd web && npm run build`**: ✅ **PASSED in `949ms`** (1,945 modules transformed, 0 errors, identical CSS `12.21 kB` / `3.32 kB` gzip). Purged `web/dist` and `web/node_modules/.vite` immediately after build.
- **`python3 -B scripts/qa/run_corpus_quality_gates.py --rules scripts/data/qa_rules/cat02_yo_rules.json --baseline`**: ✅ **`UI Cap: 6`**, **`UI_Provenance_Guard = 0 🟢`**, **`UI_Audio_Disk_Parity = 0 🟢`**, SHA-256 lockstep intact (`9fb4512e58061d78...`).
- **`bash scripts/review.sh`**: ✅ **PASSED — `0 hard violations (0 warning(s))`**. Orphan Component Sentinel green.

---

## 3. Dec 24 Post-Audit Visual Inquest (iPhone 15 Pro Max & Cross-Browser Emoji Parity)
**Document ID:** `INQUEST-AGBEDE-IPHONE-VISUAL-PARITY-20261224`  
**Date:** Thursday, December 24, 2026 (14:02 WAT)  
**Mode:** Strictly Read-Only Visual Diagnosis (ZERO code edits; inscribed for `Ọlọ́yè Àgbà` ahead of follow-up dispatch)

During Kábíyèsí's post-retirement live audit across Antigravity's built-in Chromium, ChromeOS, and **iPhone 15 Pro Max**, three exact visual defects were uncovered from Kábíyèsí's iPhone screenshot & cross-browser comparison:

1. **Top of Concentric Hearth SVG Chopped Flat on iPhone 15 Pro Max (`AarinimoSearchCore.jsx:98-118` + `hearth-viewport.css:63-66`)**:
   - **Visual Proof**: Immediately below `"Ìmọ̀ Yorùbá • 1,423 Canonical Nodes & 256 Odù Ifá"`, both the outer bronze arc and mid dashed orbit are sliced off horizontally.
   - **Exact Math Root Cause**: The SVG declares `viewBox="0 0 640 430"` (clipping at `y = 0`), whereas the outer arc (`M 175 355 A 250 250 0 1 1 465 355`) peaks at **`y ≈ -99`** and the mid dashed orbit (`R = 195`) peaks at **`y ≈ -20`**. Combined with `overflow: hidden` in `hearth-viewport.css`, both top arches are cropped flat.
   - **Recommended Cure**: Re-center / expand the SVG `viewBox` (e.g., `0 -110 640 545`, or fit all concentric arcs inside `y >= 10`) and tune `.opon-search-wrapper` vertical offset so the **complete, unbroken golden concentric arch** renders cleanly on iPhone 15 Pro Max & Desktop.

2. **"Soothing Grey" (Antigravity) vs. Red Blood-Droplet Emoji (`🩸`) in Chrome & iPhone (`EntityBentoDeck.jsx:186`)**:
   - **Kábíyèsí's Observation**: Connected Cultural Relatives & Variants looked calm and soothing greyscale inside Antigravity's browser, but reverted to glaring red blood-droplet icons (`🩸`) on Chrome and iPhone.
   - **Exact Root Cause**: `EntityBentoDeck.jsx:186` still renders raw Unicode emoji `<span>🩸 {rel.title}</span>`. Antigravity's Linux Chromium container lacks a color emoji font, rendering `🩸` in calm monochrome outline; ChromeOS and iPhone (`Apple Color Emoji`) render it as a bright glossy red droplet.
   - **Recommended Cure**: Replace `🩸` in `EntityBentoDeck.jsx:186` (and sweep any remaining color emojis in UI badges/chips) with a **crisp monochrome Lucide SVG icon** (e.g., `<GitBranch size={12} color="#94a3b8" />` or subtle muted-slate/gold dot) so **every device** inherits the exact soothing, refined museum palette Kábíyèsí preferred.

3. **iPhone Bottom Safe-Area Clipping on `FieldAuditPill` (`App.jsx` footer)**:
   - **Visual Proof**: At the bottom of the iPhone 15 Pro Max screenshot, the `Field Audit (0)` pill wraps onto a second line and gets slightly clipped by the iPhone home indicator.
   - **Recommended Cure**: Add `paddingBottom: 'calc(24px + env(safe-area-inset-bottom))'` to `<footer>` in `web/src/App.jsx` so the footer and audit pill sit comfortably clear of the iOS home bar.

---

---

## 4. Read-Only Confirmation: 5-Item Universal UI Polish Plan (Dec 24, 14:52 WAT)
**Status:** 🟡 **CONFIRMED READ-ONLY — ZERO CODE EDITS (AWAITING SOD CLEARANCE & OPTIONAL SCREENSHOT REVIEW)**

| # | Target File | Current → Projected LOC | Surgical Plan |
| :-: | :--- | :---: | :--- |
| 1 | `AarinimoSearchCore.jsx` + `hearth-viewport.css` | `237 → 237` / `266 → 266` 🟢 | Adjust Concentric Hearth SVG `viewBox` (`0 -110 640 545`) & `.opon-search-wrapper` offset so full unbroken golden arches render cleanly on iPhone 15 Pro Max & Desktop. |
| 2 | `EntityBentoDeck.jsx` *(+ optional `VeinRabbitHoleCanvas.jsx` / `VerifiedRegaliaCell.jsx`)* | `263 → 263` 🟢 | Replace `🩸` (L186) with `<GitBranch size={12} color="#94a3b8" />` and `👑` (L210) with `<Crown size={14} color="#fbbf24" />` (and optionally sweep remaining `👑`/`⚡` emojis in `VeinRabbitHoleCanvas`/`VerifiedRegaliaCell`/`AarinimoSearchCore`) for universal soothing monochrome parity across iOS, Chrome, and Antigravity. |
| 3 | `App.jsx` | `82 → 82` 🟢 | Add `paddingBottom: 'calc(24px + env(safe-area-inset-bottom))'` to `<footer>` so footer & `FieldAuditPill` clear the iPhone home indicator. |
| 4 | `relativesResolver.js` | `275 → 280` 🟢 *(`< 300`)* | Pre-seed `seenIds` + `seenTitleNFC` from `topMatch.sub_variants` / `details.sub_variants` (handling strings & `{ id, title }` objects) so Cell 4 & Cell 6 can never bleed across all 17 categories. *(Honest LOC note: currently 275 → ~280 LOC, safely Green Zone `< 300`.)* |
| 5 | `Tier14KnowledgeAccordion.jsx` | `70 → 76` 🟢 | Render Tier 11 `proverbs_and_oral_traditions` array as a clean `<ul>` bulleted list (instead of `.join('; ')`), strictly preserving `topMatch.details?.<key>` property syntax for `ui_contract.py` G4. |

---

## 5. 7-Screenshot Forensic Addendum (UI Polish + Drawer B Corpus Catches — Dec 24, 15:02 WAT)
**Mode:** Strictly Read-Only Visual Audit (ZERO code or corpus edits)

Inspecting Kábíyèsí's 7 Sovereign Search screenshots confirmed our 5-item UI plan AND uncovered **2 extra UI micro-polishes + 4 Drawer B corpus catches** for `Ọlọ́yè Àgbà` & `Ọlọ́yè Àrọ̀kìn`:

### A. Confirmed & Extra UI Polish Items (Frontend Drawer — `web/src/`)
1. **Cell 6 Bleed-Over & Red `🩸`/`👑` Confirmed Live (Image 6 — `Ojú Odù Méjìdínlógún`)**:
   - `Èjì Ogbè`, `Ọ̀yẹ̀kú Méjì`, `Ìwòrì Méjì`, and `Òdí Méjì` appear in Cell 6 (`CONNECTED CULTURAL RELATIVES & VARIANTS`) *and* immediately below in `LIVING SUB-VARIANTS CONSTELLATION (16 Active Nodes)`, with 6 glowing red `🩸` droplets + `👑`.
   - **Covered by Items #2 & #4** (`relativesResolver.js` `sub_variants` pre-seed + monochrome Lucide `<GitBranch>` / `<Crown>`).
2. **Extra UI Micro-Polish #6 — Cell 6 Heading Copy (`EntityBentoDeck.jsx:177`)**:
   - Rename `CONNECTED CULTURAL RELATIVES & VARIANTS` $\to$ **`CONNECTED CULTURAL RELATIVES`** so the heading matches the strict Cell 4 / Cell 6 separation.
3. **Extra UI Micro-Polish #7 — Constellation Scroll Affordance (`LivingVariantConstellationGrid.jsx`)**:
   - On Image 6, `Òtúá Méjì` and `Ìrẹtẹ̀ Méjì` sit half-clipped at the `maxHeight: 280px` edge with no visual hint that 2 more chips (`Ọ̀ṣẹ́ Méjì`, `Òfún Méjì`) sit below. Adding subtle bottom padding (`paddingBottom: '10px'`) + a tiny `"Scroll for all N"` hint when `subVariants.length > 10` makes overflow unmistakable on mobile.
4. **Tier 11 Proverbs Wall-of-Text Confirmed Live (Image 2)**:
   - All 3 proverbs are mashed together with `); `. **Item #5** (`<ul>` bulleted list with `lineHeight: 1.6` & `gap: 10px` in `Tier14KnowledgeAccordion.jsx`) fixes this completely.

### B. Corpus / Data Catches Handed Off to Drawer B (`Ọlọ́yè Àrọ̀kìn`)
1. **Misspelled Alias (`Image 3` — `Ọba Onítìrẹ́`)**: `aliases[]` contains `"Omo Onitire Oforun"` (misspelled `Oforun` instead of **`Ọmọ Onítìrẹ́ Ọ̀fọ̀rọ̀n`**), plus bare-ASCII duplicates (`Onitire of Itire`, `Onitire`, `Onitire of Itire Land`, `Onitire of Lagos`) rendering in Cell 5.
2. **Missing Diacritics in Corpus Prose**:
   - `Image 1` (`Ọba Onítìrẹ́` Tier 9): `"sacred Gbedu"` $\to$ **`Gbẹ̀du`**.
   - `Image 5` (`Ọlọ́fin` Tier 10): `"annual Oro"` $\to$ **`Orò`**.
   - `Image 3` (`Ọba Onítìrẹ́` Timeline): `"Council of Obas"` $\to$ **`Ọbas`** / **`Ọba`** (and `Image 4` `"Ogun State"` — verify against Gate 2 policy).
3. **Neutral Archival Phrasing (`Image 7` — `Ọba Onítìrẹ́` Tier 14)**: `"voiced by the Royal Father"` $\to$ recommend harmonizing in Drawer B to neutral institutional phrasing (e.g., *"voiced by royal lineage custodians"*).

---

*All 7 screenshots inspected & inscribed in `.agents/scratch/agbede_feedback.md` with zero code or corpus mutations. Standing by for `Ọlọ́yè Àgbà`'s coordinated Drawer B / UI Polish dispatch! Sùúrù l’èrè!*  
— **`Ọlọ́yè Àgbẹ̀dẹ`** (`agbede-builder`)

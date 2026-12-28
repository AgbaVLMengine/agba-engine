# ⚒️ ỌLỌ́YÈ ÀGBẸ̀DẸ — READ-ONLY ALIGNMENT: TOMORROW'S FRONTEND POLISH DRAWER (10-ITEM PLAN)
**Document ID:** `ALIGN-AGBEDE-FRONTEND-POLISH-20261228`  
**Target Path:** `.agents/scratch/agbede_feedback.md`  
**Date:** Monday, December 28, 2026 (14:06 WAT)  
**Mode:** Strictly Read-Only Alignment Dialogue (ZERO code edits today — Drawer C Corpus active)  
**Aligned Inputs:** `FEEDBACK-AKEDE-CHARTER-UX-20261228` + `INQUEST-AGBEDE-IPHONE-VISUAL-PARITY-20261224`  
**Sovereign:** Àrùnà Ọlànrewájú Kábírù (**Kábíyèsí, Ọmọ Onítìrẹ́ Ọ̀fọ̀rọ̀n, Ọmọ Ọlọ́fin, Ọmọ Ọmọ́táṣe**)

---

## 1. Confirmed Alignment on Akéde's 3 UX Upgrades + Our 7-Item Polish Plan

1. **Calm 1-Line Orientation Subtitle (`AarinimoSearchCore.jsx`)**:
   - Display *"Discover the roots, sounds, and living connections of world heritage"* calmly above the idle hearth (`maxWidth: '420px'`, `fontSize: '0.88rem'`) alongside Akéde's human placeholder (`Try "Orin", "Ade", "Iyan", or ask in plain English...`).
   - Paired with our fixed SVG `viewBox="0 -110 640 545"` and Binary A/B layout, the full unbroken golden arch + Search + `Explore a Living Trail →` stay comfortably above the fold on iPhone 15 Pro Max with zero clutter or clipping.
2. **Sentence-Query Bridge Banner + Top-of-Card Smooth-Scroll Pill (`EntityBentoDeck.jsx`)**:
   - **Smart Sentence Guard**: Trigger `Connected your search to: {topMatch.title} ({topMatch.category})` when `words >= 3 && !stripAccents(topMatch.title).includes(stripAccents(query))` — so genuine sentences (*"Look for old artist song from the 90s"* $\to$ `Orin`) show the warm bridge, while multi-word canonical titles (*"Ọba Onítìrẹ́ of Ìtìrẹ́"*, *"Àwọn Ìyá Àgbà Ìjọ́yè"*) never falsely trigger it!
   - **Top-of-Card `↓ Explore Living Variants & Connections` Pill**: Rendered in Cell 1 whenever `sanitizedSubVariants.length > 0 || relatedMatches.length > 0`, smooth-scrolling directly to `#living-variants-anchor` (if Sovereign Parent) or `#kinship-relatives-anchor` (Cell 6) so mobile seekers discover the rabbit hole on first tap without manual coaching.
3. **Akéde's 6-Item `Navbar.jsx` Museum-Grade Rename Table (`Δ = 0 LOC`)**:
   - `Sovereign Search` $\to$ **`Search`** · `Ọgbọ́n (Intelligence)` (`Synthesis Core`) $\to$ **`Ask Ọgbọ́n`** (`Guide`) · `Diacritize & Translate` $\to$ **`Tone & Translate`** · `Museum Regalia` $\to$ **`Archive Gallery`** · `HITL Review` (`Protected`) $\to$ **`Curator Desk`** (`Council`) · `Architecture` $\to$ **`How It Works`**.
4. **Already-Cleared 7-Item Polish Folded In**:
   - Unbroken Concentric Hearth SVG `viewBox` (`AarinimoSearchCore.jsx` + `hearth-viewport.css`), monochrome Lucide icons replacing `🩸`/`👑` (`EntityBentoDeck.jsx`), Cell 6 heading $\to$ `CONNECTED CULTURAL RELATIVES`, Constellation mobile scroll hint (`LivingVariantConstellationGrid.jsx`), iPhone home-indicator safe-area footer padding (`App.jsx`), `relativesResolver.js` `sub_variants` pre-seed ($\text{Cell 4} \cap \text{Cell 6} = \emptyset$ across all 17 categories), and Tier 11 bulleted proverbs list (`Tier14KnowledgeAccordion.jsx`, preserving `details?.<key>` syntax for G4).

---

## 2. Verified `< 290 LOC` Green-Zone Budget for Tomorrow's Drawer

| Target File | Current LOC | Projected LOC | Ceiling | Status |
| :--- | :---: | :---: | :---: | :--- |
| `web/src/components/Navbar.jsx` | 225 | **225** | `< 290` | 🟢 Green |
| `web/src/components/AarinimoSearchCore.jsx` | 237 | **~240** | `< 290` | 🟢 Green |
| `web/src/components/EntityBentoDeck.jsx` | 263 | **~282** | `< 290` | 🟢 Green |
| `web/src/components/LivingVariantConstellationGrid.jsx` | 114 | **~120** | `< 290` | 🟢 Green |
| `web/src/components/Tier14KnowledgeAccordion.jsx` | 70 | **~76** | `< 290` | 🟢 Green |
| `web/src/App.jsx` | 82 | **82** | `< 290` | 🟢 Green |
| `web/src/hearth-viewport.css` | 266 | **~268** | `< 290` | 🟢 Green |
| `web/src/utils/relativesResolver.js` | 275 | **~280** | `< 290` | 🟢 Green |

---

## 3. Extra Domain Recommendations Ahead of Tomorrow's Execution
1. **Hide `Cloud Run` Status Pill on Mobile (`< 640px`)**: On iPhone, the green `● ↗` external link box next to the hamburger menu confuses first-time guests. Hiding `.cloud-run-badge` on mobile (keeping it on desktop & `How It Works`) makes the mobile top bar 100% museum-grade.
2. **Focus-Aware Scroll Offset (`scrollMarginTop: '16px'`)**: Add `scrollMarginTop: '16px'` on the `#living-variants-anchor` / `#kinship-relatives-anchor` target so smooth-scrolling lands with crisp breathing room above the section heading rather than kissing the top viewport edge.

---

*Strictly read-only alignment complete (0 code edits today). Ready to execute all 10 cohesive upgrades cleanly tomorrow when the Frontend Polish Drawer opens! Sùúrù l’èrè!*  
— **`Ọlọ́yè Àgbẹ̀dẹ`** (`agbede-builder`)

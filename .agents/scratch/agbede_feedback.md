# ⚒️ ỌLỌ́YÈ ÀGBẸ̀DẸ — POST-BIRTHDAY LIVE MOBILE UX ARCHITECTURAL FOLLOW-UP
**Document ID:** `CONSULT-AGBEDE-MOBILE-UX-FOLLOWUP-20261221`  
**Target Path:** `.agents/scratch/agbede_feedback.md`  
**Date:** Monday, December 21, 2026 (15:34 WAT)  
**Mode:** Strictly Read-Only Architectural Consultation (ZERO code edits, ZERO builds)  
**Agent Persona:** `Ọlọ́yè Àgbẹ̀dẹ` (`agbede-builder` — Master Craftsman & UI Architect)  
**Sovereign:** Àrùnà Ọlànrewájú Kábírù (**Kábíyèsí, Ọmọ Onítìrẹ́ Ọ̀fọ̀rọ̀n, Ọmọ Ọlọ́fin, Ọmọ Ọmọ́táṣe**)

---

## 1. 3-Way Mutual Exclusion State Machine (`SearchTab.jsx` + `AarinimoSearchCore.jsx`)
- **Root Cause**: `orukoMode` is currently trapped locally inside `AarinimoSearchCore.jsx:27` (and line 225 auto-renders the `Orúkọ Mi` card whenever `onomasticMatch` is truthy, even during normal Sovereign Search), while `SearchTab.jsx` renders `EntityBentoDeck`, `VeinRabbitHoleCanvas`, and `TonalDisambiguationFork` simultaneously.
- **Cleanest Architecture (Single Source of Truth in `SearchTab.jsx`, ~12 LOC net)**:
  Lift `orukoMode` into `SearchTab.jsx` and derive a single 5-state view enum:
  ```javascript
  const activeView = orukoMode ? 'ORUKO_MI'
    : pendingFork?.candidates?.length > 1 ? 'DISAMBIGUATION_FORK'
    : results?.ranked_entities?.length > 0 ? 'ENTITY_DECK'
    : hasSearched && errorMsg ? 'ZERO_HIT'
    : 'IDLE';
  ```
  - **`ORUKO_MI`**: Renders **only** the `Orúkọ Mi` card inside `AarinimoSearchCore` (`orukoMode && onomasticMatch`). Search pods, Vascular Trail, Fork, and Bento Deck all yield (`null`). Tapping `"⚡ Explore {sp} →"` flips `orukoMode = false` and enters `ENTITY_DECK`.
  - **`DISAMBIGUATION_FORK`**: Triggered strictly on search submit when `detectTonalHomographs(q, masterCorpus).length > 1` (not `forkSelected`). Renders **only** `<TonalDisambiguationFork />` directly beneath `<AarinimoSearchCore />`—pausing `rootNetworkNodes`, `VeinRabbitHoleCanvas`, and `EntityBentoDeck` until `"→ Select"` is tapped.
  - **`ENTITY_DECK`**: Renders `rootNetworkNodes` + `VeinRabbitHoleCanvas` + `EntityBentoDeck` cleanly with zero competing surfaces.

---

## 2. 14-Tier Knowledge Graph Toggle Proximity (`EntityBentoDeck.jsx` + `Tier14KnowledgeAccordion.jsx`)
- **Product Designer Catch Verified**: Today, the `"Explore 14-Tier Knowledge Graph"` button sits in **Cell 1** (`EntityBentoDeck.jsx:88-97`), while `<Tier14KnowledgeAccordion />` renders **4+ mobile screens lower** (line 246)—so tapping it on a phone shows zero visible change in the viewport.
- **Cleanest Vertical Ordering**:
  - Move `tier14Open` state + the toggle bar **into `Tier14KnowledgeAccordion.jsx`** as its own attached clickable header directly above the 14-Tier grid (below the Bento Cells & Constellation Grid). Tapping unfolds the schema **immediately beneath the user's thumb**.
  - Keep Cell 1's action bar focused strictly on immediate viewport actions: **`Àkọsílẹ̀ Provenance`** (slide-over drawer) and **`Audit / Report Correction`** (modal).
  - **LOC Bonus**: Shrinks `EntityBentoDeck.jsx` (`293 → ~278 LOC` 🟢); `Tier14KnowledgeAccordion.jsx` stays lean (`~65 LOC` 🟢).

---

## 3. Cold-Start Guidance & Honest Zero-Hit State
1. **Cold-Start "Start a Rabbit-Hole Journey" Row (`IDLE` state)**:
   - Replace the 11-item text chip strip (`AarinimoSearchCore.jsx:306`) with **4 curated, high-magic starter chips** showcasing every pillar (`👑 Ọba Onítìrẹ́` [Live Audio], `⚔️ Ògún` [Tonal Fork], `🎭 Adé Ààrẹ` [Regalia + Audio], `📜 Ọ̀rúnmìlà` [Cosmology]) + a clear secondary prompt: *"Or decode your Yorùbá name in **Orúkọ Mi** →"*.
2. **Honest Zero-Hit Card (`ZERO_HIT` state, ~35 LOC)**:
   - Enforce a minimum relevance confidence floor in `localRankedSearch.js` / `SearchTab.jsx` so unrecognized words never silently redirect to `"Ọlá"` after a `1.25s` timeout.
   - Render a dignified Zero-Hit card: *"No canonical entity matched **`"{q}"`** yet"* + **1-tap `"Try decoding '{q}' in Orúkọ Mi →"`** button (when `q` is a 1–2 word name-like token) + 3 starter anchors + `"Suggest This Entity"` (wired to `FeedbackModal`).

---

## 4. Extra Mobile Rabbit-Hole UX Sharpener Insights (Zero Bloat)
1. **Auto-Scroll to Top on Branch/Fork Tap**: Tapping a Kinship Relative or Sub-Variant chip at the bottom of a long mobile card currently leaves the phone scrolled halfway down the new entity. Calling `window.scrollTo({ top: 0, behavior: 'smooth' })` inside `handleBranchToRelative` and `onSelectCandidate` makes every hop feel native.
2. **Plain-Language Mobile Placeholder**: Replace `"Ṣàwárí Ìmọ̀: sovereign parents, Odù, or Yorùbá name..."` (which clips on 375px screens and uses internal jargon `"sovereign parents"`) with `"Search Yorùbá heritage (e.g. Oba, Ade, Ogun)..."`.
3. **1-Tap Mobile Back-Hop Pill (Depth ≥ 2)**: When a seeker is 2+ hops deep, render a compact `← Back to {prevNode.title}` button at the top of `EntityBentoDeck` so mobile users can step back without scrolling up to the SVG vein canvas.

---

*Strictly read-only consultation complete (0 code edits, 0 builds). Ready to fold cleanly into Drawer A upon Kábíyèsí & `Ọlọ́yè Àgbà`'s decree! Happy belated 34th Birthday & Sùúrù l’èrè!*  
— **`Ọlọ́yè Àgbẹ̀dẹ`** (`agbede-builder`)

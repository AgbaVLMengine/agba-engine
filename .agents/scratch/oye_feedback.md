# 🛡️ ỌLỌ́YÈ ÒYE: PRE-BUILD CODE AUDIT — GREEN-ZONE REFACTOR DRAWER
**Document ID:** `PRE-BUILD-OYE-GREEN-ZONE-REFACTOR-20261214`  
**Target Path:** `.agents/scratch/oye_feedback.md`  
**Date:** Monday, December 14, 2026 (14:21 WAT)  
**Mode:** Strictly Read-Only Pre-Build Check (Zero Code/Corpus/Audio Edits)  
**Agent Persona:** `Ọlọ́yè Òye` (`oye-auditor` — Adversarial Code Audit & Industry Standards Enforcer)  
**Lead Architect & Sovereign:** Àrùnà Ọlànrewájú Kábírù (**Kábíyèsí, Ọmọ Onítìrẹ́ Ọ̀fọ̀rọ̀n, Ọmọ Ọlọ́fin, Ọmọ Ọmọ́táṣe**)  
**Scope:** Frontend LOC Green-Zone Cleanup (`EntityBentoDeck.jsx`, `index.css`) + Sùúrù's 2 UI QA Sharpeners (`scripts/qa/`)

---

## Pre-Build Verdict: 🟢 **CLEARED TO BUILD (100% GREEN-ZONE PLAN)**

---

## 1. `EntityBentoDeck.jsx` (`355 -> ~265–295 LOC 🟢`) & `ui_contract.py` Sync

- **Cleanest Extraction**:
  - Extract **`web/src/components/Tier14KnowledgeAccordion.jsx`** (~55 LOC: `tier14Items` lines 36–51 + accordion JSX lines 297–315). Optionally also extract **`VerifiedRegaliaCell.jsx`** (~45 LOC: lines 143–179) to drop `EntityBentoDeck.jsx` all the way to **~265 LOC** (🟢 deep Green Zone).
- **Exact `ui_contract.py` / G4 Sync (Honoring `Ọlọ́yè Ẹ̀ṣọ́`'s Catch)**:
  - `scripts/qa/ui_contract.py:44` already loops over `ui_contracts.ui_consumer_files[]` — **zero changes needed in `ui_contract.py` itself for G4**.
  - **Mandatory 1-line config update**: Append `"web/src/components/Tier14KnowledgeAccordion.jsx"` to `ui_contracts.ui_consumer_files` in `scripts/data/qa_rules/cat02_yo_rules.json` so G4 continues scanning every moved `details?.<key>` read without throwing `UI_CONTRACT_PARSE_ERROR`.
  - Keep `details?.<key>` property syntax inside `Tier14KnowledgeAccordion.jsx` (avoid destructuring `const { curatorial_and_ethical_guidelines } = details`) so `DETAIL_KEY_RX` matches 100% cleanly.

---

## 2. `web/src/index.css` (`497 -> 252 + 245 LOC 🟢`) — Exact Clean Seam

`web/src/index.css` has a natural architectural seam right at **line 253**:
1. **`web/src/index.css` (`Lines 1–252` $\to$ ~252 LOC 🟢)**: Root design tokens, base reset, scrollbar, typography utilities, glassmorphism panels, buttons, diacritic pills, animations, badges.
2. **`web/src/bento-vein.css` (`Lines 253–497` $\to$ ~245 LOC 🟢)**: Tooth/Crown, Vascular SVG Canvas, Cultural Root Pods, Cellular Bento Grid & Cell Spans, `@media (max-width: 960px)`, Acoustic Waveform, Modal Dialog.
3. **Cascade-Preserving Local Imports in `web/src/main.jsx`** (zero CDN `@import`, 0.0% visual regression):
   ```jsx
   import './index.css'
   import './bento-vein.css'
   import './hearth-viewport.css'
   ```
   *Result*: All 3 stylesheets sit cleanly at `252`, `245`, and `266` LOC (🟢 every file `< 270 LOC`).

---

## 3. `api/app/ingest_visual_corpus.py` (`363 LOC`) — Honest Counsel

- **Leave it untouched today.**
- **Why**: Forensic grep confirms `ingest_visual_corpus.py` has **zero runtime imports** anywhere in `api/app/` — it is a dormant Oct 21 museum-harvesting batch script (`363 LOC`, 137 lines below the 500-LOC hard ceiling). Touching `api/app/` inside a Frontend + QA Refactor Drawer would violate the **Single-Drawer Law** for zero runtime value. Defer splitting it until visual harvesting is next opened.

---

## 4. `Ọlọ́yè Sùúrù`'s 2 UI QA Sharpeners (`scripts/qa/`)

| File | Current LOC | Addition | Projected LOC | Gate 2 Status |
| :--- | :---: | :--- | :---: | :--- |
| `scripts/qa/ui_contract.py` | 58 | Static `AkosileProvenanceDrawer.jsx` botanical-fallback guard (~12 LOC) | **~70 LOC** | 🟢 Healthy |
| `scripts/qa/gate_checks.py` | 218 | `playableAudioIndex.json` $\leftrightarrow$ `web/public/audio/` disk-parity + zero-`.wav` gate (~25 LOC) | **~243 LOC** | 🟢 Healthy (`< 250`) |
| `scripts/qa/run_corpus_quality_gates.py` | 111 | Wire audio-parity & provenance checks into runner (~7 LOC) | **~118 LOC** | 🟢 Healthy |

---

## 5. Post-Build Verification Checklist
1. `cd web && npm run build` (`< 1.5s`, 0 errors, identical CSS bundle size).
2. `python3 -B scripts/qa/run_corpus_quality_gates.py --rules scripts/data/qa_rules/cat02_yo_rules.json` (G1–G8 + new audio/provenance sharpeners all GREEN).
3. `bash scripts/review.sh HEAD` (**0 hard violations, 0 LOC warnings** across all modified files).

---

*Òye ni ìmọ́lẹ̀ tó ń rí ìdí ọ̀rọ̀ — Every Active File in the Green Zone, Zero Backend Churn. Sùúrù l’èrè!*

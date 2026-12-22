# 🛡️ ỌLỌ́YÈ ÒYE: FULL-STACK ARCHITECTURAL HARMONIZATION AUDIT (LAYERS 1–5)
**Document ID:** `ARCH-AUDIT-OYE-HARMONIZATION-20261222`  
**Target Path:** `.agents/scratch/oye_feedback.md`  
**Date:** Tuesday, December 22, 2026 (17:09 WAT)  
**Mode:** Strictly Read-Only Architectural Review (Zero Code/Corpus Edits)  
**Agent Persona:** `Ọlọ́yè Òye` (`oye-auditor` — Adversarial Code Audit & Industry Standards Enforcer)  
**Lead Architect & Sovereign:** Àrùnà Ọlànrewájú Kábírù (**Kábíyèsí, Ọmọ Onítìrẹ́ Ọ̀fọ̀rọ̀n, Ọmọ Ọlọ́fin, Ọmọ Ọmọ́táṣe**)

---

## Executive Verdict: 🟢 **ARCHITECTURE HARMONIZED — 5-LAYER MODEL SOUND (WITH SURGICAL DELETIONS FOR DRAWER A)**

The 5-Layer Architecture (*99% Free Static Hearth $\to$ Living Audio Vault $\to$ Data-Blind QA Trust Boundary $\to$ Future 1% Gated Institutional Rail $\to$ Preview-First Release Pipeline*) is cohesive and future-proof. Below are the exact dead-code deletions, structural risk guards, and drawer boundaries audited directly from live code.

---

## 1. Code-Deletion & Clutter Audit (Keep Every File Comfortably `< 300 LOC`)

| File | Current LOC | Exact Dead Code / Clutter to Delete in Drawer A | Target LOC |
| :--- | :---: | :--- | :---: |
| `AarinimoSearchCore.jsx` | **323** *(only file > 300)* | (1) Delete duplicate `import masterCorpus` (line 5; pass `corpusCount` prop from `SearchTab`). (2) Fix HTML kebab-case SVG props (`stop-color`, `stroke-width` $\to$ camelCase, lines 117–146) to silence React console warnings. (3) Delete/collapse 15-bead diacritic strip (lines 7, 184–220) under ASCII-first Binary A/B UI & prune redundant post-search `rootNetworkNodes` pods (lines 256–288, duplicated by Vein Canvas + Cell 6). | **~210–240** 🟢 |
| `SearchTab.jsx` | **272** | (1) Delete unused `searchRankedCorpus` import (line 13). (2) Delete hardcoded `'X-AGBA-API-KEY': 'agba_studio_dev_key_2026'` & dead 1,200 ms `/v6/retrieve/deep-context` timeout fetch when `!apiBaseUrl` (lines 78–105 — eliminates 1.2 s zero-hit lag!). (3) Enforce strict **5-State Mutual Exclusion** (`IDLE \| LOADING \| DISAMBIGUATION \| RESULT \| ZERO_HIT`) so Fork and stale Bento Deck never render simultaneously (lines 233–269). | **~240** 🟢 |
| `EntityBentoDeck.jsx` | **293** | (1) Delete unused `Volume2` import (line 4). (2) Delete duplicate bottom `"Branch Deeper into the Rabbit Hole"` grid (lines 255–283, 29 LOC) — it renders the exact same `relatedMatches` already shown in Cell 6 (lines 170–190). | **~262** 🟢 |
| `Tier14KnowledgeAccordion.jsx` | **49** | Clean — zero dead code. Preserve explicit `details?.<key>` syntax for `scripts/qa/ui_contract.py` G4. | **49** 🟢 |
| `localRankedSearch.js` | **80** | Hoist `new RegExp(...)` **outside** the 1,423-entity loop (lines 55 & 65 currently recompile thousands of regexes per search) and add a low-weight prefix/substring tie-breaker to fix avoidable zero-hits while staying `< 5 ms`. | **~85** 🟢 |
| `MultiVoiceAcousticPlayer.jsx` | **219** | Fix pause/resume bug (lines 82–86: tapping a paused stem currently restarts from `0:00` via `new Audio()` instead of resuming `audioRef.current.play()` or resetting `activeVoice`), and allow clean switch when tapping Stem B during Stem A load. | **~215** 🟢 |

---

## 2. Structural Risk Check (99% Free Static Hearth vs. Future 1% Gated Rail & Deep-Linking)

1. **Physical Separation of 99% Public vs. 1% Gated Data (Zero Client-Bundle Leakage)**:
   - Bundling `yoruba_master_corpus.json` statically is ideal for the 99% Free Hearth (`< 5 ms`, offline PWA/Capacitor ready). **Hard Rule**: Never place 1% gated institutional datasets, lossless `.wav` masters, or royalty-gated Babaláwo restricted archives inside `web/src/data/` or `web/public/`. Layer 4 must live strictly behind authenticated signed URLs / API endpoints.
2. **Custodian Attribution Schema Readiness (Zero Future Migration)**:
   - Keep `playableAudioIndex.json` backward-compatible today, and reserve an optional `custodian_id` field on each stem in `audio_links[]` referencing a declarative `custodians_registry.json` (`custodian_id -> { name, lineage, consent_license, royalty_tier }`). Displays elder attribution on the 99% Free Hearth today and plugs directly into Layer 4's institutional royalty ledger later.
3. **Immutable-ID Deep-Linking**:
   - Future deep-links (`/entity/:id` or `?id=...`) must resolve strictly on immutable ASCII `entity.id` (never diacritized titles that mutate during orthography refinement), paired with Netlify SPA fallback (`/* /index.html 200`).
4. **Purge Hardcoded Dev Key (`SearchTab.jsx:87`)**:
   - Removing `'agba_studio_dev_key_2026'` eliminates a direct contradiction with Layer 4's real institutional API-key security model.

---

## 3. Drawer Sequencing Check (Zero Cross-Drawer Bleed)

- **Drawer A (`Ọlọ́yè Àgbẹ̀dẹ` — `web/src/` ONLY)**: Execute deletions above, Brand Crest polish, Binary A/B UI + 5-State Mutual Exclusion, `MultiVoiceAcousticPlayer.jsx` pause/resume fix, and `localRankedSearch.js` regex-hoist + zero-hit fix. **Zero edits** to `api/data/`, `web/src/data/`, or `scripts/qa/`. Verify `ui_contract.py` + `npm run build` (`< 1.5 s`) immediately after.
- **Drawer B (`Ọlọ́yè Sùúrù` — `scripts/qa/` & `scripts/data/qa_rules/` ONLY)**: Upgrade 8-Gate Data-Blind QA to **v2** (skeleton-match canonical orthography lock + `deprecated_terms_map`, every `.py` `< 250 LOC`). Run to capture honest TDD RED baseline before Wave 2.
- **Drawer C (`Ọlọ́yè Àrọ̀kìn` — `scripts/data/batches/` + lean runner + dual corpora ONLY)**: Execute Category 2 Wave 2 Purification (declarative JSON + atomic `os.replace()` dual-corpora SHA-256 lockstep), then certify 100% GREEN against Sùúrù's QA v2 + `bash scripts/review.sh HEAD`.
- **Layer 5 Release**: `dev` $\to$ Netlify Deploy Preview on real iOS/Android phones $\to$ explicit royal merge to `main`.

---

## 4. Extra Adversarial Debt-Prevention Insights

1. **Future 3G Mobile Boot (PWA $\to$ Capacitor)**: `dist/assets/index.js` is currently `14.4 MB` raw (`2.84 MB` gzip) due to synchronous corpus bundling. Before PWA/Capacitor launch, load the corpus via cached async `fetch()` + Service Worker so First Contentful Paint stays `< 0.5 s` on 3G while search stays `< 5 ms`.
2. **Real-Phone Preview Smoke Gate**: Before merging `dev -> main`, test 4 things on Netlify Preview: (a) iOS Safari audio play/pause/resume, (b) 5-State Mutual Exclusion (no Fork + stale Bento overlap), (c) bare-ASCII `"oko"` / `"asipa"` / `"onitire"` `< 5 ms` hits, (d) zero React console warnings.

---

*Òye ni ìmọ́lẹ̀ tó ń rí ìdí ọ̀rọ̀ — Delete Bloat First, Keep Layers Physically Pure, Scale for Eons. Sùúrù l’èrè!*

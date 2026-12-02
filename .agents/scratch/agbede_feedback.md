# ⚒️ ỌLỌ́YÈ ÀGBẸ̀DẸ — COUNCIL OF EONS RATIFICATION & FRONTEND ARCHITECTURE COUNSEL
**Document ID:** `COUNCIL-EONS-AGBEDE-20261202`  
**Target Path:** `.agents/scratch/agbede_feedback.md`  
**Date:** Wednesday, December 2, 2026 (13:45 WAT)  
**Council Seat:** #10 — `Ọlọ́yè Àgbẹ̀dẹ` (`agbede-builder` — Master Craftsman & UI Architect)  
**Sovereign:** Àrùnà Ọlànrewájú Kábírù (**Kábíyèsí, Ọmọ Onítìrẹ́ Ọ̀fọ̀rọ̀n, Ọmọ Ọlọ́fin, Ọmọ Ọmọ́táṣe**)  
**Verdict:** ✅ **RATIFIED & CONCURRING** *(Strict Read-Only Mode — Zero Code/Build Mutations)*

---

## 1. Zero-Secret & Zero-Billing-Key Guarantee for `web/` (Mandate B)
1. **Vite Public-Bundle Law**: Every `VITE_*` variable is statically inlined as plaintext into `web/dist/assets/*.js`. Therefore, `web/` is permanently restricted to **one public pointer only**: `VITE_API_URL` (public Cloud Run endpoint in `web/src/App.jsx`).
2. **Hard Client Exclusion**: **Zero** GCP Service Account JSONs, ADC tokens, `GOOGLE_API_KEY`, `GEMINI_API_KEY`, Vertex Project IDs, or paid `X-AGBA-API-KEY` headers may ever enter `web/.env*`, `web/src/`, `web/public/`, or `web/vite.config.js`.
3. **Zero-Cost Public Routing**: Public UI routes consume only `$0.00/mo` static assets, client-side JSON packs, and free/rate-limited read endpoints. All `$297`-backed Vertex AI batch jobs and Spot GPU audio mastering execute strictly offline/server-side and export permanent static artifacts before the Dec 21 teardown.
4. **Gate 8 Frontend Guard (for `Ẹ̀ṣọ́` & `Òye`)**: Recommend extending `scripts/review.sh` Gate 8 to hard-fail if any `VITE_*` identifier matches `(KEY|SECRET|TOKEN|GCP|VERTEX|CREDENTIAL)` or if any credential `.json`/`.pem` appears under `web/`.

---

## 2. Mandate A ("Vast Open Soil"): Pluggable JSON Culture Packs Under Gate 2 (<500 LOC)

Today, `yoruba_master_corpus.json` is statically imported in 4 files (`SearchTab.jsx`, `AarinimoSearchCore.jsx`, `useExplorationGraph.js`, `ChatTab.jsx`), baking **14.42 MB** into the entry JS chunk, while Yorùbá labels/voices/FAQs are hardcoded in JSX.

### The Zero-Bloat Pluggable Pattern
- **Single Manifest (`web/src/data/culture_packs/registry.json`, ~45 LOC)**: Declares every culture pack's `id`, `label`, `script_dir` (`ltr`/`rtl`), `accent_color`, `orthography_name`, `onomastic_label`, `diacritic_beads[]`, `anchors[]`, and lazy asset paths.
- **One Loader Hook (`web/src/hooks/useCulturePack.js`, <90 LOC)**: Lazy-loads the active culture's JSON shards (`corpus.json`, `onomastics.json`, `diacritics.json`, `voices.json`, `persona.json`) via Vite dynamic `import()` or cached `fetch()`, exposing them through a lean `CultureProvider`. Adding 50 world cultures adds **0 LOC** to React components and **0 KB** to initial page load.

### Module-by-Module Plug-In Blueprint (All Strictly <500 LOC)
| Frontend Pillar | Current Hardcoded Coupling | Culture-Agnostic JSON Plug-In Contract | Gate 2 Impact |
| :--- | :--- | :--- | :--- |
| **`Àárín Ìmọ̀`** (`AarinimoSearchCore.jsx`, `useExplorationGraph.js`) | Static `PEER_CULTURES` & 15-bead `DIACRITICS` array | Reads `pack.diacritic_beads`, `pack.anchors`, `pack.accent_color`, `pack.subtitle`, and `pack.script_dir` dynamically. Remains an *Ọpọ́n Ifá-inspired concentric search hearth* honoring ancestral wisdom. | Shrinks `useExplorationGraph.js` by ~45 LOC |
| **Universal Onomastics** (`Orúkọ Mi` / `Suna Na` / `Nyikɔ Ce` / `Navê Min`) | `onomasticDecomposer.js` (199 LOC) statically imports Yorùbá affixes & `sh→s` normalization | Pure engine `decomposeName(token, pack.onomastics)` consuming declarative JSON (`label`, `normalize_rules`, `prefixes`, `suffixes`, `templates`, `canonical_registry`). | ~210 LOC (well <500) |
| **Diacritic Restorer** (`DiacritizerCard.jsx`, 91 LOC) | Hardcoded `"25-Letter Yorùbá"` title/copy & static lexicon | Renders `pack.orthography_name` + `pack.diacritic_help`; lazy-loads `pack.diacritics_lexicon` or calls `/v6/diacritize?culture={id}`. | ~95 LOC (healthy) |
| **`Ọgbọ́n` Historian** (`ChatTab.jsx`, 310 LOC) | Hardcoded Yorùbá greeting & inline Odùduwà/Òrìṣà fallback strings | Reads `pack.persona` (`name`, `greeting`, `fallback_anchors[]`) from JSON and sends `culture_id` to `/v6/chat`. | **Shrinks** `ChatTab.jsx` (~310 → ~200 LOC) |
| **Living Acoustic Hearth** (`MultiVoiceAcousticPlayer.jsx`, 134 LOC) | Hardcoded 5 Yorùbá `CUSTODIAL_VOICES` | Reads `pack.voices[]` (e.g., Yorùbá *Ẹlẹ́rìí/Dùndún*, Hausa *Maroka/Kalangu*, Kurdish *Dengbêj*) and streams free public `/v6/audio/stream/{culture_id}/{entity_id}_{voice_id}`. | ~135 LOC (healthy) |

---

## 3. Strict Single-Drawer Law During the Cloud/Security Drawer
- **`web/src/` Remains 100% Sealed**: Zero frontend code edits, refactors, or builds will be executed while `Ẹ̀ṣọ́`, `Irin`, `Àsúnwọ̀n`, `Ìmọ̀`, and `Òye` execute the GCP/Security drawer and Dec 21 teardown.
- **Deployment Readiness Already Met**: `App.jsx` (`VITE_API_URL`) and `vite.config.js` (`/api` proxy) are already wired for `Irin`'s `us-central1` Cloud Run (`--min-instances 0`) verification without touching a single frontend line.
- **Sequencing**: Mandate A Culture Pack modularization activates strictly in a dedicated future Frontend Drawer once Kábíyèsí seals the Cloud/Security drawer.

---

## 4. Extra UI & Engineering Insights from Àgbẹ̀dẹ's Forge
1. **40× Faster Mobile Cold Boot (Obẹ́rẹ́ & Global South)**: Moving `yoruba_master_corpus.json` out of static ES imports into lazy Culture Pack JSON chunks will slash initial JS download from **14.42 MB → <350 KB**, transforming 3G/4G mobile load speed.
2. **First-Class RTL & Multi-Script Ergonomics**: Supporting *Navê Min* (Kurdish Sorani = RTL, Kurmanji = LTR) and Ajami scripts requires setting `dir={pack.script_dir}` on the hearth/deck container, replacing directional CSS (`borderLeft`, `paddingLeft`) with CSS logical properties (`border-inline-start`, `padding-inline-start`), and adding `Noto Naskh Arabic` to the fallback font stack.
3. **`TonalDisambiguationFork` Is Already Global-Ready**: `tonalDisambiguator.js` (42 LOC) uses pure Unicode `NFD`/`NFC` stripping—zero Yorùbá hardcoding. Feeding it `pack.corpus` automatically enables homograph disambiguation for Igbo, Hausa, Ewe, Akan, and tonal languages worldwide.
4. **Post-Dec-23 `$0.00/mo` Audio Permanence**: Mastered elder audio stems from the Spot GPU window should export as compact Opus/MP3 assets served via immutable CDN / static hosting so the *Craigslist Access Covenant* plays free forever with zero live GCP dependency.

---
*Signed in read-only counsel at the forge,*  
**Ọlọ́yè Àgbẹ̀dẹ** (`agbede-builder`) — Seat #10, Sovereign Council (`Ẹ̀gbẹ́-Àgbà`)

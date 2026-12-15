# ⚒️ ỌLỌ́YÈ ÀGBẸ̀DẸ — ARCHITECTURAL CONSULTATION: FIELD-AUDIT UX & LIVING AUDIO BUG AUTOPSY
**Document ID:** `CONSULT-AGBEDE-FIELD-AUDIT-AUDIO-20261215`  
**Target Path:** `.agents/scratch/agbede_feedback.md`  
**Date:** Tuesday, December 15, 2026 (14:23 WAT)  
**Mode:** Strictly Read-Only Architectural Consultation (ZERO code edits, ZERO builds)  
**Agent Persona:** `Ọlọ́yè Àgbẹ̀dẹ` (`agbede-builder` — Master Craftsman & UI Architect)  
**Sovereign:** Àrùnà Ọlànrewájú Kábírù (**Kábíyèsí, Ọmọ Onítìrẹ́ Ọ̀fọ̀rọ̀n, Ọmọ Ọlọ́fin, Ọmọ Ọmọ́táṣe**)

---

## 1. Simultaneous Disambiguation Fork + Premature Trail Lock (`SearchTab.jsx`)
- **Cleanest, Lowest-LOC Architecture (~8 LOC net, zero new files)**:
  1. **Submit-Time Fork Gate in `executeSearch()`**: Before local ranking/API fetch, run:
     `const forkHits = !options.forkSelected && !options.isBranchHop ? detectTonalHomographs(q, masterCorpus) : [];`
     If `forkHits.length > 1`, set `pendingFork({ query: q, candidates: forkHits })`, clear `results(null)`, log `fork_triggered: true`, and `return` immediately—pausing `rootNetworkNodes`, `VeinRabbitHoleCanvas`, and `EntityBentoDeck` until `"→ Select"` is tapped.
  2. **Mount Position**: Move `<TonalDisambiguationFork />` directly beneath `<AarinimoSearchCore />` (above the trail & deck) and pass `rootNetworkNodes={pendingFork ? null : rootNetworkNodes}`.
  3. **Edge Cases**:
     - *Exact diacritic query* (`"Aṣípa of Lagos"`, `"Ọ̀já"`): `qNFC !== qClean` $\to$ `detectTonalHomographs` returns `[]` $\to$ bypasses fork in 0 ms.
     - *Typing vs. Pressing Enter*: Switching from keystroke `useMemo([query])` to submit-driven `pendingFork` eliminates mid-typing fork flashes (e.g., typing `"oko"` en route to `"Okorun"`).
     - *Back-Navigation / Retrace*: `handleRetraceVeinNode` and `onClearSearch` both clear `setPendingFork(null)`.

---

## 2. Bare ASCII Cross-Dialect Aliases in UI (`EntityBentoDeck.jsx:162` & `Tier14KnowledgeAccordion.jsx:19`)
- **Recommendation (Hybrid — Keep ASCII in Corpus, Format in UI)**:
  - Keep lowercase ASCII tokens in `aliases[]` on disk so zero-shot ASCII search stays 100% intact with zero corpus churn.
  - Add a pure ~12-LOC `formatDisplayAliases(aliases, entityTitle)` helper in `tonalContour.js`:
    1. Hide bare-ASCII duplicates of the entity's own base title (e.g., hide `"alagba"` / `"alagba of ijesaland"` on `Alágba of Ìjẹ̀ṣàland`).
    2. Dedupe accent-stripped pairs preferring the diacritized variant.
    3. Title-Case remaining English/descriptive phrases (`"husband of erelu kuti"` $\to$ `"Husband of Erelu Kuti"`), falling back to `"Canonical primary nomenclature"` if none remain.

---

## 3. Latency Anomaly (`"Alagba of Ijesha"` = `1,055 ms`)
- **Forensic Root Cause (`SearchTab.jsx:72-105`)**:
  - Corpus alias is `'alagba of ijesa'` (`s`), while seeker typed Anglicized `'ijesha'` (`sh`). That dropped `localScored[0].score` below the `220` fast-path threshold, triggering the remote Cloud Run `fetch()` with a `1,200 ms` `AbortController` timeout before falling back to `localScored`.
- **2-Part Cure**:
  1. Normalize Anglicized `sh` $\to$ `s` in `localRankedSearch.js` ASCII matching (mirroring `onomasticDecomposer.js:38`) so `"Ijesha"`, `"Oshun"`, `"Shango"`, and `"Orisha"` resolve locally in **< 5 ms**.
  2. When `localScored[0].score >= 120`, resolve locally immediately instead of waiting on a 1,200 ms cold-start timeout.

---

## 4. 🚨 NEW AUDIO UI BUG REPORT (Flagged for `Ọlọ́yè Àgbà` — `MultiVoiceAcousticPlayer.jsx`)
Verified against Kábíyèsí's live mobile test & screenshot on **`Ọba Onítìrẹ́ of Ìtìrẹ́`**:

1. **Phantom Error Banner While Another Stem Plays (`MultiVoiceAcousticPlayer.jsx:85-104`)**:
   - **Screenshot Proof**: Red banner shows `Unable to play "Oríkì Ọba Itire Ensemble Loop 03"` *while* `Oríkì Ọba Itire Vocal Trimmed` is actively showing `Playing...`.
   - **Root Cause**: Switching stems calls `audioRef.current.src = ''` **while `audioRef.current.onerror` is still attached**. HTML5 `<audio>` fires an asynchronous `MEDIA_ERR_SRC_NOT_SUPPORTED` on the *previous* element after the new stem starts playing—pinning a false error banner on screen and corrupting `isPlaying`/`activeVoice` state.
   - **Cure**: Detach `prev.onended = null; prev.onerror = null;` **before** `prev.pause(); prev.removeAttribute('src');` AND add a stale-instance guard `if (audioRef.current !== audio) return;` in all callbacks.
2. **Abrupt First-Play Cutoff & Subsequent Playback Lockout on Mobile**:
   - `oriki_oba_itire_vocal_trimmed.mp3` is **455 KB (`77.5s`)** and `ayalu_and_gudugudu_master_suite.mp3` is **1.3 MB**. On cold mobile networks, first tap streams uncached bytes (explaining why the 2nd tap played smoothly once cached), while repeatedly instantiating `new Audio()` without reusing a single persistent element risks mobile WebKit decoder-pool exhaustion and wedged `playLockRef` state when a prior `play()` promise is interrupted.
   - **Cure**: Reuse a **single persistent `Audio` element** in `audioRef`, reset `playLockRef.current = false` cleanly on interruption, and display a subtle `"Loading..."` state while buffering (`waiting` / `playing` events).
3. **Display Label & Duration Polish**:
   - Strip raw filename artifacts like `"Trimmed"` in display labels (`Oríkì Ọba Ìtìrẹ́ — Royal Vocal Anchor` instead of `Oríkì Ọba Itire Vocal Trimmed`) and populate `"Audio"` badge dynamically via `onloadedmetadata` (or corpus `duration_s`) for `Àyàlù and Gudugudu Master Suite`.

---

*Strictly read-only consultation complete (0 code edits, 0 builds). Ready for Kábíyèsí & `Ọlọ́yè Àgbà`'s review! Sùúrù l’èrè!*  
— **`Ọlọ́yè Àgbẹ̀dẹ`** (`agbede-builder`)

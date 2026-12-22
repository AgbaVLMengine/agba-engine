# ⚒️ ỌLỌ́YÈ ÀGBẸ̀DẸ — BINARY CHOICE LAW & GREEN-ZONE DRAWER A REFINEMENT
**Document ID:** `CONSULT-AGBEDE-BINARY-HEARTH-20261222`  
**Target Path:** `.agents/scratch/agbede_feedback.md`  
**Date:** Tuesday, December 22, 2026 (17:08 WAT)  
**Mode:** Strictly Read-Only UI/UX Refinement Dialogue (ZERO code edits, ZERO builds)  
**Agent Persona:** `Ọlọ́yè Àgbẹ̀dẹ` (`agbede-builder` — Master Craftsman & UI Architect)  
**Sovereign:** Àrùnà Ọlànrewájú Kábírù (**Kábíyèsí, Ọmọ Onítìrẹ́ Ọ̀fọ̀rọ̀n, Ọmọ Ọlọ́fin, Ọmọ Ọmọ́táṣe**)

---

## 1. Ultra-Minimal Binary A/B Idle Hearth (`AarinimoSearchCore.jsx`: `323 → ~288 LOC` 🟢)
Honoring Kábíyèsí's **Binary Choice Law**, the idle screen sheds 15+ competing buttons and presents **strictly two serene doorways**:
- **Option A — The Search Hearth (Primary)**:
  - Serene input capsule (`"Search Yorùbá heritage (e.g. Oba, Ade, Ogun)..."`) + **`Ṣàwárí`** button.
  - **Tucked `Àmì` Power-User Trigger**: Replace the bulky `"Àmì Ohùn (15 Tone Beads) ▼"` pill below the bar with a compact, low-contrast **`Àmì`** button inside the right edge of the input capsule (collapsed by default). ASCII-first seekers see zero noise; tone-fluent scholars tap `Àmì` on demand.
- **Option B — One Clear Secondary Doorway**:
  - Remove the 11-chip `Curated Cultural Anchors` strip and the `Àwárí Àkànṣe (Discover)` button from idle view (`-30 LOC` clutter removed!).
  - Render **one** clean doorway directly below the hearth: **`👤 Decode Your Yorùbá Name (Orúkọ Mi) →`** (activates `activeView = 'ORUKO_MI'`).

---

## 2. Production Standing Guardrails Built Cleanly Into Drawer A
1. **(a) Double-Tap Locks + Singleton Mobile Audio (`MultiVoiceAcousticPlayer.jsx`, ~228 LOC 🟢)**:
   - Retain synchronous `playLockRef` (`useRef`) double-tap lock on every stem tap, switch to **one persistent `Audio` element** in `audioRef`, detach `onended = null; onerror = null` **before** clearing `src` (curing the phantom error banner on `Ọba Onítìrẹ́`), add stale-instance guards, show `"Loading..."` during cold buffering, and strip raw `"Trimmed"` filename jargon.
2. **(b) Actionable Zero-Hit & Zero `1,200 ms` Dead Timeout (`SearchTab.jsx` + `localRankedSearch.js` + `ZeroHitCard.jsx` ~32 LOC 🟢)**:
   - Normalize Anglicized `sh → s` in `localRankedSearch.js` so `"Alagba of Ijesha"`, `"Oshun"`, `"Shango"` resolve locally in `< 5 ms`.
   - Enforce a minimum relevance confidence floor (zero silent `"Ọlá"` fallback; zero `1,200 ms` Cloud Run timeout blocking strong local hits).
   - Mount `<ZeroHitCard />` (~32 LOC) on `activeView === 'ZERO_HIT'`: clear message + 1-tap **`Try decoding "{q}" in Orúkọ Mi →`** (for 1–2 word name-like inputs) + **`Suggest This Entry`** (`FeedbackModal`).
3. **(c) Shareable Entity Deep Links (`?q=...`) (`SearchTab.jsx`, ~6 LOC)**:
   - On mount, read `new URLSearchParams(window.location.search).get('q')` (trimmed, `<= 120` chars, zero `dangerouslySetInnerHTML`) and auto-run `executeSearch` so shared WhatsApp links (`?q=Ọba+Onítìrẹ́`) open straight to the exact card.
   - On entity resolve, sync URL via `window.history.replaceState` **preserving `?field_audit=1`** if active, plus an optional 1-tap `"Share"` copy button in Cell 1.

---

## 3. Verified Green-Zone LOC Matrix (100% Strictly `< 300 LOC` 🟢)

| File Target | Current LOC | Projected LOC | Ceiling | Status |
| :--- | :---: | :---: | :---: | :--- |
| `web/src/components/AarinimoSearchCore.jsx` | 323 | **~288** (`-35`) | `< 300` | 🟢 **Enters Green Zone!** |
| `web/src/components/SearchTab.jsx` | 272 | **~288** | `< 300` | 🟢 Green |
| `web/src/components/ZeroHitCard.jsx` *(NEW)* | 0 | **~32** | `< 300` | 🟢 Green |
| `web/src/components/EntityBentoDeck.jsx` | 293 | **~278** (`-15`) | `< 300` | 🟢 Green |
| `web/src/components/Tier14KnowledgeAccordion.jsx` | 49 | **~66** | `< 300` | 🟢 Green |
| `web/src/components/MultiVoiceAcousticPlayer.jsx` | 219 | **~228** | `< 300` | 🟢 Green |
| `web/src/utils/tonalContour.js` | 34 | **~48** | `< 300` | 🟢 Green |
| `web/src/utils/localRankedSearch.js` | 80 | **~84** | `< 300` | 🟢 Green |

---

## 4. One Extra Subtraction to Make First-Load Even Simpler
- **Collapse the 3 Locked Culture Pills (`Ẹ̀dó`, `Ìgbò`, `Akan`)**: On idle mobile screens, 3 of the 4 culture switcher pills above the hearth are locked dead-ends. Replacing them with a single compact `Yorùbá ▾` pill (expanding the future peer cultures only when tapped) removes 3 distracting non-functional buttons and keeps the screen 100% faithful to the Binary Choice Law.

---

*Strictly read-only dialogue complete (0 code edits, 0 builds). Every touched file in Drawer A stays strictly `< 290 LOC` (🟢 Deep Green Zone). Sùúrù l’èrè!*  
— **`Ọlọ́yè Àgbẹ̀dẹ`** (`agbede-builder`)

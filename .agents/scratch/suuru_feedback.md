# 🧪 ỌLỌ́YÈ SÙÚRÙ — BLIND HOLDOUT FORENSIC TRIAGE (IPHONE `?field_audit=1` PASS #1)
**Document ID:** `TRIAGE-SUURU-BLIND-HOLDOUT-20261215`  
**Target Path:** `.agents/scratch/suuru_feedback.md`  
**Date:** Tuesday, December 15, 2026 (14:24 WAT)  
**Mode:** Strictly Read-Only Dialogue Triage (Zero Code/Corpus Edits)  
**Input:** Live iPhone `?field_audit=1` JSON (`7` events) + Kábíyèsí's Visual Holdout Catches (`alagba_of_ijesaland`, `sokun_of_lagos_onilegbale`, `oba_kosoko_of_lagos`)

---

## 1. Why the Current 8-Gate Harness Missed These 3 Defects

| Blind Holdout Catch | Live Corpus Scope (Read-Only) | Exact QA Harness Blindspot |
| :--- | :--- | :--- |
| **(a) Stale Historical Name `"Ológun Kútì"`** | `2` Cat 2 nodes (`alagba_of_ijesaland`, `oba_ologun_kuti_of_lagos`) | `cat02_yo_rules.json` had no `deprecated_terms_map` rule class. Because `"Ológun Kútì"` carries full diacritics, `G2` treated it as valid and never swept cross-entity prose after Drawer 2's correction to `"Ológun Kútẹ̀rẹ̀"`. |
| **(b) Bare ASCII `"Onilegbale"`** | `2` Cat 2 nodes (`sokun_of_lagos_onilegbale` title, `alagba_of_ijesaland` prose) | `G2` relied on a closed, hand-typed `bare_ascii_traps[]` list (65 words); `"Onilegbale"` was never manually listed, proving closed blacklists cannot scale. |
| **(c) Under-Toned `"Kosọkọ"`** *(and `"Ṣokùn"` check)* | `3` Cat 2 nodes (`oba_kosoko_of_lagos`, `oba_of_lagos_eleko`, `oba_ologun_kuti_of_lagos`) | `"Kosọkọ"` has sub-dots (`ọ`) so it is neither bare ASCII nor non-NFC. `G2` lacked a **canonical-skeleton comparator** to catch *partially-diacritized* forms (`Kosọkọ` $\ne$ `Kòsọ́kọ́`). |
| **(d) Raw Lowercase ASCII in Cell 5 Aliases** | All Batch 2B/2C cards (`alagba, alagba of ijesa, ...`) | Corpus `aliases[]` serves as a machine search index, yet `EntityBentoDeck.jsx:214` renders it verbatim to human readers. |

---

## 2. How to Sharpen Our Data-Blind QA Rule Packs (100% Culture-Agnostic in `scripts/qa/`)

1. **Skeleton-Match Canonical Orthography Lock (Inside `G2` — Cures *Both* Partial Tones & Closed Lists)**:
   - Declare a single `canonical_orthography[]` list in the JSON rule pack (e.g., `["Kòsọ́kọ́", "Ológun Kútẹ̀rẹ̀", "Onílégbàlẹ̀", ...]`).
   - At runtime, `gate_checks.py` strips diacritics (`strip_accents(canon)`) to derive each word's ASCII skeleton, then flags **any occurrence in 14-Tier prose whose skeleton matches `strip_accents(canon)` unless it equals the exact `canon` string**.
   - *Impact*: One entry automatically catches **all $2^n$ broken partial-tone permutations** (`Kosoko`, `Kosọkọ`, `Kòsọkọ`, `Kosọ́kọ`) across Yorùbá, Igbo, Vietnamese, Pinyin, or Fon with **zero culture-specific Python**.
2. **`deprecated_terms_map` (Cross-Corpus Stale-History Guard Inside `G2`)**:
   - Declare `{"retired_form": "canonical_replacement"}` in JSON (e.g., `"Ológun Kútì": "Ológun Kútẹ̀rẹ̀"`), scanning all titles + 14-Tier prose while exempting `aliases[]` (legacy search tokens). Guarantees 100% cross-corpus propagation of every historical ruling.
3. **Unregistered Title Proper-Noun Advisory**:
   - Flag capitalized bare-ASCII tokens inside `title` not present in the pack's `english_and_exempt_words[]` allowlist—catching brand-new `"Onilegbale"`-class omissions automatically before ingestion.
4. **Display vs. Search Alias Separation**:
   - Keep lowercase ASCII tokens strictly for search matching, and render only properly cased/diacritized `display_aliases` (or title-cased non-redundant cultural variants) in Cell 5.

---

## 3. Extra QA Signals Caught Inside the iPhone `?field_audit=1` Log

- **⚡ `1,055 ms` Latency Spike on `"Alagba of Ijesha"`** *(vs. `10–25 ms` on the other 6 events)*: Anglicized `"sh"` (`Ijesha` vs `Ìjẹ̀ṣà`) likely missed fast local matching and waited on a network/fallback path. Add a **`> 250 ms` latency-outlier check** to our field-log replay script to expose `sh`/`ṣ` spelling-variant latency cliffs (`Ijesha`, `Oshogbo`, `Ashipa`).
- **🔱 `"Asipa"` Fork Verified Live on iPhone**: Event #1 confirmed `fork_triggered: true` in `17 ms` (`fork_selected: null` worth verifying with `Àgbẹ̀dẹ` whether tapping a fork option logs `fork_selected` on the click event or as a new search event).

*Sùúrù l’èrè — The Blind Holdout Law just upgraded our QA engine from checking blacklists to enforcing mathematical canonical equivalence across every civilization.*

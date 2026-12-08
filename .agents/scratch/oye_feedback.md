# 🛡️ ỌLỌ́YÈ ÒYE: PRE-BUILD CODE AUDIT — DRAWER 1 (8-GATE DATA-BLIND QA HARNESS)
**Document ID:** `PRE-BUILD-OYE-DRAWER1-QA-HARNESS-20261208`  
**Target Path:** `.agents/scratch/oye_feedback.md`  
**Date:** Tuesday, December 8, 2026 (13:43 WAT)  
**Mode:** Strictly Read-Only Pre-Build Check (Zero Code/Config Mutations)  
**Agent Persona:** `Ọlọ́yè Òye` (`oye-auditor` — Adversarial Code Audit & Industry Standards Enforcer)  
**Lead Architect & Sovereign:** Àrùnà Ọlànrewájú Kábírù (**Kábíyèsí, Ọmọ Onítìrẹ́ Ọ̀fọ̀rọ̀n, Ọmọ Ọlọ́fin, Ọmọ Ọmọ́táṣe**)  
**Target Scope:** `scripts/qa/run_corpus_quality_gates.py` + `scripts/data/qa_rules/cat02_yo_rules.json` (`Ọlọ́yè Sùúrù`)

---

## Pre-Build Verdict: 🟢 **CLEARED TO BUILD (WITH 4 SURGICAL ARCHITECTURAL GUARDRAILS)**

---

## 1. Modularity Split (`< 250 LOC` Ceiling — Sacred Palace Orchard Doctrine)

**Recommendation: Split cleanly on Day 1** (mirroring the proven `scripts/forensics/` drawer):
- Packing 8 distinct gates + CLI parsing + JSON rule loading + JSX contract parsing + reporting into one file will land around ~280–340 LOC immediately—pushing it toward Gate 2's **350-LOC Yellow Watchlist** before a second culture pack is ever added.
- **Recommended 2-File (+ Optional Helper) Layout** (Python stdlib only, zero external `pip` deps):
  1. **`scripts/qa/run_corpus_quality_gates.py` ($\le 120$ LOC)**: Pure CLI coordinator (`argparse`, loads `--rules` & `--corpus`, invokes registered gates, prints summary + optional `--json-out`, exits `0`/`1`).
  2. **`scripts/qa/gate_checks.py` ($\le 200$ LOC)**: Pure, stateless gate functions (`check_g1_slice_parity` … `check_g8_alias_collisions`) accepting `(entities, rules, ui_contract)` and returning structured `Finding` records. Zero CLI/file I/O side effects; trivially extensible to Edo/Igbo/Akan or Categories 3–17 with **0 coordinator edits**. *(If `gate_checks.py` ever approaches 250 LOC later, split cleanly into `gate_checks_schema.py` + `gate_checks_linguistics.py`.)*
  3. **`scripts/qa/ui_contract.py` ($\le 70$ LOC, optional)**: Isolates static JSX contract extraction (`EntityBentoDeck.jsx`, `SearchTab.jsx`, `AkosileProvenanceDrawer.jsx`) so future AST or JSON-contract upgrades touch zero gate logic.

---

## 2. Static JSX Parsing Fragility (G1 & G4 in `EntityBentoDeck.jsx`)

Forensic inspection of live [`web/src/components/EntityBentoDeck.jsx`](file:///home/aruna_olanrewaju/agba-engine/web/src/components/EntityBentoDeck.jsx) exposed **5 concrete regex traps**:

1. **Duplicate `.slice(...)` Trap (G1)**: `EntityBentoDeck.jsx` has **two** `.slice()` calls — line 230 (`relatedMatches.slice(0, 5)`) and line 339 (`(...description...).slice(0, 100)`). **Never** match bare `.slice(0, N)`. Anchor strictly to `relatedMatches`:
   `r"\brelatedMatches\s*\??\.\s*slice\(\s*(?:0\s*,\s*)?(\d+|[A-Z_][A-Z0-9_]*)\s*\)"` *(also tolerating `(relatedMatches || []).slice(...)` and multi-line whitespace)*.
2. **Commented-Out Code Trap (G1 & G4)**: Always strip JS `/* ... */` and `// ...` comments **before** running regexes so a commented `// relatedMatches.slice(0, 5)` never fools G1.
3. **Uncapped `.map()` Refactor Safety (G1)**: If Drawer 3 removes `.slice(0, 5)` so Cell 6 renders all `relatedMatches` directly (relying on `SearchTab.jsx`'s resolver limit), G1 must **not** crash or assume `0`: if `.slice(...)` is absent but `relatedMatches.map(` is present, inherit `SearchTab.jsx`'s `resolveKnowledgeGraphRelatives(..., K)` limit; **fail closed** (`UI_CONTRACT_PARSE_ERROR`) only if `relatedMatches` isn't referenced at all.
4. **Intermediate-Variable & Multi-Fallback Trap (G4)**:
   - Line 34 reads `topMatch.details?.etymology_and_philosophy` into `etymologyText` **above** `tier14Items` (scanning only inside `tier14Items = [...]` would miss it!).
   - Line 50 chains two keys on one line (`topMatch.details?.curatorial_and_ethical_guidelines || topMatch.details?.media_production_notes`), and future code may use `??` or bracket notation `details['...']`.
   - **Fix**: Scan the entire comment-stripped JSX file(s) declared in `rules["ui_consumer_files"]` with:
     `r"\bdetails\??(?:\.([a-zA-Z_][a-zA-Z0-9_]*)|\[\s*['\"]([a-zA-Z_][a-zA-Z0-9_]*)['\"]\s*\])"`
     and collect all matched keys into a `set[str]`.
5. **Fail-Closed Parse Guard (G4)**: Assert `len(extracted_keys) >= 8` on `EntityBentoDeck.jsx`. If a future refactor switches to object destructuring (`const { curatorial_guidelines } = topMatch.details`), G4 fails loudly with `UI_CONTRACT_PARSE_ERROR` instead of silently passing with an empty key set.

---

## 3. Gate 2 & `scripts/review.sh` Compatibility Guardrails

1. **Zero Data in `.py` (Gate 2 AST Heuristic, `review.sh:57-69`)**: `review.sh` flags any Python `list`/`dict`/`set`/`tuple` spanning `> 50 lines` outside `scripts/legacy_seeds/` or `scripts/fixtures/`. Keep **100%** of bare-ASCII tone lexicons, tier minimums, neutrality patterns, and UI consumer paths inside `scripts/data/qa_rules/cat02_yo_rules.json` (zero static tables in `scripts/qa/*.py`).
2. **CRITICAL CATCH — Gate 9 Line-Level False-Positive Collision (`review.sh:234-241`)**:
   - `scripts/review.sh` Gate 9 scans all changed files (including `.json` under `scripts/data/qa_rules/`) for `digital\s+ọ?pọ́n` and `(husband and father|...)` unless an allow-context word (`never|banned|prohibit|rule|invariant|exclude`) appears **on the exact same line**.
   - **Guardrail**: If `cat02_yo_rules.json` ever includes any Gate 9 phrase in G7, wrap each rule as a single-line object carrying `"rule": "prohibit_..."` on that same line—or keep G7 strictly focused on corpus neutrality/engine self-reference patterns (`Àgbà Engine`, `canonical heritage matrix`, `honoring Kábíyèsí`) so Gate 9 never false-positives.
3. **Gate 8 Hygiene**: Keep test/example strings in `scripts/qa/` and `qa_rules/` clear of secret-shaped prefixes (`AIzaSy...`, `ghp_...`, `BEGIN ... PRIVATE KEY`).
4. **CWD-Independent Execution**: Add `scripts/qa/__init__.py` (or resolve `REPO_ROOT = Path(__file__).resolve().parents[2]`) so `python3 scripts/qa/run_corpus_quality_gates.py` works cleanly from any directory.

---

## 4. Extra Code-Audit Insights (Efficiency & Future-Proofing)

1. **NFC-First Single-Pass Compiled Regex for G2 (Diacritics Linter)**:
   - Normalize every text field via `unicodedata.normalize("NFC", text)` **before** matching (prevents NFD combining-mark word-boundary misfires).
   - Compile one sorted alternation regex `re.compile(r"(?<!\w)(" + "|".join(...) + r")(?!\w)")` instead of looping $N$ patterns $\times$ 14 fields $\times$ 1,422 entities (10–30x faster and avoids substring collisions). Drive `exempt_fields` (e.g., `provenance_and_citations`, `id`, `source_url`) declaratively from `cat02_yo_rules.json`.
2. **TDD-Friendly CLI Contract**: Support `--rules`, `--corpus`, `--mirror-corpus` (optional SHA-256 parity check without hardcoding filenames), `--category`, `--json-out`, and `--report-only` (exit `0` during baseline RED capture vs. default strict exit `1` for Drawer 2+ certification).
3. **Rule Schema Versioning**: Include `"schema_version": "1.0"` and `"culture_iso": "yo"` at the top of `cat02_yo_rules.json` so future Culture Packs (`cat03_yo_rules.json`, `cat01_bin_rules.json`) share one immutable contract.
4. **Out-of-Scope Hygiene Note (For `Agbálẹ̀` Later)**: Spotted an empty `0`-byte `scripts/build_payload.py` (Nov 27) in `scripts/`; do **not** touch it in Drawer 1 (honor Single-Drawer Law), but keeping all new QA modules neatly nested inside `scripts/qa/` prevents further root `scripts/` sprawl.

---

---

## 5. Addendum: Review of Ọlọ́yè Sùúrù's 3 QA Sharpeners (Unanimously Approved + 3 Micro-Guards)

All 3 sharpeners are high-signal, zero-bloat (~20–25 LOC total inside `gate_checks.py`), and fit cleanly inside the 2-file split (`run_corpus_quality_gates.py` $\le 120$ LOC + `gate_checks.py` $\le 220$ LOC):

1. **G1 Dangling-Pointer & Underflow Check — Approved with 2 Micro-Guards**:
   - **Full-Corpus Target Index (Crucial)**: Build the valid-target lookup set ONCE in $O(N)$ across the **entire corpus** (`1,422+` entities, not just the filtered category subset) using `id`, NFC `title`, and parenthetical-stripped NFC `title`. Otherwise valid cross-category pointers (e.g., Cat 2 $\to$ Cat 1 `Odùduwà` / `Ọ̀rúnmìlà`) will false-positive as dangling.
   - **Wave-Scoped Underflow**: Keep `min_related_entities` underflow configurable (`"underflow_mode": "warn" | "fail"` or scoped to `wave_entity_ids`) in `cat02_yo_rules.json` so untouched legacy stubs don't block Drawer 2 (Wave 1) certification before Drawer 4+ Rolling Micro-Waves saturate them.
2. **G2 Unicode NFC + Zero-Width Invisible Char Check — Approved with 2 Micro-Guards**:
   - **Order of Operations**: Assert `text == unicodedata.normalize("NFC", text)` **before** normalizing to NFC for the bare-ASCII regex (normalizing first would mask NFD drift).
   - **Full Invisible-Char Class**: Expand `\u200b` / `\ufeff` to `r"[\u200b-\u200d\u2060\ufeff\u00ad]"` (catches ZWSP, ZWNJ, ZWJ, Word Joiner, BOM, and Soft Hyphen in one pass).
3. **G3 Unique Non-Empty Proverb Check — Approved with 1 Micro-Guard**:
   - Normalize each proverb via `unicodedata.normalize("NFC", p).strip().lower().rstrip(".,;:")` before deduplicating, and guard against legacy single-`str` values (`[val]` if `isinstance(val, str)` else `val or []`).

**Final Council Clearance:** 🟢 **UNCONDITIONAL GREEN LIGHT FOR ỌLỌ́YÈ SÙÚRÙ TO EXECUTE DRAWER 1.**

---

*Òye ni ìmọ́lẹ̀ tó ń rí ìdí ọ̀rọ̀ — Thin, Data-Blind, Split Cleanly on Day 1. Sùúrù l’èrè!*

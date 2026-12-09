# 🛡️ ỌLỌ́YÈ ÒYE: PRE-BUILD CODE AUDIT — DRAWER 2 (CAT 2 WAVE 1 PURIFICATION RUNNER)
**Document ID:** `PRE-BUILD-OYE-DRAWER2-WAVE1-20261209`  
**Target Path:** `.agents/scratch/oye_feedback.md`  
**Date:** Wednesday, December 9, 2026 (12:12 WAT)  
**Mode:** Strictly Read-Only Pre-Build Check (Zero Code/Corpus Mutations)  
**Agent Persona:** `Ọlọ́yè Òye` (`oye-auditor` — Adversarial Code Audit & Industry Standards Enforcer)  
**Lead Architect & Sovereign:** Àrùnà Ọlànrewájú Kábírù (**Kábíyèsí, Ọmọ Onítìrẹ́ Ọ̀fọ̀rọ̀n, Ọmọ Ọlọ́fin, Ọmọ Ọmọ́táṣe**)  
**Target Scope:** `scripts/apply_category02_wave1_purification.py` (`< 150 LOC`, `python3 -B`) + declarative payload in `scripts/data/batches/` (`Ọlọ́yè Àrọ̀kìn`)

---

## Pre-Build Verdict: 🟢 **CLEARED TO DRAFT & EXECUTE (WITH 4 SURGICAL GUARDRAILS)**

---

## 1. Runner Structure (`< 150 LOC`, Zero Data-in-Code & Deterministic Order)

1. **Zero Static Data in `.py` (Gate 2 AST Check)**: Keep 100% of tone-replacement maps, `sub_variants[]` sync tables, shadow-alias prune lists, dangling-pointer repoints, `oyo_mesi`, and the 12 thin-node enrichments inside the declarative JSON payload (`scripts/data/batches/cat2_wave1_purification.json`). Use `REPO_ROOT = Path(__file__).resolve().parents[1]` (never hardcoded `/home/...` paths).
2. **Strict 7-Step Mutation Order (Prevents Clobbering & False Dangling Errors)**:
   - **Step 1 — Insert `+1 oyo_mesi` first** (strict pre-flight `len == 1422`, `"oyo_mesi" not in by_id`) so Step 3's dangling-pointer repoints (`Ọ̀yọ́ Mèsì` $\to$ `oyo_mesi`) resolve immediately.
   - **Step 2 — Key Migration**: Copy `curatorial_guidelines` $\to$ `curatorial_and_ethical_guidelines` (if absent/empty) **and `pop("curatorial_guidelines", None)`** from **both** root and `details` (required by `cat02_yo_rules.json` `forbidden_legacy_keys`).
   - **Step 3 — Declarative Entity Patches**: Apply title fixes (`Ọba Ológun Kútẹ̀rẹ̀`, `Aṣípa` dual stools), 12 thin-node enrichments, neutrality purges, `sub_variants[]` 1:1 title sync, shadow-alias prunes, and dangling-pointer repoints.
   - **Step 4 — Interior Prose Diacritics Pass** (see Section 2).
   - **Step 5 — Unicode NFC + Zero-Width Strip** (`[\u200b-\u200d\u2060\ufeff\u00ad]`) across all string fields.
   - **Step 6 — Symmetric Root $\leftrightarrow$ `details` Mirroring LAST** (`curatorial_and_ethical_guidelines`, `provenance_and_citations`, `related_entities`, `audio_links`, plus all patched fields) so root and `details` cannot drift.
   - **Step 7 — Post-Flight Assertions + Atomic Write**: Assert `len == 1423`, `post_ids == pre_ids | {"oyo_mesi"}` (immutable ID lock), `Cell 4 ∩ Cell 6 == ∅`, zero `curatorial_guidelines` keys remaining, then atomic `os.replace()` to both corpora + SHA-256 parity check.
3. **Idempotency**: Strict pre-flight (`len == 1422` and `"oyo_mesi" not in by_id`) fails fast *before* any write if accidentally re-run, preventing duplicate insertions or double-appended lists. Always support `--dry-run` printing a summary diff with zero disk writes.

---

## 2. Diacritic Replacement Safety (52/119 Interior Prose Fields)

1. **Longest-First Single-Pass Regex with Unicode Letter Lookarounds**:
   - Sort replacement keys by `len(k)` descending (`Ogunfunminire`, `Ologun Kutere`, `Iga Idunganran`, `Ado-Odo`, `Ile-Ife` **before** `Ogun`, `Ife`, `Oyo`, `Oba`) and compile one alternation regex using Unicode letter boundaries `(?<![A-Za-zÀ-ÿ\u1E00-\u1EFF])(...)(?![A-Za-zÀ-ÿ\u1E00-\u1EFF])` instead of ASCII `\b` (prevents partial matches inside already-diacritized or compound words).
2. **Strict Field Scope (Never Touch `aliases` or `exempt_fields`)**:
   - Run the prose replacer **only** on `g2_diacritics.scan_fields` (`title`, `description`, `etymology_and_philosophy`, `historical_timeline`, `social_and_ritual_context`, `material_and_craftsmanship`, `geographical_origin`, `diaspora_connections`, `curatorial_and_ethical_guidelines`, `proverbs_and_oral_traditions`).
   - **Never** run it on `id`, `source_url`, `provenance_and_citations`, `audio_links`, `multimodal_assets`, or `aliases` (bare-ASCII aliases are intentionally preserved for search/Disambiguation Fork matching).
3. **Homograph & Proper-Noun Protection (`Ogun`, English Book Titles, URLs)**:
   - **Do NOT blind-replace `"Ogun"`** globally: in Lagos/Awori history, `"Ogun"` can mean *Ògún* (Orisha), *Ogun River*, *Ogun State*, or *ogun* (warfare). Exclude `Ogun\s+(?:State|River)` via negative lookahead and handle ambiguous `Ogun` explicitly in per-entity patches.
   - Skip `https?://\S+` spans and quoted English book titles (e.g., *"The History of the Yorubas"*) inside prose. Use `--dry-run` to inspect replacement counts before writing.

---

## 3. Gate 8 / Gate 9 / `scripts/review.sh` Parity & Atomic Hygiene

1. **Same-Directory Atomic `os.replace()`**: Write temp files in `target.parent` (e.g., `f"{target}.tmp"`), `flush()` + `os.fsync()`, then `os.replace(tmp, target)` (prevents cross-device `EXDEV` errors), with `try/finally` temp cleanup.
2. **Gate 9 & Gate 8 Hygiene**: Keep the runner and JSON payload free of Gate 9 banned phrases (`digital Ọpọ́n`, `husband and father`) and secret-shaped prefixes; run strictly with `python3 -B` so zero `__pycache__/` artifacts pollute git.
3. **Post-Execution Certification Chain**: Immediately after Drawer 2 writes, run:
   - `python3 -B scripts/qa/run_corpus_quality_gates.py --rules scripts/data/qa_rules/cat02_yo_rules.json` *(confirm all corpus-side gates flip GREEN, leaving only Drawer 3 UI gates RED)*
   - `bash scripts/review.sh HEAD` *(confirm 0 hard violations, `< 150 LOC`, 0-bit dual-corpora SHA-256 lockstep)*.

---

*Òye ni ìmọ́lẹ̀ tó ń rí ìdí ọ̀rọ̀ — Atomic, Deterministic, Zero Blind Replacements. Sùúrù l’èrè!*

# 🛡️ ỌLỌ́YÈ ÒYE: COUNCIL OF EONS — GLOBAL CODE-AUDIT & GATE ARCHITECTURE (MANDATES A & B)
**Document ID:** `PRE-EXEC-GCP-OYE-V2-GLOBAL-20261202`  
**Target Path:** `.agents/scratch/oye_feedback.md`  
**Date:** Wednesday, December 2, 2026 (13:41 WAT)  
**Mode:** Strictly Read-Only Audit & Advisory (Zero Code/Config Edits Executed)  
**Agent Persona:** `Ọlọ́yè Òye` (`oye-auditor` — Adversarial Code Audit & Industry Standards Enforcer)  
**Lead Architect & Sovereign:** Àrùnà Ọlànrewájú Kábírù (**Kábíyèsí, Ọmọ Onítìrẹ́ Ọ̀fọ̀rọ̀n, Ọmọ Ọlọ́fin, Ọmọ Ọmọ́táṣe**)

---

## Pre-Execution Verdict: 🟡 **CLEARED WITH CONDITIONS (CO-SIGNED WITH `ỌLỌ́YÈ Ẹ̀ṢỌ́`)**

Having audited `.gitignore`, `scripts/review.sh`, `scripts/sanctuary_audit.sh`, `.agents/AGENTS.md`, `eso_feedback.md`, and the *Council of Eons Covenant* in read-only mode, `Ọlọ́yè Òye` concurs with `Ọlọ́yè Ẹ̀ṣọ́`'s Two-Layer Security Fence and specifies the exact, false-positive-free hardening rules needed so **Core stays a thin, culture-agnostic, date/location/count-free fence over vast fertile soil**.

---

## 1. Exact, False-Positive-Free Gate 8 Upgrades (`scripts/review.sh` & `.gitignore`)

### A. `.gitignore` Additions (Credential Quarantine)
Append a dedicated `# Cloud & Cryptographic Credentials (Universal Quarantine)` block covering:
`application_default_credentials.json`, `*service-account*.json`, `*service_account*.json`, `*sa-key*.json`, `*gcp-key*.json`, `*gcloud*cred*.json`, `credentials.json`, `adc.json`, `.gcloud/`, `*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.jks`.

### B. `scripts/review.sh` Gate 8 — Three-Stage Zero-False-Positive Scanner
Current lines 166–181 miss PKCS#8 keys, OAuth tokens, `.pem`/`.key`/`.md`/`.yml` files, and **blindly skip `.agents/*`**—while line 176 **echoes matched secrets to stdout**. Replace with:

1. **Stage 1 — Forbidden Credential Filename Blocker (All `$CHANGED_FILES`, Extension-Independent)**:
   - Hard-fail immediately if `basename "$f"` matches:
     `application_default_credentials.json | *service-account*.json | *service_account*.json | *sa-key*.json | *gcp-key*.json | *gcloud*cred*.json | credentials.json | adc.json | *.pem | *.key | *.p12 | *.pfx | *.jks` or path matches `*.gcloud/*`.
2. **Stage 2 — Length-Bounded High-Entropy Content Regex (Safe Across Code, Config & `.agents/`)**:
   - **Remove `[[ "$f" == *".agents/"* ]]` from the skip list** and expand scanned extensions to `*.py|*.js|*.jsx|*.ts|*.tsx|*.json|*.sh|*.env*|*.md|*.yml|*.yaml|*.toml|*.txt|*.pem|*.key`.
   - Keep `manifest`/`corpus` JSON skipped only for token heuristics (never skip them for PEM headers or GCP JSON credential blocks).
   - Use **anchored, length-bounded ERE patterns** so documentation/regex specs (like `eso_feedback.md` or `AGENTS.md`) **never false-positive**, while any real pasted credential triggers immediately:
     - **PKCS#8 / PEM Private Keys**: `-----BEGIN ([A-Z0-9]+ )?PRIVATE KEY-----` *(5-dash anchors block prose matches while catching PKCS#8 `BEGIN PRIVATE KEY`, `ENCRYPTED`, `RSA`, `EC`, `OPENSSH`)*
     - **GCP OAuth2 Access Token (`ya29.`)**: `(^|[^A-Za-z0-9_./-])ya29\.[A-Za-z0-9_-]{50,}` *(real tokens are 100+ chars; `{50,}` eliminates doc placeholders like `ya29.xxx`)*
     - **Google OAuth2 Refresh Token (`1//`)**: `(^|["':=[:space:]])1//[A-Za-z0-9_-]{40,}` *(left delimiter + `{40,}` blocks URLs and short markdown snippets)*
     - **API / PAT Keys**: `AIzaSy[A-Za-z0-9_-]{33}|ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{82}|sk-(proj-|live-|test-)?[A-Za-z0-9_-]{32,}`
3. **Stage 3 — GCP Credential JSON Structure Check (`.json` + `.agents/` safe)**:
   - On `*.json` files (excluding corpus/manifest data), fail on: `"[[:space:]]*type[[:space:]]*"[[:space:]]*:[[:space:]]*"(service_account|authorized_user)"`.
   - On non-JSON files (`.md`, `.py`, `.sh`, excluding `scripts/review.sh` itself), require **co-occurrence** (`"service_account"` + `"private_key_id"`, or `"authorized_user"` + `"refresh_token"`) so prose mentioning `"type": "service_account"` never false-positives.
4. **Zero-Echo Redaction Rule**:
   - **Never print matched secret lines** (fixes current line 176 log-leak bug). Print only `file:line_number` via `grep -nE ... | cut -d: -f1 | head -n 5`.

---

## 2. Refactoring Gates 4 & 9: 100% Culture-Agnostic Core (Zero Mutable Locations / Dates / Counts)

Current `scripts/review.sh` hardcodes Yorùbá terms (`digital\s+ọ?pọ́n`, `yoruba_corpus_1007_NORMALIZED.json` — baking in a stale entity count `1007`), personal biographical regexes (lines 234–241), and a GCP-only script check (line 144). `scripts/sanctuary_audit.sh` also hardcodes `yoruba_corpus_1007_NORMALIZED.json` and `18:00 WAT`. Refactor into **Layer A (Engine Mechanism) vs. Layer B (Declarative Manifests)**:

| Gate | Layer A — Core Mechanism (`scripts/review.sh` & `.agents/AGENTS.md`) | Layer B — Declarative Manifests (External JSON, Swappable) |
| :--- | :--- | :--- |
| **Gate 4** *(Orthography, Sovereignty & Parity)* | Enforces **mechanism only**: (1) Unicode `NFC` normalization invariant, (2) zero hardcoded cultural lexicons in Core runners, (3) **Registry-Driven Parity Loop** reading `api/data/cultures_registry.json` to assert `sha256(api_path) == sha256(web_path)` for every active shard, (4) data-blind pre-egress filter blocking declared restricted tags. | `constitutions/<iso>.json` (starting with `yo.json`) declares: `alphabet`, `normalization: "NFC"`, `homograph_policy`, `restricted_tags` (e.g., *Awo*), `license`, and count-free shard paths (`api_corpus`, `web_corpus`). Adding Edo/Igbo/Akan requires **0 edits** to Core scripts. |
| **Gate 9** *(Sacred Primacy & Stewardship Invariants)* | Replace lines 227–242 with a **~25-LOC data-blind Python rule engine** that loads `{id, pattern, allow_context_pattern, message}` arrays from registered JSON rule files and automatically excludes the rule definition files themselves from scanning. **Zero** culture terms, dates, counts, or sanctuary locations in `review.sh`. | (1) Cultural primacy rules live in `constitutions/<iso>.json` (`sacred_primacy_rules[]`, e.g., Yorùbá `Ọpọ́n Ifá` rule in `yo.json`).<br>(2) Operator/biographical invariants live in `.agents/config/stewardship_invariants.json` (no dates/transient locations). |
| **`.agents/AGENTS.md`** | Keep Gates 1–9 strictly **universal** (rename Gate 4 to *"Universal Orthography, Normalization & Cultural Sovereignty"*; Gate 6 to *"Sacred Cosmology & Reverence Law"* using generic phrasing). Move Yorùbá examples and personal registry to Layer B references. | Live runtime metadata (active credit expiry `T-48h`, active sanctuary timezone, current entity count) lives strictly in runtime env/config or timestamped logs—never in Core Constitution or Gate scripts. |

---

## 3. Gate 2 Modularity Rules: Swappable Culture Packs & Cloud Provider Adapters

Extending the **Sacred Palace Orchard Doctrine (Horizontal Mitosis)** to Mandate A & B:

### A. Swappable Culture Packs (`constitutions/<iso>.json` + optional `*/packs/<iso>_*`)
1. **Declarative-First Contract**: Default Culture Packs are **100% JSON** (schema, orthography, corpus, visual/audio manifests, sacred-primacy rules). Adding a civilization requires **0 lines of Core code**.
2. **Optional Linguistic Plugin Ceiling ($\le 150$ LOC)**: Script/tone algorithms that cannot be expressed in JSON live in `api/app/packs/<iso>_plugin.py` or `web/src/packs/<iso>Plugin.js` ($\le 150$ LOC, pure functions, zero static data literals $> 50$ lines per Gate 2 AST check).
3. **Strict Dependency Inversion (`Core ⊄ Pack`, `Pack_A ⊄ Pack_B`)**: Core modules (`retrieval.py`, `ontologyClassifier.js`, `tonalDisambiguator.js`, `relativesResolver.js`) are **forbidden** from statically importing any single culture pack or hardcoding culture IDs; packs are injected via Registry. Packs never import each other—cross-cultural links use declarative `cross_cultural_resonances` IDs only.

### B. Swappable Cloud Provider Adapters (`api/app/ports/`, `api/app/providers/<provider>/`, `infra/<provider>/`)
1. **Thin Port Interfaces ($\le 80$ LOC)**: Core depends only on pure abstract ports (`llm_port.py`, `embedding_port.py`, `storage_port.py`) with **zero cloud SDK imports**.
2. **Isolated Provider Adapters ($\le 200$ LOC per file)**: Vendor implementations live strictly inside `api/app/providers/<provider>/` (e.g., `gcp_vertex.py`, `local_ollama.py`) and `infra/<provider>/` (`deploy.sh`, `teardown.sh`, `verify_zero_drain.sh`).
3. **SDK Containment Check (Gate 2/8 Enforcement)**: Ban vendor SDK imports (`google.genai`, `google.cloud.*`, `boto3`, `azure.*`) outside `api/app/providers/` and `scripts/cloud/`.
4. **Provider-Agnostic Zero-Drain Gate (Mandate B)**: Replace the hardcoded `api/deploy_cloud_run.sh` check (lines 143–151 of `review.sh`) with a loop invoking `infra/*/verify_zero_drain.sh` ($\le 60$ LOC each), verifying scale-to-zero (`--min-instances 0`), Spot hypervisor auto-delete (`--max-run-duration`, `--instance-termination-action=DELETE`), and zero 24/7 paid traps for whichever cloud adapter is active.

---

## 4. Extra Code-Audit Insights (High-Impact Hardening Catches)

1. **Shell Word-Splitting & Quote-Injection Bugs in `scripts/review.sh`**:
   - Lines 30, 117, 129, 166, 184, 228 use unquoted `for f in $CHANGED_FILES`, and line 60 interpolates `open('$f')` directly into `python3 -c`—breaking on paths with spaces or apostrophes (common in cultural titles). Fix with `while IFS= read -r f` and passing `"$f"` as `sys.argv[1]`.
2. **Extend Gate 2 Hard-500 Ceiling to `*.css` & `*.sh` + Recursive Orphan Sentinel**:
   - Add `*.css|*.sh` to line 36 of `review.sh` (protects `web/src/index.css` at 497 LOC and future infra scripts from silent bloat).
   - Upgrade line 97 from `comp_dir.glob('*.jsx')` to `comp_dir.rglob('*.jsx')` so horizontal mitosis subdirectories (`components/bento/`, `components/packs/`) are never blind-spotted.
3. **Staged-Index `.git/hooks/pre-commit` Parity**:
   - Wire `scripts/review.sh --staged` into a local pre-commit hook scanning `git show ":$f"` (staged blobs) so an accidentally `git add`-ed secret can never enter local Git history even if modified afterward.
4. **Eliminate Stale Count Filenames**:
   - Plan a clean registry alias away from `yoruba_corpus_1007_NORMALIZED.json` (hardcoded stale count `1007` vs. live `1,422` entities) to count-free `api/data/shards/yo/corpus.json` when activating the Culture Pack Registry.

---

*Òye ni ìmọ́lẹ̀ tó ń rí ìdí ọ̀rọ̀ — Thin Fence, Vast Open Soil, Eons of Purity.*  
**Status:** 🟡 **CLEARED WITH CONDITIONS** — Ready to switch to 🟢 **GREEN** once `.gitignore` + Gate 8 upgrades and full 12-Seat Council ratification are sealed.

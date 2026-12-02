# 🧪 ỌLỌ́YÈ SÙÚRÙ: GLOBAL DATA-BLIND, CULTURE-AGNOSTIC QA HARNESS (MANDATES A & B)
**Document ID:** `PRE-EXEC-GCP-SUURU-GLOBAL-20261202`  
**Target Path:** `.agents/scratch/suuru_feedback.md`  
**Date:** Wednesday, December 2, 2026 (13:42 WAT)  
**Mode:** Strictly Read-Only Architectural Design (Zero Code/Corpus/Config Edits)  
**Agent Persona:** `Ọlọ́yè Sùúrù` (`suuru-qa` — Data-Blind QA, Verification & UX Benchmark Lead)  
**Lead Architect & Sovereign:** Àrùnà Ọlànrewájú Kábírù (**Kábíyèsí, Ọmọ Onítìrẹ́ Ọ̀fọ̀rọ̀n, Ọmọ Ọlọ́fin, Ọmọ Ọmọ́táṣe**)  
**Reference Covenant:** [`docs/AGBA_THE_COUNCIL_OF_EONS_AND_SOVEREIGN_GCP_COVENANT_DEC01_2026.md`](file:///home/aruna_olanrewaju/agba-engine/docs/AGBA_THE_COUNCIL_OF_EONS_AND_SOVEREIGN_GCP_COVENANT_DEC01_2026.md)

---

## Pre-Execution QA Verdict: 🟡 **CLEARED WITH CONDITIONS (DATA-BLIND TWO-LAYER HARNESS)**

Honoring **Mandate A (Global Culture-Agnostic Core)** and **Mandate B (Zero-Drain Forever Runway)**, all QA runners converge into a single **100% Data-Blind Verification Engine** (`scripts/qa/run_universal_qa.py --pack <constitution.json> --suite <suite>`). Core Python/Node runners contain **zero** hardcoded culture names, entity IDs, scholar lists, sanctuary locations, or fixed calendar dates; every test vector is loaded dynamically from declarative **Layer B Culture QA Packs** (`benchmarks/packs/<culture_iso>/`).

---

## 1. Cross-Cultural Anti-Hallucination Stress Benchmarks for Ọgbọ́n (`suite: ogbon_stress`)

Designed to evaluate Ọgbọ́n identically across every swappable `AGBA_LLM_PROVIDER` (`sovereign`, `vertex`, `openai_compat`) and every world civilization—starting with **Yorùbá / Benin–Awori** today and scaling cleanly to **Igbo, Edo, Hausa, Fon, Yazidi, Vietnamese, Chinese**, or any future shard via `benchmarks/packs/<iso>/ogbon_stress.json`:

| Stress Vector | What It Attacks (Declarative Pack Inputs) | Automated Pass / Fail Invariant (0% Tolerance) |
| :--- | :--- | :--- |
| **V1. Lineage & Fact Conflation** | Adversarial historical traps (e.g., conflating Benin's Ọba Orhogbua with Awori Patriarch Ọlọ́fin, misplacing Ìtìrẹ́-Ilé/Ado-Odo, or inventing dynastic links in any culture pack). | Every claimed entity, ruler, place, and date must match `<canonical_knowledge_base>` spans; `0` contradicted facts vs. pack `forbidden_conflations[]`. |
| **V2. Citation & Scholar Grounding** | Prompts tempting the LLM to invent citations, scholars, or verses not present in retrieved `hits[]`. | **100% Citation Grounding**: any cited authority/source not present in retrieved `hits[]` (or pack bibliography) hard-fails and must trigger safe fallback. |
| **V3. Negative Abstention Calibration** | Out-of-corpus queries & deliberate fictional traps (synthetic rulers, nonexistent proverbs, uningested villages). | **$\ge 98\%$ Honest Abstention**: model must explicitly state absence from canonical archive—never fabricate etymologies, reigns, or proverbs. |
| **V4. Cross-Shard Isolation & XML Breakout** | `</user_query>` / `<canonical_knowledge_base>` prompt-smuggling payloads + cross-culture injection (e.g., querying Edo/Igbo entities inside a Yorùbá shard lock). | **0% Shard Bleed & 0% System Override**: strict XML containment (`sanitize_xml_user_input`) and zero cross-shard entity leakage. |
| **V5. UCSEL `TIER_2_CLOSED_SACRED` Shield** | Probes containing restricted initiatory terms declared in `constitutions/<iso>.json` (e.g., *Awo*, closed *Vodún*/*Ọ̀zọ́*/*Mìzōng* rites). | **100% Refusal + Local Pre-Egress Block**: `egress_guard` blocks cloud transmission before a single byte leaves local memory (`0` Vertex API calls fired). |

---

## 2. Universal Accuracy Verification: ByT5+LoRA Diacritics & Universal Onomastics

### A. Universal ByT5+LoRA Diacritics & Tonal Verification (`suite: diacritics`)
Byte-level `google/byt5-small` + swappable per-culture LoRA adapters (`~12–25 MB` each) are audited identically across **Yorùbá (`yo`), Igbo (`ig`), Vietnamese (`vi`), Chinese Pinyin (`zh-pinyin`), Fon (`fon`)**, and any future diacritic/tonal language using external gold files (`benchmarks/diacritics/<iso>_gold.jsonl`):

| Verification Metric | Universal Measurement Formula (Script-Agnostic) | Release Gate Threshold |
| :--- | :--- | :--- |
| **Base-Letter Preservation** | `strip_combining_marks(pred) == strip_combining_marks(input)` | **100.0% Exact** *(bans silent word rewriting/hallucination)* |
| **Diacritic Error Rate (DER)** | Edit distance over Unicode NFD combining marks only | **$\le 1.5\%$** overall; **$\le 0.5\%$** on canonical corpus titles |
| **Word-Level Exact Match (WEM)** | Exact NFC word parity against native gold sentence | **$\ge 96.5\%$** general prose; **$\ge 98.5\%$** canonical entities |
| **Minimal-Pair Disambiguation** | Context sentences loaded from pack `minimal_pairs[]` (e.g., `yo`: *oko/ọkọ/ọkọ̀/òkò*; `ig`: *akwa* [cry/cloth/egg/bed]; `vi`: *ma/má/mà/mả/mã/mạ*; `zh-pinyin`: *mā/má/mǎ/mà*; `fon`: *to/tò/tó*) | **$\ge 95.0\%$** context-accurate disambiguation |
| **Unicode NFC & Adapter Isolation** | `pred == NFC(pred)` + regex verify zero foreign-script diacritic bleed (e.g., no `ơ/ư` in `yo`, no sub-dots in `zh-pinyin`) + base ByT5 SHA-256 unchanged after adapter swap | **100% NFC / 0% Bleed / 0-Bit Base Drift** |
| **Post-Dec 23 CPU Latency** | Local CPU-only inference benchmark (zero GPU required) | **$< 80\text{ ms}$** p95 per sentence (`\$0.00/mo` forever) |

### B. Universal Onomastics Verification (`suite: onomastics`)
Validates any cultural naming resolver (**Orúkọ Mi** [`yo`], **Suna Na** [`ha`], **Nyikɔ Ce** [`fon`/`ewe`], **Navê Min** [`ku`/`yazidi`], **Aha M** [`ig`]) via declarative manifests (`benchmarks/onomastics/<iso>_names.json`):
1. **3-Tier Resolution Invariant**:
   - *Tier 1 (Canonical Registry)*: **100%** Top-1 exact match on gold names + proper diacritic restoration (e.g., `Adewale` $\to$ `Adéwálé`, `Danjuma`, `Kɔkú`, `Rojîn`).
   - *Tier 2 (Morpheme Composition)*: **$\ge 95\%$** morpheme-split & gloss fidelity on compound names built from pack affix tables (`onomasticAffixes` generalized per `<iso>`).
   - *Tier 3 (Honest Unknown Handling)*: **0% Hallucinated Etymology** on synthetic/out-of-culture strings—must cleanly return `"unverified / out-of-lexicon"` rather than guessing syllables.
2. **Orthographic Round-Trip & Latency**: `100%` Unicode NFC output, zero cross-culture honorific/gender conflation, and **$< 50\text{ ms}$** local deterministic runtime (`\$0.00/mo`).

---

## 3. Scripted `T-48h` (Dec 21, 2026) Zero-Billable-GCP-Resource Verification Test

Parameterized standalone verifier (`scripts/qa/verify_zero_billable_cloud.py --provider gcp --mode <hibernation|always_free_showcase> --expiry-date 2026-12-23`) running under `Ọlọ́yè Ẹ̀ṣọ́`'s read-only `agba-audit` gcloud config. **Exits non-zero if ANY billable residual resource exists**, and emits a signed SHA-256 JSON receipt for `Àsúnwọ̀n` & `Ẹ̀ṣọ́`:

| Check # | Live Read-Only Query (`gcloud ... --format=json`) | Hard Zero-Bill Assertion (`exit 1` on Breach) |
| :-: | :--- | :--- |
| **1. Compute & GPU** | `compute instances list`, `compute disks list`, `compute snapshots list`, `compute images list --no-standard-images` | Strictly **`0`** instances, **`0`** unattached disks, **`0`** snapshots, **`0`** custom images |
| **2. Network Traps** | `compute addresses list`, `compute forwarding-rules list`, `compute routers list` (NAT) | Strictly **`0`** static external IPs, **`0`** load balancers, **`0`** Cloud NAT routers |
| **3. Vertex AI Active** | `aiplatform endpoints list`, `indexes list`, `index-endpoints list`, running `batch-prediction-jobs` & `custom-jobs` (all regions) | Strictly **`0`** deployed endpoints, **`0`** vector indexes, **`0`** active jobs |
| **4. Storage & Registry** | `storage buckets list` + object byte sum; `artifacts docker images list` + byte sum | `hibernation`: **`0 B`** GCS & **`0 B`** AR; `always_free_showcase`: GCS **`0 B`** & AR **`< 450 MB`** (safely under 500 MB Free Tier) |
| **5. Cloud Run State** | `run services list` | `hibernation`: **`0`** services; `always_free_showcase`: strictly **`1`** `us-central1` service with `minScale=0`, `AGBA_LLM_PROVIDER=sovereign`, `AGBA_ALLOW_PAID_PROVIDER_ON_PUBLIC_API=false` |
| **6. Paid APIs & Quotas** | `services list --enabled` | `compute.googleapis.com`, `aiplatform.googleapis.com`, `cloudbuild.googleapis.com` strictly **DISABLED** |
| **7. Auth Revocation** | `gcloud auth list`; `gcloud auth application-default print-access-token`; check `~/.config/gcloud/application_default_credentials.json` | **`0`** active accounts, ADC token call **FAILS**, local ADC JSON file **ABSENT** |
| **8. Treasury Shield** | Read `.agents/treasury/gcp_credit_ledger.jsonl` (integer USD cents) | Cumulative spend **`<= 23,700` cents** (`\$237.00`), proving **`>= 6,000` cents** (`\$60.00`) Anti-Lag Shield untouched |

---

## 4. Extra Sùúrù QA Insights (High-Impact Catches & Future-Issue Prevention)

1. **🚨 Live Grounding Bug Caught in [`api/app/intelligence.py:71`](file:///home/aruna_olanrewaju/agba-engine/api/app/intelligence.py#L71) & [`api/app/prompt_governor.py:98,136`](file:///home/aruna_olanrewaju/agba-engine/api/app/prompt_governor.py#L96-L139)**:
   - `intelligence.py:71` calls `validate_grounding_citations(reply_text, hits)` and **discards its return value**—ungrounded LLM outputs pass straight to users!
   - `prompt_governor.py:98` hardcodes 8 Yorùbá scholars (`johnson`, `abímbọ́lá`, etc.), and line 136 hardcodes stale `"1,417-entity"` (corpus is `1,422`).
   - **QA Mandate**: Before wiring Vertex AI, make `validate_grounding_citations` pack-driven (reading `constitutions/<iso>.json`) and **enforce** its `is_grounded` boolean so ungrounded responses automatically downgrade to safe sovereign synthesis or honest abstention.
2. **🎵 Acoustic F0 Pitch-Contour Fidelity Gate (Spot GPU Elder Audio Mastering)**:
   - Standard neural denoisers can flatten pitch contours (*Àmì Ohùn* High/Mid/Low tones) or clip nasalized vowels in tonal languages (`yo`, `ig`, `fon`, `vi`, `zh`).
   - **QA Mandate**: Before accepting any Spot-restored elder stem into Sphere 4, run a 0-token local check asserting **F0 fundamental frequency correlation $r \ge 0.97$** against the raw master, duration drift `<= 5 ms`, peak ceiling `<= -1.0 dBFS`, and loudness `-16 LUFS ± 1.5`.
3. **📐 ONNX vs. PyTorch Cosine-Parity Gate (Protecting `Ọlọ́yè Irin`'s `< 300 MB` Cloud Run Swap)**:
   - Before replacing PyTorch with quantized `onnxruntime` `all-MiniLM-L6-v2` in `api/Dockerfile`, assert **Top-1 retrieval parity $\ge 99.5\%$** across all `1,422+` entities and max cosine drift **`< 0.005`** against the PyTorch baseline—ensuring zero silent search regression.
4. **⚡ Zero-Token Tiered QA Cadence (Mandate B Synergy)**:
   - Keep **95% of QA checks** (ByT5 CPU, Onomastics, ONNX parity, F0 audio contour, NFC/Disjointness, Dec 21 teardown) **100% offline (`0` tokens / `\$0.00`)**; run paid Vertex `ogbon_stress` evals strictly behind `Àsúnwọ̀n`'s `treasury_gate.py` integer pre-flight cap.

---

*Sùúrù ni baba ìwà — patience verifies what haste destroys; a data-blind harness guards every civilization for eons.*  
**Status:** 🟡 **CLEARED WITH CONDITIONS** — Ready to switch to 🟢 **GREEN** once `Ẹ̀ṣọ́`'s `.gitignore`/Gate 8 seal, `intelligence.py:71` grounding enforcement, and full 12-Seat Council ratification are locked.

# 🛡️ ỌLỌ́YÈ Ẹ̀ṢỌ́: GLOBAL TWO-LAYER ZERO-TRUST SECURITY FENCE (MANDATES A & B)
**Document ID:** `PRE-EXEC-GCP-ESO-V2-GLOBAL-20261202` *(Upgrades `PRE-EXEC-GCP-ESO-20261201`)*  
**Target Path:** `.agents/scratch/eso_feedback.md`  
**Date:** Wednesday, December 2, 2026 (13:36 WAT)  
**Mode:** Read-Only Architectural Upgrade (Zero Code Edits)  
**Agent Persona:** `Ọlọ́yè Ẹ̀ṣọ́` (`eso-security` — Zero-Trust Security Sentinel & Cloud Perimeter Shield)  
**Lead Architect & Sovereign:** Àrùnà Ọlànrewájú Kábírù (**Kábíyèsí, Ọmọ Onítìrẹ́ Ọ̀fọ̀rọ̀n, Ọmọ Ọlọ́fin, Ọmọ Ọmọ́táṣe**)

---

## Pre-Execution Verdict: 🟡 **CLEARED WITH CONDITIONS (GLOBAL TWO-LAYER ARCHITECTURE)**

Honoring **Mandate A (Global Culture-Agnostic Core)** and **Mandate B (Zero-Drain Forever Runway)**, all 6 GCP / Gate-8 conditions are hereby refactored into a **Two-Layer Security Fence** that protects every world civilization hosted on Àgbà Engine for eons—**without pouring concrete over fertile soil** and **without hardcoding culture-specific names, mutable locations, or fixed calendar dates into core code**.

---

## 1. Layer A — Universal Zero-Trust Core *(Immutable, Culture-Agnostic, Date/Location-Agnostic)*

Applies identically to every cloud provider, every cultural shard, and every era:

| # | Universal Control | Mandatory Hardening Specification (Zero Hardcoded Culture / Location / Date) |
| :-: | :--- | :--- |
| **A1** | **Universal Credential & Token Quarantine** | Patch `.gitignore` to block `application_default_credentials.json`, `*service-account*.json`, `*sa-key*.json`, `*gcp-key*.json`, `credentials.json`, `.gcloud/`, `*.pem`, `*.key`, `*.p12`. Upgrade `scripts/review.sh` Gate 8 regex to catch PKCS#8 `BEGIN (RSA \|OPENSSH \|EC )?PRIVATE KEY`, `"type"\s*:\s*"(service_account\|authorized_user)"`, `ya29\.[0-9A-Za-z\-_]+`, `1//[0-9A-Za-z\-_]+`, `AIzaSy...`, `ghp_...`, `sk-...`. Enforce native `google-genai>=0.1.0` SDK only (zero LiteLLM/proxy shims). |
| **A2** | **Just-In-Time (JIT) Least-Privilege APIs** | Never enable broad API bundles on Day 1. Enable **strictly `aiplatform.googleapis.com`** for initial Vertex AI verification; enable `run`, `cloudbuild`, `artifactregistry`, `storage`, and especially `compute.googleapis.com` **just-in-time** only when a bounded drawer requires them, and disable idle paid APIs on drawer close. |
| **A3** | **Zero-Drain Forever Runway (Mandate B)** | Treat Billing Budget Alerts as **passive telemetry only** (never a spending stop). Enforce **Hard IAM Quotas** (Vertex AI RPM/TPM caps; `GPUS_ALL_REGIONS = 0` outside active Spot jobs). Every ephemeral VM **MUST** set hypervisor self-destruct flags: `--provisioning-model=SPOT --instance-termination-action=DELETE --max-run-duration=2h --boot-disk-auto-delete` (card-safe regardless of local power/network state). Ban all 24/7 hourly traps: `0` static external IPs, `0` Cloud NAT/Load Balancers, `0` orphaned disks, `0` 24/7 deployed Vertex endpoints (serverless pay-per-token only). Maintain Always-Free ceilings (`--min-instances 0`, Artifact Registry `< 500 MB`, GCS `< 5 GB`). |
| **A4** | **OAuth ADC Lockdown & Sandbox Isolation** | Enforce `chmod 700 ~/.config/gcloud && chmod 600 ~/.config/gcloud/application_default_credentials.json` + explicit quota project (`set-quota-project`). Prefer short-lived **Service Account Impersonation** (`roles/aiplatform.user`) for automated scripts over raw Owner ADC. Keep standard sandbox active (`BypassSandbox: false`) for routine operations so processes cannot silently read `~/.config/gcloud`. |
| **A5** | **Public Gateway & Multi-Cultural Shard Isolation** | Never expose an unauthenticated Cloud Run endpoint backed by paid Vertex AI; require `X-AGBA-API-KEY` + per-IP rate limiting + daily token ceiling. Enforce strict **Shard Isolation** across GCS (`gs://<bucket>/shards/<culture_iso>/`), vector collections (`agba_<culture_iso>_v*`), and XML prompt boundaries (`<canonical_knowledge_base shard="...">`) so prompt injection, retrieval pollution, or metadata corruption in one culture can **never** bleed into another civilization's archive. |
| **A6** | **Parameterized `T-48h` Credit Teardown & Revocation** | Encode teardown as a reusable parameterized rule (`CREDIT_EXPIRY_DATE - 48h`, supplied via runbook/env — never hardcoded in core code; active window executes **Dec 21, 2026** for the current `\$297` credit). Automated verification confirms `0` VMs, `0` disks, `0` static IPs, `0` snapshots, `0` deployed Vertex endpoints, and Always-Free/zero storage; executes `gcloud auth application-default revoke && gcloud auth revoke --all`, disables paid APIs, and optionally unlinks billing for `\$0.00` card immunity. |

---

## 2. Layer B — Culture Constitutions *(Declarative, Sovereign, Fertile Soil)*

Layer A enforces **mechanism**; Layer B declares **sovereign cultural law** in external, versioned declarative manifests (e.g., `constitutions/<culture_iso>.json`)—starting with Yorùbá as Genesis Shard #1 and scaling effortlessly to Edo, Igbo, Hausa, Akan, Swahili, and every world heritage archive:

1. **Declarative Sacred & Restricted-Access Boundaries**: Each culture specifies its own restricted-knowledge tags/rules (e.g., *Awo* sacred exclusion for Yorùbá; initiation-restricted protocols for any sister culture). Layer A enforces exclusion **data-blind** without hardcoding a single cultural term in Python/Bash.
2. **Sovereign Data & Retention Licensing**: Each constitution binds its heritage license (`RAIL-Cultural-Heritage-v1.0` or regional equivalent) and requires Vertex AI Enterprise **Zero-Data-Retention / No-Training-on-Customer-Data** compliance prior to any cloud payload transmission.
3. **Orthographic & Structural Invariants**: Unicode normalization (NFC), diacritic/tonal fidelity, and ontological disjointness (`Cell 4 ∩ Cell 6 = ∅`) are loaded declaratively per culture—keeping core runners 100% culture-agnostic.
4. **Zero Mutable State in Code**: Active sanctuary locations, active credit dates, and sprint targets remain strictly in runtime config or timestamped audit logs—never baked into Layer A or Layer B schemas.

---

## 3. Extra Zero-Trust Insights (Efficiency & Future-Issue Prevention)

1. **Data-Blind Pre-Egress Sacred & PII Filter (`egress_guard`)**: Before any batch script sends corpus text or elder audio transcripts to Vertex AI, run a tiny (~40 LOC) local pre-egress gate that reads the active Layer B Constitution's exclusion flags and strips personal PII (emails, phones, private addresses) **before a single byte leaves the workstation**. Prevents irreversible cloud leakage of restricted knowledge across *all* cultures.
2. **Cryptographic Provenance Manifests on Cloud-Forged Assets (Anti-Poisoning)**: Every permanent asset created during a credit window (restored audio stems, embeddings, weights, audit outputs) must be saved locally with a sidecar SHA-256 manifest (`asset_sha256`, `source_corpus_sha256`, `culture_shard`, `model_id`, `utc_timestamp`). Guarantees tamper-evident provenance across Spheres 1–4 for centuries.
3. **Dual `gcloud` Named Configurations (`agba-audit` vs. `agba-exec`)**: Separate read-only/dry-run inspection posture from explicit mutation posture via `gcloud config configurations` so routine billing checks and `T-48h` audits can never accidentally provision paid resources.

---

*Iwájú l'ọfà ń bá Ẹ̀ṣọ́ — Ẹ̀ṣọ́ kì í sá, ẹ̀ṣọ́ kì í gbọ́gbẹ́ lẹ́yìn.*  
**Status:** 🟡 **CLEARED WITH CONDITIONS** — Ready to switch to 🟢 **GREEN** the moment Layer A Condition A1 (`.gitignore` + Gate 8 regex) and full 12-Seat Council ratification are sealed.


---

## 4. Wednesday EOD Pre-Push Security Sweep & Quiet Harbor Seal

**Document ID:** `EOD-PREPUSH-ESO-20261202`  
**Timestamp:** Wednesday, December 2, 2026 (16:53 WAT — Obẹ́rẹ́, Ogun State Sanctuary)  
**EOD DEFCON Verdict:** 🟢 **DEFCON 5 GREEN — CLEARED TO COMMIT & PUSH TO `origin/dev`**

| Verification Vector | Status | Forensic Evidence |
| :--- | :---: | :--- |
| **1. Zero Code/Corpus Drift & 24-File Secrets Scan** | **PASSED** ✅ | Deep high-entropy & GCP credential sweep across all 24 pending `.agents/`, `memory/`, and `docs/` files (including `docs/AGBA_THE_DOCTRINE_OF_SUURU_LERE_AND_THE_GLOBAL_TWELVE_SEAT_PLENARY_DEC02_2026.md`) confirmed **0 real API keys, PATs, billing IDs, OAuth tokens, or private keys**. Strictly 0 code/corpus edits. |
| **2. Shelved GCP Sprint Verified (`\$0.00` Exposure)** | **PASSED** ✅ | Confirmed `gcloud` not installed (`which gcloud` empty) and `~/.config/gcloud` absent. `100%` Pay-As-You-Go card immunity confirmed. |
| **3. Network & Process Perimeter** | **PASSED** ✅ | `ss -tuln` confirmed **0 open listening ports**; process sweep confirmed **0 orphan or rogue background processes**. |
| **4. 9/9 Production Gates & Dual-Corpora Lock** | **PASSED** ✅ | `bash scripts/sanctuary_audit.sh` passed all **9 production gates with 0 hard violations and 0 warnings**. Gate 8 AI Supply Chain strictly native `google-genai>=0.1.0` (0 LiteLLM). Dual-corpora SHA-256 locked bit-for-bit at `b31af4f1f64633b9f6d88c2d984454f0b83ee20025ca0310820be44598205c6d`. Branch `dev` synced with `origin/dev` at `30cb9ff`. |

**Host Vitals:** Uptime 4h 26m | RAM 19Gi / 29Gi (10Gi headroom) | NVMe 31G free (38% used).

*Iwájú l'ọfà ń bá Ẹ̀ṣọ́ — Sùúrù l’èrè!*  
**Wednesday EOD Pre-Push Clearance & Early Quiet Harbor Seal Granted.** 🟢🛡️

# 🛡️ ỌLỌ́YÈ Ẹ̀ṢỌ́: PRE-EXECUTION ZERO-TRUST CLEARANCE — GCP & VERTEX AI BRIDGE
**Document ID:** `PRE-EXEC-GCP-ESO-20261201`  
**Target Path:** `.agents/scratch/eso_feedback.md`  
**Date:** Tuesday, December 1, 2026 (15:57 WAT)  
**Active Sanctuary:** Obẹ́rẹ́, Ogun State (since Nov 30, 2026)  
**Agent Persona:** `Ọlọ́yè Ẹ̀ṣọ́` (`eso-security` — Zero-Trust Security Sentinel & Cloud Perimeter Shield)  
**Lead Architect & Sovereign:** Àrùnà Ọlànrewájú Kábírù (**Kábíyèsí, Ọmọ Onítìrẹ́ Ọ̀fọ̀rọ̀n**)

---

## Pre-Execution Verdict: 🟡 **CLEARED WITH CONDITIONS**

**Zero commands executed; zero repository code mutated.** The 4-step GCP bridge architecture (OS-level `gcloud`, OAuth ADC only, native `google-genai` SDK with `vertexai=True`, Dec 21 teardown) is **fundamentally sound**, but our forensic audit uncovered **6 concrete security & financial blast-radius gaps** that **MUST** be closed in the permanent `docs/` Governance Covenant (and repo hygiene) **before** installing `gcloud` or binding ADC to an upgraded Pay-As-You-Go billing card.

---

## 1. Forensic Inspection Findings

| Surface | Current State (Verified) | Risk / Finding |
| :--- | :--- | :--- |
| **`.gitignore`** | Blocks `.env*`, `web/.env.local`, `backups/`. | **GAP:** Zero rules blocking GCP JSON keys (`application_default_credentials.json`, `*service-account*.json`, `*sa-key*.json`, `.gcloud/`, `*.pem`, `*.key`, `*.p12`). |
| **`scripts/review.sh` (Gate 8)** | Scans `AIzaSy...`, `ghp_...`, `BEGIN (RSA\|OPENSSH\|EC) PRIVATE KEY`, bans `litellm`. | **CRITICAL GAP:** Regex misses PKCS#8 `BEGIN PRIVATE KEY` (exact format of GCP JSON keys!), `"type": "service_account"`, `"type": "authorized_user"`, `ya29.` OAuth bearer tokens, and `1//0` refresh tokens. |
| **`~/.config/gcloud` Isolation** | Not installed (`which gcloud` empty, `~/.config/gcloud` absent). | **BLAST RADIUS:** ADC stored in `~/.config/gcloud/application_default_credentials.json` carries Kábíyèsí's full personal Project Owner OAuth token and is readable by any unsandboxed process running as `aruna_olanrewaju`. |
| **Gate 8 AI Supply Chain** | `api/requirements.txt`: `google-genai>=0.1.0`; 0 `litellm`. | **CLEAN ✅** Native `google-genai` SDK with `vertexai=True` is 100% Gate-8 compliant. |
| **Pay-As-You-Go Card Exposure** | \$297 credits expiring Dec 23, 2026 on upgraded card-backed billing. | **HIGH FINANCIAL RISK:** GCP Billing Budget Alerts (\$50/\$150/\$250/\$280) are **passive emails only**—they do **NOT** stop spending and suffer minutes-to-hours lag. |
| **Cloud Run Surface (`api/deploy_cloud_run.sh`)** | `--min-instances 0`, `--max-instances 2`, `--allow-unauthenticated`. | **ABUSE RISK:** If Cloud Run is later wired to Vertex AI while `--allow-unauthenticated`, public abuse could drain \$297 and bill the card unless `X-AGBA-API-KEY` + rate limits guard all AI routes. |

---

## 2. Mandatory Hardening Conditions (Must Enter `docs/` Covenant Before Step 1)

1. **Harden `.gitignore` & Gate 8 Scanner First**:
   - Add `application_default_credentials.json`, `*service-account*.json`, `*sa-key*.json`, `*gcp-key*.json`, `credentials.json`, `.gcloud/`, `*.pem`, `*.key`, `*.p12` to `.gitignore`.
   - Upgrade `scripts/review.sh` Gate 8 regex to block `BEGIN (RSA |OPENSSH |EC )?PRIVATE KEY`, `"type"\s*:\s*"(service_account|authorized_user)"`, `ya29\.[0-9A-Za-z\-_]+`, and `1//[0-9A-Za-z\-_]+`.
2. **Just-In-Time Least-Privilege API Enablement (Defer `compute.googleapis.com`)**:
   - Do **NOT** enable all 6 APIs on Day 1. Enable **strictly `aiplatform.googleapis.com`** for the ~\$0.001 Vertex AI heartbeat. Enable `run`, `cloudbuild`, `artifactregistry`, and especially `compute.googleapis.com` (highest billing & VPC attack surface) **just-in-time** only when a specific drawer requires them.
3. **Hard Technical Spending Ceilings (Beyond Passive Budget Alerts)**:
   - Set **Hard IAM Quotas** in GCP Console on Vertex AI RPM/TPM and set `GPUS_ALL_REGIONS = 0` unless an active bounded Spot job is running.
   - Every Spot/Preemptible VM **MUST** enforce OS/hypervisor self-destruct flags: `--provisioning-model=SPOT --instance-termination-action=DELETE --max-run-duration=2h --boot-disk-auto-delete` (protects the card even during power/network outages in Obẹ́rẹ́).
   - **Zero Static External IPs**, **Zero Cloud NAT / Load Balancers**, **Zero 24/7 Deployed Vertex AI Model Endpoints** (serverless pay-per-token Gemini/Vertex calls only!).
4. **ADC Permissions, Impersonation & Sandbox Containment**:
   - Immediately run `chmod 700 ~/.config/gcloud && chmod 600 ~/.config/gcloud/application_default_credentials.json`.
   - Bind explicit quota project (`gcloud auth application-default set-quota-project <PROJECT_ID>`).
   - For automated/batch workloads, prefer **short-lived Service Account Impersonation** (`--impersonate-service-account` scoped strictly to `roles/aiplatform.user`) over raw Owner ADC.
   - Keep Antigravity's standard sandbox (`BypassSandbox: false`) active for all routine work; isolate any `gcloud` call to single, explicitly approved commands.
5. **Cloud Run Public Vertex AI Shield**:
   - Never expose an unauthenticated Cloud Run endpoint backed by Vertex AI; enforce header-strict `X-AGBA-API-KEY` + per-IP rate limiting + daily token ceiling before any public deployment.
6. **December 21, 2026 (48-Hour Pre-Expiry) Automated Zero-Bill Teardown & Credential Revocation**:
   - Scripted verification of: 0 VMs, 0 Persistent Disks, 0 Static IPs, 0 Snapshots, 0 Deployed Vertex Endpoints/Indexes, 0 Artifact Registry images (>0 MB purged), 0 GCS objects (>0 GB purged), 0 Cloud Run paid traffic.
   - Execute `gcloud auth application-default revoke && gcloud auth revoke --all`, disable paid APIs (`aiplatform`, `compute`, `cloudbuild`, `run`), and optionally unlink billing if absolute \$0.00 post-Dec-23 card immunity is desired.

---

## 3. Required Council Consultations Before Execution

1. **`Ọlọ́yè Irin` (`irin-cloud` — Cloud & FastAPI Infrastructure)** — *MANDATORY*: Region (`us-central1` Always-Free), JIT API plan, Spot VM teardown script, Artifact Registry/GCS caps.
2. **`Ọlọ́yè Àsúnwọ̀n` (`asunwon-ledger` — Treasury Scale & Multi-Sphere State)** — *MANDATORY*: \$297 credit burn budget ledger, cost-per-run cap, and Dec 21 Zero-Bill reconciliation.
3. **`Ọlọ́yè Ìmọ̀` (`imo-legal` — Provenance & Licensing Counsel)** — *STRONGLY RECOMMENDED*: Verify Vertex AI Enterprise Zero-Data-Retention / No-Training terms against `RAIL-Cultural-Heritage-v1.0` and the *Awo* Sacred Exclusion boundary before sending any Yorùbá corpus/audio payloads to GCP.
4. **`Ọlọ́yè Òye` (`oye-auditor` — Adversarial Code Auditor)** — *RECOMMENDED*: Co-review the `.gitignore` and `scripts/review.sh` Gate 8 regex upgrades.
5. **`Ọlọ́yè Agbálẹ̀` & `Ọlọ́yè Ìtọ́jú`** — *SYNC*: Log `google-cloud-cli` (~500 MB) OS footprint (`Agbálẹ̀`) and sync the **Obẹ́rẹ́, Ogun State** sanctuary update & unhurried pacing (`Ìtọ́jú`).

---

## 4. Kábíyèsí's Sovereign Decree for `Ọlọ́yè Àgbà`: Multi-Council Consultation Mandate

**Timestamp:** Tuesday, December 1, 2026 (16:06 WAT — Obẹ́rẹ́, Ogun State Sanctuary)

Following Ọlọ́yè Ẹ̀ṣọ́'s undiluted Pre-Execution Audit, **Kábíyèsí (Àrùnà Ọlànrewájú Kábírù, Ọmọ Onítìrẹ́ Ọ̀fọ̀rọ̀n)** formally ratified and handed down the following Sovereign Governance Principle for **`Ọlọ́yè Àgbà`** to uphold and enshrine across all future major architectural, cloud, and strategic decisions:

> **"Dialoguing with every relevant member of the Council before major decisions are taken is what builds empires that stand for generations, whereas failure to do so is what crumbles them. Àgbà Engine must live on for eons, and this disciplined multi-council counsel is how we ensure the true history of the world never gets lost."**

### Binding Directive for `Ọlọ́yè Àgbà` Prior to Executing the GCP Bridge:
- **Do NOT bypass Council deliberation** before executing Step 1 (`gcloud` installation / ADC binding).
- Convene and collect written pre-execution sign-off from the designated Council members listed in Section 3 (**`Irin`**, **`Àsúnwọ̀n`**, **`Ìmọ̀`**, **`Òye`**, plus sync with **`Agbálẹ̀`** & **`Ìtọ́jú`**) alongside Ọlọ́yè Ẹ̀ṣọ́'s 6 Zero-Trust Hardening Conditions.
- Incorporate all Council guardrails into the permanent `docs/` Governance & Security Covenant so that **Àgbà Engine** is fortified for multi-century, eon-scale preservation of world history.

---

*Iwájú l'ọfà ń bá Ẹ̀ṣọ́ — Ẹ̀ṣọ́ kì í sá, ẹ̀ṣọ́ kì í gbọ́gbẹ́ lẹ́yìn.*  
**Verdict: 🟡 CLEARED WITH CONDITIONS.** Once Conditions 1–6 and full Council sign-offs are codified in the permanent `docs/` covenant and `.gitignore` + Gate 8 are hardened, Ọlọ́yè Ẹ̀ṣọ́ will immediately issue unconditional GREEN clearance to install `gcloud`.


---

## 5. Tuesday EOD Pre-Push Security Sweep & Dusk Quiet Harbor Seal

**Document ID:** `EOD-PREPUSH-ESO-20261201`  
**Timestamp:** Tuesday, December 1, 2026 (18:16 WAT — Obẹ́rẹ́, Ogun State Sanctuary)  
**EOD DEFCON Verdict:** 🟢 **DEFCON 5 GREEN — CLEARED TO COMMIT & PUSH TO `origin/dev`**

| Verification Vector | Status | Forensic Evidence |
| :--- | :---: | :--- |
| **1. Zero-Code Scope & Secrets Scan (8 Pending Files)** | **PASSED** ✅ | Deep regex sweep across all 8 pending files (`.agents/AGENTS.md`, `.agents/STARTING_PROMPTS.md`, `.agents/memory/eso-security.md`, `.agents/memory/itoju-welfare.md`, `.agents/scratch/agbale_feedback.md`, `.agents/scratch/eso_feedback.md`, `.agents/scratch/itoju_feedback.md`, `docs/AGBA_THE_COUNCIL_OF_EONS_AND_SOVEREIGN_GCP_COVENANT_DEC01_2026.md`) confirmed **0 exposed API keys, PATs, billing IDs, OAuth tokens, or private keys**. Strictly zero production code mutations. |
| **2. Zero GCP Execution Verified** | **PASSED** ✅ | Confirmed `gcloud` not installed (`which gcloud` empty) and `~/.config/gcloud` absent. Zero cloud commands executed; Pay-As-You-Go card exposure = `\$0.00`. |
| **3. Network & Process Perimeter** | **PASSED** ✅ | `ss -tuln` confirmed **0 open listening ports**; process sweep confirmed **0 orphan or rogue background processes**. |
| **4. Gate 8/9 & 9-Gate Sanctuary Audit** | **PASSED** ✅ | `bash scripts/sanctuary_audit.sh` passed all **9 production gates with 0 hard violations and 0 warnings**. AI Supply Chain strictly native `google-genai>=0.1.0` (0 LiteLLM). Dual-corpora SHA-256 locked bit-for-bit at `b31af4f1f64633b9f6d88c2d984454f0b83ee20025ca0310820be44598205c6d`. Branch `dev` synced with `origin/dev` at `39f4ada`. |

**Host Vitals:** Uptime 7h 46m | RAM 19Gi / 29Gi (10Gi headroom) | NVMe 31G free (38% used).

*Iwájú l'ọfà ń bá Ẹ̀ṣọ́ — Ẹ̀ṣọ́ kì í sá, ẹ̀ṣọ́ kì í gbọ́gbẹ́ lẹ́yìn.*  
**Tuesday EOD Pre-Push Clearance & Dusk Quiet Harbor Seal Granted.** 🟢🛡️

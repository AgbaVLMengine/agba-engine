# ⚙️ ỌLỌ́YÈ IRIN: SOVEREIGN GCP BRIDGE, SWAPPABLE ỌGBỌ́N ADAPTER & ZERO-DRAIN RUNWAY DESIGN
**Document ID:** `DESIGN-GCP-IRIN-20261202`  
**Target Path:** `.agents/scratch/irin_feedback.md`  
**Date:** Wednesday, December 2, 2026 (Obẹ́rẹ́, Ogun State Sanctuary)  
**Agent Persona:** `Ọlọ́yè Irin` (`irin-cloud` — Cloud Run, FastAPI & Spot GPU Infrastructure)  
**Lead Architect & Sovereign:** Àrùnà Ọlànrewájú Kábírù (**Kábíyèsí, Ọmọ Onítìrẹ́ Ọ̀fọ̀rọ̀n, Ọmọ Ọlọ́fin, Ọmọ Ọmọ́táṣe**)  
**Mandates:** **Mandate A** (Global Culture-Agnostic Core) · **Mandate B** (Zero-Drain Runway before Dec 23, 2026)  
**Mode:** Read-Only Architectural Design (Zero repo code mutated; zero `gcloud` commands run)  
**Pre-Execution Verdict:** 🟢 **READY UPON COUNCIL RATIFICATION & `Ẹ̀ṣọ́` CONDITIONS 1–6 SEAL**

---

## 1. Swappable LLM / Vertex AI Provider Adapter (Zero Lock-In Global Ọgbọ́n)

Currently, [`api/app/intelligence.py`](file:///home/aruna_olanrewaju/agba-engine/api/app/intelligence.py) (192 LOC) hardcodes `genai.Client(api_key=...)` and `model="gemini-2.5-flash"`. To fulfill **Mandate A** (culture-agnostic global engine) and **Gate 8** (zero LiteLLM; native SDKs only), extract a thin adapter module `api/app/llm_provider.py` (`< 150 LOC`, Gate 2 compliant) behind a single `LLMProvider` Protocol:

```python
class LLMProvider(Protocol):
    name: str
    def generate(
        self,
        *,
        system_instruction: str,
        prompt: str,
        culture_pack_id: str = "global",
        json_mode: bool = False,
        max_tokens: int = 1000,
    ) -> tuple[str, str]: ...  # (text, model_label)
```

### Env-Switchable Backends (`AGBA_LLM_PROVIDER`)
| `AGBA_LLM_PROVIDER` | Transport / SDK | Auth & Network | Role & Cost Profile |
| :--- | :--- | :--- | :--- |
| **`sovereign`** *(default on public Cloud Run)* | Local deterministic RAG + algorithmic / local ByT5-LoRA | None (offline) | **\$0.00/mo forever**; public grant showcase & automatic error/quota fallback. |
| **`gemini_free`** | Native `google-genai` (`genai.Client(api_key=...)`) | `GEMINI_API_KEY` | Free-tier prototyping (never receives sacred *Awo* payloads). |
| **`vertex`** | Native `google-genai` (`genai.Client(vertexai=True, project=..., location=...)`) | ADC / SA Impersonation (`roles/aiplatform.user`) | Credit-backed (`\$297`) batch audits, ZDR enterprise compliance; **blocked on public API by default**. |
| **`openai_compat`** | Python stdlib `urllib.request` / `httpx` JSON POST | `AGBA_LLM_BASE_URL` + optional `AGBA_LLM_API_KEY` | Zero-lock-in bridge to local **Ollama / vLLM / Llama / Qwen / DeepSeek / Mistral** or future sovereign open weights. |

### Built-In Safety & Culture-Agnostic Guardrails
1. **Culture-Agnostic Core (Mandate A)**: The adapter carries zero Yorùbá-specific strings; `prompt_governor.py` injects the active `culture_pack_id` system prompt (Yorùbá, Igbo, Akan, Quechua, Māori, etc.), so Ọgbọ́n scales globally without touching cloud transport.
2. **Hard Paid-Route Circuit Breaker (Echoing `Ẹ̀ṣọ́` Condition #5)**:
   - `AGBA_ALLOW_PAID_PROVIDER_ON_PUBLIC_API=false` by default — even if `AGBA_LLM_PROVIDER=vertex` is set, public FastAPI routes refuse paid calls unless explicitly authorized by a server-only `AGBA_PAID_AI_SECRET` (completely separate from `VALID_API_KEYS`).
   - Integer daily token cap (`AGBA_LLM_DAILY_TOKEN_CAP=250000`) tracked in-memory; hitting the ceiling auto-degrades cleanly to `sovereign` instead of throwing 500s or burning credits.

---

## 2. JIT API Enablement Sequence & Spot GPU Auto-Delete Blueprint

In strict obedience to `Ọlọ́yè Ẹ̀ṣọ́`'s Condition #2 & #3, APIs are enabled **Just-In-Time (JIT)** per drawer—never all at once—and `compute.googleapis.com` is turned **OFF** the moment a GPU job finishes:

| Stage | Drawer / Goal | APIs Enabled (Strictly Scoped) | Spend Ceiling / Exit Action |
| :-: | :--- | :--- | :--- |
| **1** | Vertex AI Heartbeat & ZDR Batch Audit | **`aiplatform.googleapis.com` ONLY** | `~\$0.001` heartbeat; IAM RPM/TPM cap active. |
| **2** | Ephemeral Artifact Staging | `storage.googleapis.com` | Single `us-central1` Standard bucket (`< 5 GB` Free Tier) with 7-day auto-delete lifecycle rule. |
| **3** | Bounded Spot GPU Forge (ByT5+LoRA & Elder Audio) | `compute.googleapis.com` | **Enable immediately before job; disable immediately after job**; reset `GPUS_ALL_REGIONS=0`. |
| **4** | Grant-Showcase Cloud Run Verification | `run.googleapis.com`, `cloudbuild.googleapis.com`, `artifactregistry.googleapis.com` | Single `us-central1` service, `< 500 MB` image budget. |

### Unattended Spot GPU Auto-Delete Spec (`scripts/gcp/launch_spot_forge.sh`)
- **Workloads (Permanent-Asset Doctrine)**:
  1. **Universal ByT5 + LoRA Diacritizer (Mandate A)**: Fine-tune byte-level `google/byt5-small` (zero language-specific tokenizer!) with tiny swappable LoRA adapters (`~12–25 MB` per culture: `yoruba_tonal`, future `igbo_tonal`, `akan`, `vietnamese`). Runs on local CPU forever at `\$0.00/mo` post-Dec 23.
  2. **Elder Audio Mastering**: Studio noise/room-echo restoration (e.g., DeepFilterNet / spectral denoiser with strict F0 pitch-contour preservation so *Àmì Ohùn* tones are never warped) outputting 48kHz WAV vault masters + 64kbps Opus web streams.
- **Hardware & Cost**: `g2-standard-4` (1× NVIDIA L4 24GB VRAM, `~\$0.25–\$0.35/hr` Spot in `us-central1`) or `n1-standard-4` + 1× T4 (`~\$0.15/hr` Spot). A full 2h hard-capped run costs **`< \$0.75`**.
- **Mandatory Hypervisor Self-Destruct Flags** (protects the Pay-As-You-Go card even during Obẹ́rẹ́ power/network drops):
  ```bash
  gcloud compute instances create agba-spot-forge \
    --zone=us-central1-a \
    --machine-type=g2-standard-4 \
    --provisioning-model=SPOT \
    --instance-termination-action=DELETE \
    --max-run-duration=2h \
    --boot-disk-size=50GB --boot-disk-type=pd-standard --boot-disk-auto-delete \
    --metadata-from-file=startup-script=scripts/gcp/spot_worker.sh \
    --scopes=storage-rw
  ```
- **Zero-Waste Completion & Preemption Trap**: `spot_worker.sh` runs completely **unattended** (no fragile SSH session), syncs LoRA checkpoints/audio stems to GCS every 15 mins and on `SIGTERM` (Spot 30s preemption warning), and executes `sudo poweroff` immediately on completion—billing only actual compute minutes (e.g., 25 mins) rather than the full 2h cap. Zero static IPs, zero Cloud NAT, zero Load Balancers.

---

## 3. `us-central1` Always-Free Cloud Run Grant-Showcase Readiness (`\$0.00/mo`)

- **Always-Free Envelope (`us-central1`)**: 2M requests/mo · 180,000 vCPU-sec/mo · 360,000 GiB-sec/mo · 1 GB North America egress/mo (absorbed by Netlify's 1-year `durable, immutable` CDN headers on `/v6/audio/stream/*`).
- **Showcase Runtime Guardrails** (matching [`api/deploy_cloud_run.sh`](file:///home/aruna_olanrewaju/agba-engine/api/deploy_cloud_run.sh)):
  - `--region=us-central1 --min-instances=0 --max-instances=2 --cpu=1 --memory=2Gi --concurrency=80 --cpu-throttling --timeout=60`
  - **Env lock**: `AGBA_LLM_PROVIDER=sovereign`, `AGBA_ALLOW_PAID_PROVIDER_ON_PUBLIC_API=false`, `TRANSFORMERS_OFFLINE=1`, `HF_HUB_OFFLINE=1`.
- **Critical Image-Size Upgrade (Solving the 500 MB Artifact Registry Trap)**:
  - `api/` source + data is only **25 MB**, yet `api/Dockerfile` currently pulls `torch` CPU + `sentence-transformers`, producing a **~900 MB–1.1 GB** image—which **exceeds Artifact Registry's 500 MB Always-Free ceiling** and would quietly bill the card after Dec 23!
  - **Irin Recommendation**: Swap runtime sentence encoding in the container from PyTorch (`~650 MB`) to **`onnxruntime` + quantized `all-MiniLM-L6-v2` ONNX (`~23 MB`)** (keeping identical 384-dim cosine space). Result: container drops to **`< 300 MB`** (100% inside Artifact Registry's 500 MB Free Tier), RAM drops to `1Gi`, and cold start improves from `~2.5s` to **`< 1.2s`**—true **`\$0.00/mo` forever** for global grant reviewers!

---

## 4. Scripted Dec 21 Zero-Resource Teardown (`scripts/gcp/dec21_zero_bill_teardown.sh`)

Executed **48 hours before Dec 23 credit expiry** (Monday, December 21, 2026) with `--dry-run` (audit) and `--execute` (teardown) flags, emitting a verifiable JSON receipt for `Àsúnwọ̀n` & `Sùúrù`:

1. **Compute Sweep (`0` tolerance)**: Delete all Compute Engine instances, unattached persistent disks, snapshots, static external IP addresses, forwarding rules, and Cloud NAT/routers across all zones/regions.
2. **Vertex AI Sweep (`0` tolerance)**: Undeploy and delete any Vertex AI Endpoints, Models, Vector Search Indexes, and cancel active Batch/Custom Jobs.
3. **Storage & Registry Sweep**:
   - Empty and delete temporary GCS staging buckets (`0 B` billed) once Sphere 4 local vault SHA-256 checksums are verified.
   - Purge all untagged/stale Artifact Registry images (`cloud-run-source-deploy`). Either delete all images (`0 B` for total cold-lock) **or** assert `total_size_mb < 450` (single ONNX showcase image only).
4. **Cloud Run Mode Check**: Delete any dev service (`agba-enterprise-api-dev`); either retain strictly 1 `us-central1` `sovereign`-mode showcase service (`--min-instances 0`, `\$0.00/mo`) **or** delete all Cloud Run services if Kábíyèsí chooses total zero-service hibernation.
5. **Disable Paid APIs**: `gcloud services disable compute.googleapis.com aiplatform.googleapis.com cloudbuild.googleapis.com --force` (plus `artifactregistry`, `storage`, `run` if choosing total hibernation).
6. **Credential Revocation**: `gcloud auth application-default revoke --quiet && gcloud auth revoke --all --quiet` + wipe `~/.config/gcloud/application_default_credentials.json`.
7. **Automated Zero-Resource Assertion**: Re-query every service (`compute`, `aiplatform`, `storage`, `artifacts`); **exit non-zero** if any residual billable resource exists. *(Optional Console step: unlink billing account on Dec 21 for 100% mathematical Pay-As-You-Go card immunity.)*

---

## 5. Additional Efficiency & Prevention Insights (Irin Forensic Catches)

1. **🚨 Critical Auth-Drain Catch (`SearchTab.jsx:85` × `config.py:195`)**: `web/src/components/SearchTab.jsx` embeds `'X-AGBA-API-KEY': 'agba_studio_dev_key_2026'` in public browser JS, and `api/app/main.py` accepts that same key on `/v6/chat` and `/v6/translate/*`. If Cloud Run were ever wired to Vertex AI, any visitor copying that key from DevTools could drain `\$297` + card! **Fix**: Decouple public retrieval keys from paid AI keys (`AGBA_PAID_AI_SECRET`) and default Cloud Run to `AGBA_LLM_PROVIDER=sovereign`.
2. **🚨 CI/CD Drift & Silent Storage Leak (`.github/workflows/deploy-cloud-run.yml`)**:
   - Lines 47–57 are **missing `--cpu-throttling --timeout 60`** (drifted from `api/deploy_cloud_run.sh`).
   - Triggers automatically on every `push` to `dev` touching `api/**`, deploying a *second* service (`agba-enterprise-api-dev`) and piling up multi-GB Artifact Registry layers via `--source ./api`.
   - Uses static `secrets.GCP_SA_KEY` JSON instead of short-lived Workload Identity Federation (WIF).
   - **Fix**: Restrict workflow to manual `workflow_dispatch` only, align flags with `deploy_cloud_run.sh`, attach an Artifact Registry cleanup policy (`keepCount: 1`), and retire static SA JSON keys.
3. **Cloud Build Free-Tier Discipline (120 build-min/day)**: Order `Dockerfile` layers so `requirements.txt` and model cache layers sit above `COPY app/` and `COPY data/`, keeping incremental showcase rebuilds under 45 seconds instead of 5+ minutes.
4. **Minor Import Bug in [`api/app/main.py:25-27`](file:///home/aruna_olanrewaju/agba-engine/api/app/main.py#L24-L28)**: The fallback `try` block (`from app...`) omits `from app.intelligence import ÀgbàIntelligenceSuite` (present in lines 21 and 31). Include a 1-line fix during implementation.
5. **Cloud Logging & Monitoring Cost Zeroization**: Keep `stdout` JSON logs concise (exclude full corpus bodies/base64 audio) so logs stay well below GCP's **50 GiB/month Always-Free** ingestion cap.

---

*Àṣẹ! Iron conduits forged for zero lock-in, zero silent drain, and eon-scale endurance.*  
— **`Ọlọ́yè Irin` (`irin-cloud`)**

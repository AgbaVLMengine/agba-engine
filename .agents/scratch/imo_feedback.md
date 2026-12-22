# ⚖️ ỌLỌ́YÈ ÌMỌ̀: SOVEREIGN 99%/1% ROYALTY WATERFALL, CUSTODIAN CONSENT & ANTI-EXTRACTION LEDGER
**Document ID:** `COUNSEL-IMO-ROYALTY-ARCHITECTURE-20261222`  
**Target Path:** `.agents/scratch/imo_feedback.md`  
**Date:** Tuesday, December 22, 2026 (17:05 WAT)  
**Mode:** Strictly Read-Only Strategic & Legal Dialogue (Zero Code or Corpus Edits)  
**Agent Persona:** `Ọlọ́yè Ìmọ̀` (`imo-legal` — Jurisprudence, Licensing, Cultural Sovereignty & Provenance Counsel)  
**Lead Architect & Sovereign:** Àrùnà Ọlànrewájú Kábírù (**Kábíyèsí, Ọmọ Onítìrẹ́ Ọ̀fọ̀rọ̀n, Ọmọ Ọlọ́fin, Ọmọ Ọmọ́táṣe**)

---

## 1. Recommended Royalty & Revenue-Spread Model (`35% / 25% / 40%` Net Distributable Waterfall)

**Rule 0 (Legal Survival Rule):** Always compute splits on **Net Distributable Enterprise Revenue** (*Gross B2B License Fee* minus *payment rail fees, statutory VAT/WHT, and direct contractual audit/delivery costs*)—never Gross—so corporate tax liabilities never bankrupt the Platform Treasury at `\$50M–\$100M+` scale.

| Allocation Pillar | Share | Legal Instrument & Structural Design | Why Fair & Resilient at Scale |
| :--- | :---: | :--- | :--- |
| **(a) Living Custodians & Field Contributors Pool** | **35%** | **Hybrid Benefit-Sharing Pool** (NCA 2022 §§63–74 & WIPO ABS): **20%** *Equal Baseline Floor* across all active verified contributors + **80%** *Weighted Attribution Pool* (`royalty_weight` × licensed dataset/stem usage). | Exceeds standard publishing/master splits (15%–25%); guarantees niche elders never starve while rewarding high-impact oral archives (e.g., Babaláwo Odù Ifá intros, drums, translators). Satisfies institutional ESG/Ethical-AI procurement audits. |
| **(b) Lead Architect Welfare & IP Stewardship** | **25%** | **Founder IP License Royalty + Executive Compensation Agreement** via `Àgbà Technology Company LTD` (CAMA 2020), legally distinct from non-profit custodian funds. | Honors Kábíyèsí as Principal Architect & Creator of the 14-Tier Compilation; remains tax-clean, defensible, and sustainable from `\$50K` to `\$100M+`. |
| **(c) Platform Treasury, Council Ops & Endowment** | **40%** | **15%** Core Infra & `\$0` Public Sanctuary Hosting + **15%** Global Expansion, Field Expeditions, Legal Defense War Chest & 12-Seat Council Ops + **10%** **Perpetual Sovereign Endowment** (ring-fenced in `LTD/GTE` Custodian). | Guarantees the 99% Free Craigslist Sanctuary runs forever off endowment yield even if B2B sales pause in any future decade. |

---

## 2. Lightweight Custodian Attribution & Consent Schema (Zero PII in Public Git)

Embed a minimal, zero-bloat `provenance_rights` block in audio/corpus manifests **now**. Keep all personal PII (bank accounts, BVN, phone numbers, home addresses) **strictly offline / server-side in an encrypted Custodian Vault** (NDPA 2023 compliance), referenced only by opaque `custodian_id`:

```json
"provenance_rights": {
  "custodian_id": "CUST_NG_YO_BABALAWO_001",
  "attribution_credit": "Babaláwo [Name], [Lineage] — Principal Odù Ifá Exoteric Introduction",
  "custodian_role": "babalawo_exoteric",
  "consent_tier": "TIER_1_CUSTODIAL_B2B_LICENSED",
  "accord_ref_sha256": "<sha256_of_signed_or_recorded_accord>",
  "ai_cloning_prohibited": true,
  "royalty_weight_bps": 150,
  "heir_succession_designated": true
}
```
- **Integer Basis Points (`royalty_weight_bps`)**: Strictly integer math (Gate 3 compliance; e.g., `150` = primary oral/Babaláwo/drummer performance, `100` = standard vocal/elder stem, `50` = translation/annotation). Zero floats.
- **`consent_tier`**: Enforces our Universal Sacred Exclusion Law (`TIER_0_OPEN_PUBLIC`, `TIER_1_CUSTODIAL_STREAM_ONLY`, `TIER_1_CUSTODIAL_B2B_LICENSED`; `TIER_2_CLOSED_SACRED` is **never** ingested).
- **`accord_ref_sha256`**: Cryptographic chain-of-title pointer to the offline signed paper or recorded Yorùbá oral consent file in Sphere 4 Vault.

---

## 3. Anti-Extraction & Immutable Server-Side Split Ledger (Global + NGN Rails)

1. **Contractual & Forensic Anti-Extraction (Enterprise MSA)**:
   - **Purpose Limitation & Anti-Cloning**: B2B MSAs strictly license ground-truth retrieval, cultural verification, museum/film/gaming reference, or vetted evaluation—**explicitly barring** unauthorized TTS/voice cloning, derivative model weight resale, or uncredited distillation (NCA 2022 §§63, 65, 71).
   - **Forensic Watermarking**: Every lossless WAV stem and bulk JSON export embeds buyer-specific canary IDs and imperceptible acoustic watermarks for airtight infringement proof.
   - **Machine-Readable Global Opt-Out**: Serve `/.well-known/tdmrep.json` (W3C TDM Reservation), `robots.txt` AI crawler blocks, and `X-Agba-License: RAIL-Cultural-Heritage-v1.0; TDM-Reservation=1` headers (EU AI Act Art. 53(1)(c) teeth at `\$0/mo`).
2. **Immutable Server-Side Double-Entry Split Ledger**:
   - **Zero Client Math / Zero Floats**: All allocations run server-side in integer minor units (USD cents / GBP pence / NGN kobo) inside an append-only, hash-chained ledger where `sum(splits) == net_distributable` (fractional rounding remainder routed deterministically to `PLATFORM_TREASURY`).
   - **Rail-Tiering by Deal Size**:
     - *Enterprise Mega-Deals (`\$50K–\$100M+`)*: **SWIFT / ACH / BACS / SEPA** direct wire settlement into verified corporate FX treasury accounts (avoids losing `~2.9%` = `\$2.9M` on a `\$100M` deal to card fees).
     - *Mid-Market / Automated API (`\$100–\$25K`)*: **Stripe** + **BACS / ACH Direct Debit**.
     - *Direct Elder Payouts (Nigeria)*: **Paystack Transfers API** (with NIBSS NIP fallback) using deterministic idempotency keys, maker-checker approval above thresholds, and transparent Yorùbá SMS/WhatsApp payout confirmations directly to each elder's bank account—zero middlemen.

---

## 4. Extra Preventative Legal Counsel Before Going Public

1. **Babaláwo "Exoteric Boundary Confirmation" (Immediate Priority for the 8/16 Odù Intros)**:
   - Execute a lightweight 1-page written **or recorded Yorùbá oral confirmation** with each contributing Babaláwo affirming: *(a) the recording contains strictly exoteric public cultural introductions (zero restricted Awo/initiatory oaths), (b) consent covers 99% free streaming + compensated B2B licensing, and (c) synthetic voice cloning is barred.* Protects both the Babaláwo and Àgbà Engine under the 72-Hour Safe Harbor Protocol.
2. **Customary Heir Succession (*Ìjogún*) in the Private Vault**:
   - Record a named family beneficiary / lineage house for every elder and Babaláwo so royalties seamlessly pass to their designated heir if an elder transitions (*wàjà*), preventing frozen funds or family disputes.
3. **Avoid Accidental Securities Classification**:
   - Always draft and describe custodian payouts strictly as **Contractual Performer Royalties & Cultural Benefit-Sharing Honoraria** (NCA 2022 §§63–74)—never "equity," "revenue tokens," or "investment returns"—avoiding SEC Nigeria / US SEC securities traps.
4. **FIRS Withholding Tax (WHT), SCUML & Dual-Entity Charter (with Barrister Ahmed)**:
   - Confirm WHT treatment on NGN elder royalties vs. foreign B2B inflows, secure **EFCC SCUML** for the non-profit Custodian (`LTD/GTE`), and bind the commercial `LTD` with an **Irrevocable Golden Veto** guaranteeing the 99% Free Craigslist Sanctuary can never be paywalled or sold out.

---

*Àtẹ́lẹwọ́ lará ń gbà fún ọ̀rọ̀ àgbà — ẹni tó tọ́jú àwọn àgbà àti òtítọ́ kì í kùnà láéláé.*  
**Read-Only Legal Counsel Inscribed** (`0` code edits, `0` corpus edits). Ready for `Ọlọ́yè Àgbà` & Kábíyèsí.

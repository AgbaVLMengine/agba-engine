#!/usr/bin/env python3
"""
scripts/qa/linguistics_gates.py
100% Data-Blind, Culture-Agnostic G2 Linguistic & Orthography Engine.
Supports pre-NFC checks, invisible chars, exempt_phrases, bare_ascii_traps,
Skeleton-Match Canonical Orthography Lock, and deprecated_terms_map.
Gate 2 compliant (< 120 LOC).
"""
import re
import unicodedata

INVISIBLE_RX = re.compile(r"[\u200b-\u200d\u2060\ufeff\u00ad]")
TOKEN_RX = re.compile(r"[^\W\d_]+(?:[-'’][^\W\d_]+)*", re.UNICODE)


def strip_accents(text: str) -> str:
    return "".join(
        c for c in unicodedata.normalize("NFD", (text or "").lower())
        if unicodedata.category(c) != "Mn"
    )


def get_field(entity: dict, key: str):
    val = entity.get(key)
    return val if val not in (None, "", []) else (entity.get("details") or {}).get(key)


def _mask_exempt_phrases(text: str, exempt_rx) -> str:
    return exempt_rx.sub(" ", text) if exempt_rx else text


def check_g2_diacritics(nodes: list, cfg: dict) -> list:
    exempt_fields = set(cfg.get("exempt_fields", [])) | {"aliases"}
    fields = [f for f in cfg.get("scan_fields", []) if f not in exempt_fields]

    exempt_phrases = sorted(cfg.get("exempt_phrases", []), key=len, reverse=True)
    exempt_rx = (
        re.compile(r"(?<!\w)(" + "|".join(re.escape(p) for p in exempt_phrases) + r")(?!\w)", re.IGNORECASE)
        if exempt_phrases else None
    )

    traps = sorted(cfg.get("bare_ascii_traps", []), key=len, reverse=True)
    trap_rx = re.compile(r"(?<!\w)(" + "|".join(re.escape(t) for t in traps) + r")(?!\w)") if traps else None

    # Skeleton-Match Canonical Orthography Lock (single-token + multi-token)
    single_skel, multi_canon = {}, []
    for raw_canon in cfg.get("canonical_orthography", []):
        canon = unicodedata.normalize("NFC", raw_canon.strip())
        if not canon:
            continue
        skel = strip_accents(canon)
        if " " in canon:
            multi_canon.append((canon, skel))
        else:
            single_skel[skel] = canon

    dep_map = {
        unicodedata.normalize("NFC", k): unicodedata.normalize("NFC", v)
        for k, v in (cfg.get("deprecated_terms_map") or {}).items()
    }
    dep_rx = (
        re.compile(r"(?<!\w)(" + "|".join(re.escape(k) for k in sorted(dep_map, key=len, reverse=True)) + r")(?!\w)")
        if dep_map else None
    )

    hits = []
    for e in nodes:
        found_traps, skel_drift, dep_hits, meta = set(), set(), set(), []
        for k in fields:
            val = get_field(e, k)
            raw = " ".join(str(x) for x in val) if isinstance(val, list) else str(val or "")
            if not raw:
                continue
            nfc = unicodedata.normalize("NFC", raw)
            if cfg.get("check_nfc", True) and raw != nfc:
                meta.append(f"NON_NFC:{k}")
            if cfg.get("check_invisible_chars", True) and INVISIBLE_RX.search(raw):
                meta.append(f"INVISIBLE_CHAR:{k}")

            masked = _mask_exempt_phrases(nfc, exempt_rx)
            if trap_rx:
                found_traps.update(trap_rx.findall(masked))
            if dep_rx:
                for old in dep_rx.findall(masked):
                    dep_hits.add(f"{old}->{dep_map[old]}")
            if single_skel:
                for tok in TOKEN_RX.findall(masked):
                    sk = strip_accents(tok)
                    if sk in single_skel and tok.lower() != single_skel[sk].lower():
                        skel_drift.add(f"{tok}!={single_skel[sk]}")
            if multi_canon:
                masked_sk = strip_accents(masked)
                for canon, skel in multi_canon:
                    if skel in masked_sk and canon.lower() not in masked.lower():
                        skel_drift.add(f"MULTI_MISMATCH:{canon}")

        if found_traps or skel_drift or dep_hits or meta:
            hits.append({
                "id": e["id"],
                "traps": sorted(found_traps),
                "skeleton_drift": sorted(skel_drift),
                "deprecated": sorted(dep_hits),
                "meta": meta,
            })
    return hits

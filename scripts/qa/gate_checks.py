#!/usr/bin/env python3
"""
scripts/qa/gate_checks.py
Pure, stateless, 100% data-blind G1-G8 corpus quality gate functions.
Zero hardcoded cultures, entity IDs, scholar lists, or dates. Gate 2 (<= 220 LOC).
"""
import re
import unicodedata
from collections import Counter, defaultdict

INVISIBLE_RX = re.compile(r"[\u200b-\u200d\u2060\ufeff\u00ad]")
PAREN_RX = re.compile(r"\s*\([^)]*\)")


def strip_accents(text: str) -> str:
    return "".join(
        c for c in unicodedata.normalize("NFD", (text or "").lower())
        if unicodedata.category(c) != "Mn"
    )


def get_field(entity: dict, key: str):
    val = entity.get(key)
    return val if val not in (None, "", []) else (entity.get("details") or {}).get(key)


def build_corpus_indexes(corpus: list) -> dict:
    by_id, by_title, valid_targets, stripped_titles = {}, {}, set(), defaultdict(list)
    for e in corpus:
        eid = e.get("id", "")
        title = unicodedata.normalize("NFC", e.get("title", "") or "")
        base = unicodedata.normalize("NFC", PAREN_RX.sub("", title).strip())
        if eid:
            by_id[eid] = e
            valid_targets.add(eid)
        if title:
            by_title[title] = e
            valid_targets.add(title)
        if base:
            valid_targets.add(base)
            stripped_titles[strip_accents(base)].append(title)
    return {"by_id": by_id, "by_title": by_title, "valid_targets": valid_targets, "stripped_titles": stripped_titles}


def check_g1_relatives(nodes: list, idx: dict, ui_cap: int, cfg: dict) -> list:
    min_rels = cfg.get("min_related_entities", 6)
    uf_mode = cfg.get("underflow_mode", "fail")
    wave_ids = set(cfg.get("wave_entity_ids", []))
    valid = idx["valid_targets"]
    hits = []
    for e in nodes:
        rels = e.get("related_entities") or []
        issues = []
        if len(rels) > ui_cap:
            issues.append(f"UI_CLIPPED({len(rels)}>{ui_cap}):{rels[ui_cap:]}")
        check_uf = (uf_mode == "fail") or (wave_ids and e["id"] in wave_ids)
        if check_uf and len(rels) < min_rels:
            issues.append(f"UNDERFLOW({len(rels)}<{min_rels})")
        if cfg.get("check_dangling_pointers", True):
            dangling = [r for r in rels if unicodedata.normalize("NFC", str(r)) not in valid]
            if dangling:
                issues.append(f"DANGLING:{dangling}")
        if issues:
            hits.append({"id": e["id"], "issues": issues})
    return hits


def check_g2_diacritics(nodes: list, cfg: dict) -> list:
    fields = [f for f in cfg.get("scan_fields", []) if f not in set(cfg.get("exempt_fields", []))]
    traps = sorted(cfg.get("bare_ascii_traps", []), key=len, reverse=True)
    trap_rx = re.compile(r"(?<!\w)(" + "|".join(re.escape(t) for t in traps) + r")(?!\w)") if traps else None
    hits = []
    for e in nodes:
        found, meta = set(), []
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
            if trap_rx:
                found.update(trap_rx.findall(nfc))
        if found or meta:
            hits.append({"id": e["id"], "traps": sorted(found), "meta": meta})
    return hits


def check_g3_depth(nodes: list, cfg: dict) -> list:
    min_provs = cfg.get("min_proverbs", 3)
    floors = {k: v for k, v in cfg.items() if k != "min_proverbs"}
    hits = []
    for e in nodes:
        weak = []
        for k, floor in floors.items():
            ln = len(str(get_field(e, k) or "").strip())
            if ln < floor:
                weak.append(f"{k}:{ln}<{floor}")
        raw_p = get_field(e, "proverbs_and_oral_traditions")
        plist = [raw_p] if isinstance(raw_p, str) else (raw_p or [])
        norm_p = {
            unicodedata.normalize("NFC", p).strip().lower().rstrip(".,;:")
            for p in plist if isinstance(p, str) and p.strip()
        }
        if len(norm_p) < min_provs:
            weak.append(f"proverbs:{len(norm_p)}<{min_provs}")
        if weak:
            hits.append({"id": e["id"], "weak": weak})
    return hits


def check_g4_schema(nodes: list, ui_cfg: dict, extracted_ui_keys: set) -> list:
    req_keys = ui_cfg.get("required_detail_keys", [])
    mirror_keys = ui_cfg.get("mirror_keys", [])
    legacy_keys = ui_cfg.get("forbidden_legacy_keys", [])
    hits = []
    for e in nodes:
        d = e.get("details") or {}
        issues = []
        for lk in legacy_keys:
            if (e.get(lk) or d.get(lk)) and lk not in extracted_ui_keys:
                issues.append(f"UNREAD_LEGACY_KEY:{lk}")
        for rk in req_keys:
            if rk in extracted_ui_keys and not d.get(rk):
                issues.append(f"MISSING_UI_KEY:{rk}")
        for mk in mirror_keys:
            if e.get(mk) not in (None, "", []) and e.get(mk) != d.get(mk):
                issues.append(f"MIRROR_DRIFT:{mk}")
        if issues:
            hits.append({"id": e["id"], "issues": issues})
    return hits


def check_g5_subvariants(nodes: list, idx: dict) -> list:
    by_id, by_title, stripped = idx["by_id"], idx["by_title"], idx["stripped_titles"]
    hits = []
    for e in nodes:
        issues = []
        for sv in e.get("sub_variants") or []:
            s = sv if isinstance(sv, str) else sv.get("title", "")
            if "_" in s:
                issues.append(f"RAW_SLUG:{s}")
            elif s in by_id and by_id[s].get("title") != s:
                issues.append(f"ID_NOT_TITLE:{s}->{by_id[s].get('title')}")
            elif unicodedata.normalize("NFC", s) not in by_title:
                sc = strip_accents(PAREN_RX.sub("", s).strip())
                if sc in stripped:
                    issues.append(f"TITLE_MISMATCH:{s}->{stripped[sc][0]}")
        if issues:
            hits.append({"id": e["id"], "issues": issues})
    return hits


def check_g6_provenance(nodes: list, cfg: dict) -> list:
    max_shared = cfg.get("max_shared_citation_count", 2)
    counts = Counter(str(get_field(e, "provenance_and_citations") or "").strip() for e in nodes)
    hits = []
    for e in nodes:
        p = str(get_field(e, "provenance_and_citations") or "").strip()
        if not p:
            hits.append({"id": e["id"], "issue": "EMPTY_PROVENANCE"})
        elif counts[p] > max_shared:
            hits.append({"id": e["id"], "issue": f"BLANKET_CITATION(shared={counts[p]})"})
    return hits


def check_g7_neutrality_security(nodes: list, cfg: dict, scan_fields: list) -> list:
    groups = [
        ("NEUTRALITY", cfg.get("banned_neutrality_patterns", [])),
        ("INJECTION", cfg.get("injection_patterns", [])),
        ("PII_OR_TOKEN", cfg.get("pii_token_patterns", [])),
    ]
    compiled = [(lbl, p, re.compile(p, re.IGNORECASE)) for lbl, pats in groups for p in pats]
    fields = list(dict.fromkeys(scan_fields + ["provenance_and_citations"]))
    hits = []
    for e in nodes:
        blob = " ".join(str(get_field(e, k) or "") for k in fields)
        issues = [f"{lbl}:{pat}" for lbl, pat, rx in compiled if rx.search(blob)]
        if issues:
            hits.append({"id": e["id"], "issues": issues})
    return hits


def check_g8_aliases(nodes: list, corpus: list, idx: dict, cfg: dict) -> list:
    min_len = cfg.get("min_alias_len", 3)
    ignored = set(cfg.get("ignore_generic_english_aliases", []))
    cat_ids = {e["id"] for e in nodes}
    by_id = idx["by_id"]
    alias_map = defaultdict(dict)
    for c in corpus:
        base = strip_accents(PAREN_RX.sub("", c.get("title", "")).strip())
        keys = {base} | {strip_accents(a).strip() for a in (c.get("aliases") or [])}
        for k in keys:
            if len(k) >= min_len and k not in ignored:
                alias_map[k][c["id"]] = c
    hits = []
    for alias, ent_map in sorted(alias_map.items()):
        if len(ent_map) < 2 or not (set(ent_map) & cat_ids):
            continue
        ids = sorted(ent_map.keys())
        is_shadow = any(
            (b in (by_id[a].get("sub_variants") or []))
            or (strip_accents(by_id[b].get("title", "")) in {
                strip_accents(s if isinstance(s, str) else s.get("title", ""))
                for s in (by_id[a].get("sub_variants") or [])
            })
            or (
                strip_accents(str(get_field(by_id[b], "sovereign_parent") or ""))
                == strip_accents(by_id[a].get("title", ""))
            )
            for a in ids for b in ids if a != b
        )
        kind = "PARENT_SHADOW_ALIAS" if is_shadow else "TRUE_DISAMBIGUATION_FORK"
        hits.append({"alias": alias, "type": kind, "entities": ids})
    return hits


def check_audio_parity(repo_root, cfg: dict) -> list:
    if not cfg:
        return []
    import json
    idx_path = repo_root / cfg["index_path"]
    pub_dir, aud_dir = repo_root / cfg["public_dir"], repo_root / cfg["audio_dir"]
    url_rx = re.compile(cfg["url_regex"])
    banned_ext = {x.lower() for x in cfg.get("forbidden_extensions", [".wav"])}
    hits = []
    audio_idx = json.loads(idx_path.read_text(encoding="utf-8"))
    for key, val in audio_idx.items():
        u = val if isinstance(val, str) else (val.get("url") or val.get("audio_url") or "")
        if not url_rx.match(u):
            hits.append({"key": key, "issue": f"BAD_URL_FORMAT:{u}"})
        elif not (pub_dir / u.lstrip("/")).is_file():
            hits.append({"key": key, "issue": f"MISSING_ON_DISK:{u}"})
    if aud_dir.is_dir():
        for f in sorted(aud_dir.iterdir()):
            if f.is_file() and f.suffix.lower() in banned_ext:
                hits.append({"file": f.name, "issue": f"FORBIDDEN_EXTENSION:{f.suffix}"})
    return hits

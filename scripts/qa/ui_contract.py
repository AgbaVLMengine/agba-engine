#!/usr/bin/env python3
"""
scripts/qa/ui_contract.py
Comment-stripped static JSX contract extractor (zero eval/exec/subprocess).
Gate 2 compliant (<= 70 LOC).
"""
import re
from pathlib import Path

SLICE_RX = re.compile(
    r"\b(?:\(\s*)?relatedMatches(?:\s*\|\|\s*\[\s*\])?\s*\)?\s*\??\.\s*slice\(\s*(?:0\s*,\s*)?(\d+)\s*\)",
    re.MULTILINE,
)
MAP_RX = re.compile(r"\brelatedMatches\b[^\n;]*\.\s*map\s*\(")
RESOLVER_LIMIT_RX = re.compile(r"\bresolveKnowledgeGraphRelatives\s*\([^,]+,[^,]+,\s*(\d+)\s*\)")
DETAIL_KEY_RX = re.compile(
    r"\bdetails\??(?:\.([a-zA-Z_][a-zA-Z0-9_]*)|\[\s*['\"]([a-zA-Z_][a-zA-Z0-9_]*)['\"]\s*\])"
)


def strip_js_comments(src: str) -> str:
    src = re.sub(r"/\*[\s\S]*?\*/", "", src)
    return re.sub(r"(?<!:)//[^\n]*", "", src)


def extract_ui_contract(repo_root: Path, ui_cfg: dict) -> dict:
    deck_rel = ui_cfg["bento_deck_path"]
    deck_src = strip_js_comments((repo_root / deck_rel).read_text(encoding="utf-8"))

    slice_match = SLICE_RX.search(deck_src)
    if slice_match:
        rendered_cap = int(slice_match.group(1))
    elif MAP_RX.search(deck_src):
        search_rel = ui_cfg.get("search_tab_path", "web/src/components/SearchTab.jsx")
        search_src = strip_js_comments((repo_root / search_rel).read_text(encoding="utf-8"))
        res_match = RESOLVER_LIMIT_RX.search(search_src)
        if not res_match:
            raise RuntimeError("UI_CONTRACT_PARSE_ERROR: resolver limit not found in SearchTab")
        rendered_cap = int(res_match.group(1))
    else:
        raise RuntimeError("UI_CONTRACT_PARSE_ERROR: relatedMatches reference missing in BentoDeck")

    extracted_keys = set()
    for rel_path in ui_cfg.get("ui_consumer_files", [deck_rel]):
        clean = strip_js_comments((repo_root / rel_path).read_text(encoding="utf-8"))
        for dot_k, brk_k in DETAIL_KEY_RX.findall(clean):
            extracted_keys.add(dot_k or brk_k)

    min_keys = ui_cfg.get("min_extracted_detail_keys", 8)
    if len(extracted_keys) < min_keys:
        raise RuntimeError(
            f"UI_CONTRACT_PARSE_ERROR: extracted only {len(extracted_keys)} keys (< {min_keys})"
        )

    return {
        "rendered_relatives_cap": rendered_cap,
        "extracted_detail_keys": sorted(extracted_keys),
    }


def check_provenance_drawer_guard(repo_root: Path, ui_cfg: dict) -> list:
    drawer_rel = ui_cfg.get("provenance_drawer_path")
    pats = ui_cfg.get("forbidden_drawer_fallback_patterns", [])
    if not drawer_rel or not pats:
        return []
    clean = strip_js_comments((repo_root / drawer_rel).read_text(encoding="utf-8"))
    hits = [p for p in pats if re.search(p, clean, re.IGNORECASE)]
    return [{"file": drawer_rel, "forbidden_patterns": hits}] if hits else []

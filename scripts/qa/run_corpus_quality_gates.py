#!/usr/bin/env python3
"""
scripts/qa/run_corpus_quality_gates.py
100% Data-Blind, Culture-Agnostic 8-Gate QA CLI Coordinator.
Zero hardcoded cultures, entity IDs, scholar lists, or dates. Gate 2 (<= 120 LOC).
"""
import argparse
import hashlib
import json
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from scripts.qa.gate_checks import (
    build_corpus_indexes,
    check_audio_parity,
    check_g1_relatives,
    check_g3_depth,
    check_g4_schema,
    check_g5_subvariants,
    check_g6_provenance,
    check_g7_neutrality_security,
    check_g8_aliases,
)
from scripts.qa.linguistics_gates import check_g2_diacritics
from scripts.qa.ui_contract import check_provenance_drawer_guard, extract_ui_contract


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        while chunk := f.read(65536):
            h.update(chunk)
    return h.hexdigest()


def parse_args():
    ap = argparse.ArgumentParser(description="Data-Blind 8-Gate Corpus Quality Harness")
    ap.add_argument("--rules", required=True, help="Path to external JSON rule pack")
    ap.add_argument("--corpus", default=None, help="Primary corpus JSON override")
    ap.add_argument("--mirror-corpus", default=None, help="Mirror corpus JSON override")
    ap.add_argument("--category", default=None, help="Target category override")
    ap.add_argument("--json-out", default=".agents/scratch/cat02_8gate_baseline.json", help="Verbose report path")
    ap.add_argument("--baseline", "--report-only", dest="baseline", action="store_true", help="Exit 0 after red capture")
    return ap.parse_args()


def main():
    args = parse_args()
    rules = json.loads((REPO_ROOT / args.rules).read_text(encoding="utf-8"))
    api_path = REPO_ROOT / (args.corpus or rules["corpora"]["api"])
    web_path = REPO_ROOT / (args.mirror_corpus or rules["corpora"]["web"])

    api_sha, web_sha = sha256_file(api_path), sha256_file(web_path)
    if api_sha != web_sha:
        print(f"FATAL: Dual-corpora SHA-256 drift! API={api_sha} != WEB={web_sha}", file=sys.stderr)
        sys.exit(1)

    corpus = json.loads(web_path.read_text(encoding="utf-8"))
    category = args.category or rules["default_category"]
    nodes = [e for e in corpus if e.get("category") == category]
    idx = build_corpus_indexes(corpus)
    ui = extract_ui_contract(REPO_ROOT, rules["ui_contracts"])

    results = {
        "G1_UI_Slice_And_Graph": check_g1_relatives(nodes, idx, ui["rendered_relatives_cap"], rules["g1_relatives"]),
        "G2_14Tier_Diacritics": check_g2_diacritics(nodes, rules["g2_diacritics"]),
        "G3_AllTier_Depth": check_g3_depth(nodes, rules["g3_depth_floors"]),
        "G4_Schema_And_Mirror": check_g4_schema(nodes, rules["ui_contracts"], set(ui["extracted_detail_keys"])),
        "G5_SubVariants_Sync": check_g5_subvariants(nodes, idx),
        "G6_Provenance_Hygiene": check_g6_provenance(nodes, rules["g6_provenance"]),
        "G7_Neutrality_Security": check_g7_neutrality_security(
            nodes, rules["g7_neutrality_and_security"], rules["g2_diacritics"]["scan_fields"]
        ),
        "G8_Alias_Collisions": check_g8_aliases(nodes, corpus, idx, rules["g8_aliases"]),
        "UI_Provenance_Guard": check_provenance_drawer_guard(REPO_ROOT, rules["ui_contracts"]),
        "UI_Audio_Disk_Parity": check_audio_parity(REPO_ROOT, rules.get("audio_parity", {})),
    }

    report = {
        "schema_version": rules.get("schema_version", "1.0"),
        "rule_pack_id": rules["rule_pack_id"],
        "culture_iso": rules.get("culture_iso", "global"),
        "category": category,
        "corpus_sha256": api_sha,
        "corpus_total": len(corpus),
        "category_total": len(nodes),
        "ui_contract": ui,
        "summary": {k: len(v) for k, v in results.items()},
        "details": results,
    }
    out_path = REPO_ROOT / args.json_out
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"SHA-256 Lockstep: {api_sha[:16]}... | Corpus: {len(corpus)} | Category: {len(nodes)} | UI Cap: {ui['rendered_relatives_cap']}")
    print("| Gate | Violations | Status |")
    print("| :--- | :---: | :---: |")
    total = 0
    for gate, items in results.items():
        cnt = len(items)
        total += cnt
        print(f"| {gate} | {cnt} | {'🔴 RED' if cnt else '🟢 GREEN'} |")
    print(f"Verbose report: {args.json_out}")

    if total > 0 and not args.baseline:
        sys.exit(1)


if __name__ == "__main__":
    main()

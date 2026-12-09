#!/usr/bin/env python3
"""Drawer 2 — Category 2 Wave 1 Purification Runner (Òye 7-Step Deterministic Order)."""
import argparse, hashlib, json, os, re, sys, unicodedata
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
API_PATH = REPO_ROOT / "api/data/yoruba_corpus_1007_NORMALIZED.json"
WEB_PATH = REPO_ROOT / "web/src/data/yoruba_master_corpus.json"
PAYLOAD_PATH = REPO_ROOT / "scripts/data/batches/cat2_wave1_purification.json"
TARGET_CAT = "Monarchy, Royal Regalia & Governance"
ZW_RE = re.compile(r"[\u200b-\u200d\u2060\ufeff\u00ad]")
SKIP_SPAN_RE = re.compile(r"https?://\S+|\"[^\"]*(?:History|Kingdoms|Sociology|Spectacle|Consulate|Land Law|Art and Language)[^\"]*\"")


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def clean_nfc(val):
    if isinstance(val, str):
        return unicodedata.normalize("NFC", ZW_RE.sub("", val))
    if isinstance(val, list):
        return [clean_nfc(v) for v in val]
    if isinstance(val, dict):
        return {k: clean_nfc(v) for k, v in val.items()}
    return val


def build_prose_replacer(mapping: dict):
    keys = sorted(mapping.keys(), key=len, reverse=True)
    pat = re.compile(r"(?<![A-Za-zÀ-ÿ\u1E00-\u1EFF])(" + "|".join(re.escape(k) for k in keys) + r")(?![A-Za-zÀ-ÿ\u1E00-\u1EFF])")

    def replace_text(text: str) -> tuple[str, int]:
        count, out, last = 0, [], 0
        for skip in SKIP_SPAN_RE.finditer(text):
            seg, n = pat.subn(lambda m: mapping[m.group(0)], text[last:skip.start()])
            out.extend([seg, skip.group(0)])
            count, last = count + n, skip.end()
        tail, n = pat.subn(lambda m: mapping[m.group(0)], text[last:])
        out.append(tail)
        return "".join(out), count + n

    return replace_text


def atomic_write_json(path: Path, data) -> str:
    tmp = path.parent / f".{path.name}.tmp"
    raw = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    try:
        with open(tmp, "w", encoding="utf-8") as fh:
            fh.write(raw); fh.flush(); os.fsync(fh.fileno())
        os.replace(tmp, path)
    finally:
        if tmp.exists():
            tmp.unlink()
    return sha256_file(path)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    print(f"PAYLOAD SHA-256: {sha256_file(PAYLOAD_PATH)}")
    payload = json.loads(PAYLOAD_PATH.read_text(encoding="utf-8"))
    inv = payload["expected_invariants"]
    corpus = json.loads(API_PATH.read_text(encoding="utf-8"))
    by_id = {e["id"]: e for e in corpus}
    pre_ids = set(by_id.keys())
    assert len(corpus) == inv["pre_corpus_count"], f"Expected {inv['pre_corpus_count']}, got {len(corpus)}"
    for nid in inv["expected_new_ids"]:
        assert nid not in by_id, f"Idempotency abort: {nid} already present"

    # Step 1: Insert new entities (+1 oyo_mesi)
    for ent in payload["new_entities"]:
        ent["details"] = {k: v for k, v in ent.items() if k != "details"}
        corpus.append(ent); by_id[ent["id"]] = ent

    # Step 2: Key migration (curatorial_guidelines -> curatorial_and_ethical_guidelines)
    migrated = 0
    for ent in (e for e in corpus if e.get("category") == TARGET_CAT):
        det = ent.setdefault("details", {})
        val = ent.pop("curatorial_guidelines", None) or det.pop("curatorial_guidelines", None)
        det.pop("curatorial_guidelines", None)
        if val and not ent.get("curatorial_and_ethical_guidelines"):
            ent["curatorial_and_ethical_guidelines"] = val
            migrated += 1

    # Step 3: Declarative per-entity patches
    for eid, patch in payload["entity_patches"].items():
        ent = by_id[eid]
        for old_s, new_s in patch.get("replace_exact", []):
            for sf in payload["scan_fields"]:
                if isinstance(ent.get(sf), str):
                    ent[sf] = ent[sf].replace(old_s, new_s)
        if "prune_aliases" in patch:
            drop = {a.lower() for a in patch["prune_aliases"]}
            ent["aliases"] = [a for a in ent.get("aliases", []) if a.lower() not in drop]
        for k, v in patch.items():
            if k not in ("prune_aliases", "replace_exact"):
                ent[k] = v

    # Step 4: Interior prose diacritics pass
    replace_text, diacritic_subs = build_prose_replacer(payload["prose_diacritic_map"]), 0
    for ent in (e for e in corpus if e.get("category") == TARGET_CAT):
        for sf in payload["scan_fields"]:
            val = ent.get(sf)
            if isinstance(val, str):
                ent[sf], n = replace_text(val); diacritic_subs += n
            elif isinstance(val, list):
                res = []
                for item in val:
                    if isinstance(item, str):
                        item, n = replace_text(item); diacritic_subs += n
                    res.append(item)
                ent[sf] = res

    # Step 5 & 6: NFC + zero-width strip & symmetric root <-> details mirroring
    for ent in (e for e in corpus if e.get("category") == TARGET_CAT):
        for k in list(ent.keys()):
            if k != "details":
                ent[k] = clean_nfc(ent[k])
        det = ent.setdefault("details", {})
        for mk in payload["mirror_keys"]:
            if mk in ent: det[mk] = clean_nfc(ent[mk])
            elif mk in det: ent[mk] = clean_nfc(det[mk])

    # Step 7: Post-flight assertions + atomic write
    assert len(corpus) == inv["post_corpus_count"]
    assert {e["id"] for e in corpus} == pre_ids | set(inv["expected_new_ids"]), "Immutable ID lock violated"
    for ent in (e for e in corpus if e.get("category") == TARGET_CAT):
        assert "curatorial_guidelines" not in ent and "curatorial_guidelines" not in ent.get("details", {})
        c4 = {s.lower() for s in ent.get("sub_variants", []) if isinstance(s, str)}
        c6 = {s.lower() for s in ent.get("related_entities", []) if isinstance(s, str)}
        assert not (c4 & c6), f"Disjointness breach on {ent['id']}: {c4 & c6}"

    print(f"SUMMARY: new={len(payload['new_entities'])} | key_migrated={migrated} | patched={len(payload['entity_patches'])} | diacritic_subs={diacritic_subs} | post_total={len(corpus)}")
    if args.dry_run:
        print("DRY-RUN PASS: Zero files written.")
        return 0
    api_sha, web_sha = atomic_write_json(API_PATH, corpus), atomic_write_json(WEB_PATH, corpus)
    assert api_sha == web_sha, f"Parity breach: {api_sha} != {web_sha}"
    print(f"LIVE WRITE CERTIFIED | DUAL-CORPORA SHA-256: {api_sha}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

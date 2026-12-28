#!/usr/bin/env python3
"""Drawer C — Global Mechanical Corpus Purification Sweep (< 150 LOC, python3 -B)."""
import argparse, hashlib, json, os, re, sys, unicodedata
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
API_PATH = REPO_ROOT / "api/data/yoruba_corpus_1007_NORMALIZED.json"
WEB_PATH = REPO_ROOT / "web/src/data/yoruba_master_corpus.json"
PAYLOAD_PATH = REPO_ROOT / "scripts/data/batches/drawerC_global_mechanical_sweep.json"
ZW_RE = re.compile(r"[\u200b-\u200d\u2060\ufeff\u00ad]")
SKIP_RE = re.compile(r"https?://\S+|\"[^\"]*(?:History|Kingdoms|Sociology|Spectacle|Consulate|Land Law|Art and Language)[^\"]*\"|\bOgun\s+(?:State|River)\b")
WORD_CLS = r"A-Za-zÀ-ÿ\u1E00-\u1EFF\u0300-\u036f"
TOKEN_RE = re.compile(rf"[{WORD_CLS}]+(?:-[{WORD_CLS}]+)*")


def sha256_file(path: Path) -> str: return hashlib.sha256(path.read_bytes()).hexdigest()
def strip_accents(text: str) -> str: return "".join(c for c in unicodedata.normalize("NFD", text) if unicodedata.category(c) != "Mn")


def clean_nfc(val):
    if isinstance(val, str): return unicodedata.normalize("NFC", ZW_RE.sub("", val))
    if isinstance(val, list): return [clean_nfc(v) for v in val]
    if isinstance(val, dict): return {k: clean_nfc(v) for k, v in val.items()}
    return val
def build_transformers(payload: dict):
    exact_pairs = payload["global_exact_replacements"]
    ascii_map = payload["bare_ascii_prose_map"]
    ascii_re = re.compile(rf"(?<![{WORD_CLS}])(" + "|".join(re.escape(k) for k in sorted(ascii_map, key=len, reverse=True)) + rf")(?![{WORD_CLS}])")
    skel_single = {strip_accents(c).lower(): c for c in payload["canonical_skeleton_orthography"] if " " not in c}
    skel_multi = [(strip_accents(c).lower(), c, re.compile(rf"(?<![{WORD_CLS}])" + r"\s+".join(rf"[{WORD_CLS}]+" for _ in c.split()) + rf"(?![{WORD_CLS}])")) for c in payload["canonical_skeleton_orthography"] if " " in c]

    def transform_seg(seg: str) -> tuple[str, int]:
        hits = 0
        for old_s, new_s in exact_pairs:
            if old_s in seg: hits += seg.count(old_s); seg = seg.replace(old_s, new_s)
        for sk_m, canon, pat_m in skel_multi:
            def _rep_m(m):
                nonlocal hits
                if strip_accents(m.group(0)).lower() == sk_m and m.group(0) != canon:
                    hits += 1; return canon
                return m.group(0)
            seg = pat_m.sub(_rep_m, seg)
        def _rep_tok(m):
            nonlocal hits
            tok = m.group(0); canon = skel_single.get(strip_accents(tok).lower())
            if canon:
                rep = canon.lower() if tok.islower() else canon
                if tok != rep: hits += 1; return rep
            return tok
        seg = TOKEN_RE.sub(_rep_tok, seg)
        seg, n = ascii_re.subn(lambda m: ascii_map[m.group(0)], seg)
        return seg, hits + n

    def transform_text(text: str) -> tuple[str, int]:
        out, last, total = [], 0, 0
        for sk in SKIP_RE.finditer(text):
            seg, n = transform_seg(text[last:sk.start()])
            out.extend([seg, sk.group(0)]); total += n; last = sk.end()
        tail, n = transform_seg(text[last:])
        out.append(tail)
        return "".join(out), total + n
    return transform_text


def atomic_write_json(path: Path, data) -> str:
    tmp = path.parent / f".{path.name}.tmp"
    raw = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    try:
        with open(tmp, "w", encoding="utf-8") as fh:
            fh.write(raw); fh.flush(); os.fsync(fh.fileno())
        os.replace(tmp, path)
    finally:
        if tmp.exists(): tmp.unlink()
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
    assert len(corpus) == inv["expected_corpus_count"]

    migrated = 0
    for ent in corpus:
        det = ent.setdefault("details", {})
        val = ent.pop("curatorial_guidelines", None) or det.pop("curatorial_guidelines", None)
        det.pop("curatorial_guidelines", None)
        if val and not ent.get("curatorial_and_ethical_guidelines"):
            ent["curatorial_and_ethical_guidelines"] = val; migrated += 1

    for eid, patch in payload["entity_patches"].items():
        ent = by_id[eid]
        if "prune_aliases" in patch:
            drop = {a.lower() for a in patch["prune_aliases"]}
            ent["aliases"] = [a for a in ent.get("aliases", []) if a.lower() not in drop]
        if "replace_alias" in patch:
            old_a, new_a = patch["replace_alias"]
            ent["aliases"] = [new_a if a.lower() == old_a.lower() else a for a in ent.get("aliases", [])]
        if "add_aliases" in patch:
            cur = ent.setdefault("aliases", []); low = {a.lower() for a in cur}
            for a in patch["add_aliases"]:
                if a.lower() not in low: cur.append(a); low.add(a.lower())
        for k, v in patch.items():
            if k not in ("prune_aliases", "add_aliases", "replace_alias"): ent[k] = v

    transform_text, total_subs = build_transformers(payload), 0
    for ent in corpus:
        for sf in payload["scan_fields"]:
            val = ent.get(sf)
            if isinstance(val, str): ent[sf], n = transform_text(val); total_subs += n
            elif isinstance(val, list):
                res = []
                for item in val:
                    if isinstance(item, str): item, n = transform_text(item); total_subs += n
                    res.append(item)
                ent[sf] = res
        if isinstance(ent.get("sub_variants"), list):
            ent["sub_variants"] = [transform_text(sv)[0] if (isinstance(sv, str) and sv not in by_id) else sv for sv in ent["sub_variants"]]
        if isinstance(ent.get("related_entities"), list):
            ent["related_entities"] = ["Ojú Odù Mẹ́rìndínlógún" if r == "Ojú Odù Méjìdínlógún" else r for r in ent["related_entities"]]

    for ent in corpus:
        for k in list(ent.keys()):
            if k != "details": ent[k] = clean_nfc(ent[k])
        det = ent.setdefault("details", {})
        for mk in payload["mirror_keys"]:
            if mk in ent: det[mk] = clean_nfc(ent[mk])
            elif mk in det: ent[mk] = clean_nfc(det[mk])

    assert len(corpus) == inv["expected_corpus_count"] and {e["id"] for e in corpus} == pre_ids
    assert all("curatorial_guidelines" not in e and "curatorial_guidelines" not in e.get("details", {}) for e in corpus)
    print(f"SUMMARY: total={len(corpus)} | key_migrated={migrated} | patched={len(payload['entity_patches'])} | prose_subs={total_subs}")
    if args.dry_run: print("DRY-RUN PASS: Zero files written."); return 0
    api_sha, web_sha = atomic_write_json(API_PATH, corpus), atomic_write_json(WEB_PATH, corpus)
    assert api_sha == web_sha, f"Parity breach: {api_sha} != {web_sha}"
    print(f"LIVE WRITE CERTIFIED | DUAL-CORPORA SHA-256: {api_sha}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

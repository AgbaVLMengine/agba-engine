#!/usr/bin/env python3
"""
scripts/qa/verify_first_time_user_matrix.py
100% Data-Blind First-Time User & Standalone-Shadowing Regression Verifier.
Reads declarative matrix JSON and tests live JS search/hydrator modules in Node.
Gate 2 compliant (< 120 LOC). Zero shell=True, zero hardcoded cultural terms.
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]

NODE_HARNESS = r"""
import fs from 'fs';
import path from 'path';

const [root, matrixRel] = process.argv.slice(1);
const matrix = JSON.parse(fs.readFileSync(path.join(root, matrixRel), 'utf8'));
const corpus = JSON.parse(fs.readFileSync(path.join(root, matrix.corpus_path), 'utf8'));

const tc = fs.readFileSync(path.join(root, 'web/src/utils/tonalContour.js'), 'utf8');
const lrs = fs.readFileSync(path.join(root, 'web/src/utils/localRankedSearch.js'), 'utf8')
  .replace(/import\s+\{[^}]+\}\s+from\s+['"]\.\/tonalContour(?:\.js)?['"];?/, '');
const { searchRankedCorpusWithScores } = await import(
  'data:text/javascript;base64,' + Buffer.from(tc + '\n' + lrs).toString('base64')
);

const svh = fs.readFileSync(path.join(root, 'web/src/utils/subVariantHydrator.js'), 'utf8')
  .replace(/import\s+\{[^}]+\}\s+from\s+['"]\.\/subVariantKnowledge(?:\.js)?['"];?/, 'const getSubVariantDeepMetadata = () => ({});');
const { findSubVariantMatchInCorpus } = await import(
  'data:text/javascript;base64,' + Buffer.from(svh).toString('base64')
);

// Warm V8 JIT
for (let i = 0; i < 3; i++) searchRankedCorpusWithScores('a', corpus);

const maxMs = matrix.max_local_latency_ms || 50;
const results = { zero_hit: [], sh_hits: [], alias_parity: [], rabbit_hops: [], standalone_shadowing: [] };

for (const q of matrix.honest_zero_hit_queries || []) {
  const t0 = performance.now();
  const r = searchRankedCorpusWithScores(q, corpus);
  const ms = Math.round(performance.now() - t0);
  if (r.length !== 0 || ms > maxMs) {
    results.zero_hit.push({ q, len: r.length, top: r[0]?.entity?.id || null, ms });
  }
}

const checkRanked = (list, bucket) => {
  for (const item of list || []) {
    const t0 = performance.now();
    const r = searchRankedCorpusWithScores(item.query, corpus);
    const ms = Math.round(performance.now() - t0);
    const topId = r[0]?.entity?.id || null;
    if (topId !== item.expected_id || ms > maxMs) {
      results[bucket].push({ query: item.query, expected: item.expected_id, got: topId, ms });
    }
  }
};
checkRanked(matrix.anglicized_sh_queries, 'sh_hits');
checkRanked(matrix.english_alias_parity, 'alias_parity');
checkRanked(matrix.rabbit_hole_hops, 'rabbit_hops');

for (const probe of matrix.standalone_shadowing_probes || []) {
  const sv = findSubVariantMatchInCorpus(probe.query, corpus);
  if (sv) {
    results.standalone_shadowing.push({
      query: probe.query,
      expected_standalone: probe.expected_standalone_id,
      shadowed_by_parent: sv.parent?.id,
      synthesized_variant: sv.variantTitle,
    });
  }
}

console.log(JSON.stringify(results));
"""


def main():
    ap = argparse.ArgumentParser(description="First-Time User & Standalone-Shadowing Matrix Verifier")
    ap.add_argument("--matrix", default="scripts/data/qa_rules/first_time_user_matrix.json")
    ap.add_argument("--json-out", default=".agents/scratch/first_time_user_matrix_baseline.json")
    ap.add_argument("--baseline", "--report-only", dest="baseline", action="store_true")
    args = ap.parse_args()

    proc = subprocess.run(
        ["node", "--input-type=module", "-e", NODE_HARNESS, str(REPO_ROOT), args.matrix],
        capture_output=True, text=True, check=False,
    )
    if proc.returncode != 0:
        print(f"FATAL: Node verifier failed:\n{proc.stderr}", file=sys.stderr)
        sys.exit(1)

    results = json.loads(proc.stdout.strip())
    out_path = REPO_ROOT / args.json_out
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")

    print("| Matrix Suite | Failures | Status |")
    print("| :--- | :---: | :---: |")
    total = 0
    for suite, fails in results.items():
        cnt = len(fails)
        total += cnt
        print(f"| {suite} | {cnt} | {'🔴 RED' if cnt else '🟢 GREEN'} |")
    print(f"Verbose matrix report: {args.json_out}")
    if total > 0 and not args.baseline:
        sys.exit(1)


if __name__ == "__main__":
    main()

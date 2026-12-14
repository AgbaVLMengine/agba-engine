import React, { useState, useMemo, useRef, useCallback } from 'react';
import masterCorpus from '../data/yoruba_master_corpus.json';
import { useExplorationGraph, PEER_CULTURES } from '../hooks/useExplorationGraph';
import { useRootNetworkNodes } from '../hooks/useRootNetworkNodes';
import AarinimoSearchCore from './AarinimoSearchCore';
import VeinRabbitHoleCanvas from './VeinRabbitHoleCanvas';
import EntityBentoDeck from './EntityBentoDeck';
import TonalDisambiguationFork from './TonalDisambiguationFork';
import { detectTonalHomographs } from '../utils/tonalDisambiguator';
import { resolveKnowledgeGraphRelatives } from '../utils/relativesResolver';
import { hydrateSubVariantFromParent, findSubVariantMatchInCorpus } from '../utils/subVariantHydrator';
import { extractTonalContour } from '../utils/tonalContour';
import { searchRankedCorpus, searchRankedCorpusWithScores } from '../utils/localRankedSearch';
import { hydrateEntityForBento } from '../utils/bentoHydrator';
import { resolveOnomasticZeroShot } from '../utils/onomasticBridge';
import { logFieldEvent } from '../utils/fieldAuditLogger';

export default function SearchTab({ apiBaseUrl, onOpenFeedback }) {
  const [query, setQuery] = useState('');
  const [activeCulture, setActiveCulture] = useState('yoruba');
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  // Synchronous double-tap lock for search and branch mutations
  const busyRef = useRef(false);
  const searchSeq = useRef(0);

  const {
    graph,
    activeNode,
    activeLineageIds,
    startVeinFromHearth,
    startVeinFromOpon,
    startVeinFromTooth,
    branchVeinToRelative,
    retraceToNode,
    resetRabbitHole
  } = useExplorationGraph(activeCulture);

  const rootNetworkNodes = useRootNetworkNodes(query, masterCorpus);

  const executeSearch = useCallback(
    async (searchTerm, options = { isBranchHop: false, relationLabel: 'Root Search' }) => {
      const q = (searchTerm ?? query).trim();
      if (!q || busyRef.current) return;
      busyRef.current = true;
      const t0 = performance.now();
      const seq = ++searchSeq.current;

      setLoading(true);
      setErrorMsg('');
      setHasSearched(true);
      setIsFocused(false);

      try {
        let rankedEntities = [];

        // Dynamic Sub-Variant Fallback Hydrator (Anti-Parent-Loop Guard)
        const svMatch = findSubVariantMatchInCorpus(q, masterCorpus);
        if (svMatch) {
          const synthChild = hydrateSubVariantFromParent(svMatch.variantTitle, svMatch.parent);
          rankedEntities = [hydrateEntityForBento(synthChild, 1.0)];
        } else {
          // Local-First Sovereign Shield: Rank locally over 1,418 master corpus
          const localScored = searchRankedCorpusWithScores(q, masterCorpus);
          const topMatch = localScored[0];

          // If top match is an exact tonal/alias/root hit (score >= 220), resolve locally at O(1) (<2ms)
          if (topMatch && topMatch.score >= 220) {
            rankedEntities = localScored.slice(0, 6).map((m, idx) =>
              hydrateEntityForBento(m.entity, idx === 0 ? 0.995 : Math.max(0.70, 0.90 - idx * 0.05))
            );
          } else {
            // Exploratory / Generative API Fallback (Cloud Run / V6 vector search)
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 1200);
            try {
              const endpoint = apiBaseUrl ? `${apiBaseUrl.replace(/\/$/, '')}/v6/retrieve/deep-context` : '/v6/retrieve/deep-context';
              const res = await fetch(endpoint, {
                method: 'POST',
                signal: controller.signal,
                headers: {
                  'Content-Type': 'application/json',
                  'X-AGBA-API-KEY': 'agba_studio_dev_key_2026'
                },
                body: JSON.stringify({
                  query: q,
                  cultural_domain: 'Comprehensive',
                  top_k: 6
                })
              });
              if (res.ok) {
                const data = await res.json();
                if (data?.ranked_entities?.length > 0) {
                  rankedEntities = data.ranked_entities.map((e, idx) => hydrateEntityForBento(e, e.fusion_score || (idx === 0 ? 0.995 : 0.88 - idx * 0.05)));
                }
              }
            } catch (_) {
              // Air-gap & cold-start timeout fallback
            } finally {
              clearTimeout(timeoutId);
            }

            if (rankedEntities.length === 0 && localScored.length > 0) {
              rankedEntities = localScored.slice(0, 6).map((m, idx) =>
                hydrateEntityForBento(m.entity, idx === 0 ? 0.992 : 0.88 - idx * 0.05)
              );
            }
          }
        }

        // Zero-Shot Onomastic Lineage Bridge (Preempts weak description noise)
        const onomasticEntity = resolveOnomasticZeroShot(q, masterCorpus, rankedEntities);
        if (onomasticEntity) {
          const synth = hydrateEntityForBento(onomasticEntity, 0.99);
          rankedEntities = [synth, ...rankedEntities.filter((e) => e.id !== synth.id)].slice(0, 6);
        }

        if (seq !== searchSeq.current) return;
        const primaryEntity = rankedEntities[0] || null;
        logFieldEvent({ raw_query: q, top_match_id: primaryEntity?.id, top_match_title: primaryEntity?.title, category: primaryEntity?.category, fusion_score: primaryEntity?.fusion_score, is_zero_hit: !primaryEntity, fork_triggered: detectTonalHomographs(q, masterCorpus).length > 1, fork_selected: options.forkSelected || null, clicked_relative_or_variant: options.isBranchHop ? (primaryEntity?.title || q) : null, latency_ms: performance.now() - t0 });

        if (rankedEntities.length > 0) {
          setResults({ status: 'success', ranked_entities: rankedEntities });
          if (options.isBranchHop) {
            branchVeinToRelative(primaryEntity, options.relationLabel || 'Rabbit-Hole Hop');
          } else {
            (startVeinFromHearth || startVeinFromOpon || startVeinFromTooth)(q, primaryEntity);
          }
        } else {
          setErrorMsg(`No direct matches found for '${q}'. Try searching for Òkèlè, Amàlà, Agbádá, Odù Ifá, Ògún, or Bàtá.`);
          setResults(null);
        }
      } finally {
        setLoading(false);
        busyRef.current = false;
      }
    },
    [apiBaseUrl, branchVeinToRelative, query, startVeinFromHearth, startVeinFromOpon, startVeinFromTooth]
  );

  const handleBranchToRelative = useCallback(
    (relEntity, relationLabel = 'Cultural Relative') => {
      const targetTitle = relEntity.title || relEntity.id;
      setQuery(targetTitle);
      executeSearch(targetTitle, { isBranchHop: true, relationLabel });
    },
    [executeSearch]
  );

  const handleRetraceVeinNode = useCallback(
    (nodeId) => {
      const retraced = retraceToNode(nodeId);
      if (retraced?.entityData) {
        setQuery(retraced.title);
        setResults({
          status: 'success',
          ranked_entities: [hydrateEntityForBento(retraced.entityData, 0.995)]
        });
      }
    },
    [retraceToNode]
  );

  const handleCuratedDiscovery = () => {
    const anchors = PEER_CULTURES[activeCulture]?.anchors || PEER_CULTURES.yoruba.anchors;
    const randomConcept = anchors[Math.floor(Math.random() * anchors.length)];
    setQuery(randomConcept);
    executeSearch(randomConcept, { isBranchHop: false, relationLabel: 'Curated Anchor' });
  };

  const topMatch = results?.ranked_entities?.[0]
    ? results.ranked_entities[0]
    : (activeNode?.entityData ? hydrateEntityForBento(activeNode.entityData) : null);

  // RC-2 & RC-3 Fix: Global Knowledge Graph Relatives Resolver (Zero Repeated Category Slicing)
  const relatedMatches = useMemo(() => {
    return resolveKnowledgeGraphRelatives(topMatch, masterCorpus, 6);
  }, [topMatch]);

  const tonalContour = topMatch ? extractTonalContour(topMatch.title) : [];

  const homographCandidates = useMemo(() => {
    return detectTonalHomographs(query, masterCorpus);
  }, [query]);

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 16px' }}>
      {/* 1. CENTRAL ÀÁRÍN ÌMỌ̀ CONCENTRIC SEARCH HEARTH & MULTI-CULTURE SWITCHER */}
      <AarinimoSearchCore
        query={query}
        setQuery={setQuery}
        loading={loading}
        hasSearched={hasSearched}
        isFocused={isFocused}
        setIsFocused={setIsFocused}
        activeCulture={activeCulture}
        onSelectCulture={(cultId) => setActiveCulture(cultId)}
        onExecuteSearch={(qText) => executeSearch(qText, { isBranchHop: false })}
        onCuratedDiscovery={handleCuratedDiscovery}
        onClearSearch={() => {
          setQuery('');
          setResults(null);
          setHasSearched(false);
          resetRabbitHole();
        }}
        rootNetworkNodes={rootNetworkNodes}
        onSelectRootNode={(nodeObj, relType) => {
          busyRef.current = false;
          setLoading(false);
          setQuery(nodeObj.title);
          executeSearch(nodeObj.title, { isBranchHop: true, relationLabel: relType });
        }}
      />

      {/* 2. LIVING VASCULAR VEIN RABBIT-HOLE TRAIL (TOOTH -> NODE 1 -> NODE 2 -> ...) */}
      <VeinRabbitHoleCanvas
        graph={graph}
        activeNode={activeNode}
        activeLineageIds={activeLineageIds}
        onRetraceToNode={handleRetraceVeinNode}
        onResetRabbitHole={() => {
          resetRabbitHole();
          setResults(null);
          setHasSearched(false);
        }}
      />

      {/* Error Notice */}
      {errorMsg && (
        <div
          style={{
            maxWidth: '720px',
            margin: '0 auto 28px auto',
            padding: '16px',
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '12px',
            color: '#fca5a5',
            textAlign: 'center'
          }}
        >
          {errorMsg}
        </div>
      )}

      {/* Tonal Disambiguation Fork for ASCII users */}
      <TonalDisambiguationFork
        candidates={homographCandidates}
        query={query}
        onSelectCandidate={(candidate) => {
          setQuery(candidate.title);
          executeSearch(candidate.title, { isBranchHop: false, forkSelected: candidate.title });
        }}
      />

      {/* 3. 12-COLUMN CELLULAR BENTO DECK & 14-TIER GRAPH */}
      <EntityBentoDeck
        topMatch={topMatch}
        query={query}
        tonalContour={tonalContour}
        relatedMatches={relatedMatches}
        onBranchToRelative={handleBranchToRelative}
        onOpenFeedback={onOpenFeedback}
        masterCorpus={masterCorpus}
      />
    </div>
  );
}

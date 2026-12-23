import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import masterCorpus from '../data/yoruba_master_corpus.json';
import { useExplorationGraph, PEER_CULTURES } from '../hooks/useExplorationGraph';
import AarinimoSearchCore from './AarinimoSearchCore';
import VeinRabbitHoleCanvas from './VeinRabbitHoleCanvas';
import EntityBentoDeck from './EntityBentoDeck';
import TonalDisambiguationFork from './TonalDisambiguationFork';
import ZeroHitCard from './ZeroHitCard';
import { detectTonalHomographs } from '../utils/tonalDisambiguator';
import { resolveKnowledgeGraphRelatives } from '../utils/relativesResolver';
import { hydrateSubVariantFromParent, findSubVariantMatchInCorpus } from '../utils/subVariantHydrator';
import { extractTonalContour } from '../utils/tonalContour';
import { searchRankedCorpusWithScores, syncDeepLinkUrl, readDeepLinkParams } from '../utils/localRankedSearch';
import { hydrateEntityForBento } from '../utils/bentoHydrator';
import { resolveOnomasticZeroShot } from '../utils/onomasticBridge';
import { logFieldEvent } from '../utils/fieldAuditLogger';

const CORPUS_BY_ID = new Map(masterCorpus.filter((e) => e?.id).map((e) => [e.id, e]));

export default function SearchTab({ apiBaseUrl, onOpenFeedback }) {
  const [query, setQuery] = useState('');
  const [activeCulture, setActiveCulture] = useState('yoruba');
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [orukoMode, setOrukoMode] = useState(false);
  const [pendingFork, setPendingFork] = useState(null);

  const busyRef = useRef(false);
  const searchSeq = useRef(0);
  const deepLinkRanRef = useRef(false);

  const {
    graph, activeNode, activeLineageIds,
    startVeinFromHearth, startVeinFromOpon, startVeinFromTooth,
    branchVeinToRelative, retraceToNode, resetRabbitHole
  } = useExplorationGraph(activeCulture);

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
      setOrukoMode(false);

      try {
        // Submit-time Disambiguation Fork Gate: pause Trail & BentoDeck until seeker selects a path
        const forkHits = !options.forkSelected && !options.isBranchHop ? detectTonalHomographs(q, masterCorpus) : [];
        if (forkHits.length > 1) {
          setResults(null);
          setPendingFork({ query: q, candidates: forkHits });
          logFieldEvent({ raw_query: q, is_zero_hit: false, fork_triggered: true, latency_ms: performance.now() - t0 });
          return;
        }
        setPendingFork(null);

        let rankedEntities = [];
        const exactById = CORPUS_BY_ID.get(q);
        if (exactById) {
          rankedEntities = [hydrateEntityForBento(exactById, 1.0)];
        } else {
          const svMatch = findSubVariantMatchInCorpus(q, masterCorpus);
          if (svMatch) {
            rankedEntities = [hydrateEntityForBento(hydrateSubVariantFromParent(svMatch.variantTitle, svMatch.parent), 1.0)];
          } else {
            const localScored = searchRankedCorpusWithScores(q, masterCorpus);
            const topLocal = localScored[0];

            if (topLocal && topLocal.score >= 120) {
              rankedEntities = localScored.slice(0, 6).map((m, idx) =>
                hydrateEntityForBento(m.entity, idx === 0 ? 0.995 : Math.max(0.70, 0.90 - idx * 0.05))
              );
            } else if (apiBaseUrl && !apiBaseUrl.includes('localhost')) {
              const controller = new AbortController();
              const timeoutId = setTimeout(() => controller.abort(), 1200);
              try {
                const headers = {
                  'Content-Type': 'application/json',
                  ...(import.meta.env.VITE_AGBA_API_KEY ? { 'X-AGBA-API-KEY': import.meta.env.VITE_AGBA_API_KEY } : {})
                };
                const res = await fetch(`${apiBaseUrl.replace(/\/$/, '')}/v6/retrieve/deep-context`, {
                  method: 'POST', signal: controller.signal, headers,
                  body: JSON.stringify({ query: q, cultural_domain: 'Comprehensive', top_k: 6 })
                });
                if (res.ok) {
                  const data = await res.json();
                  if (data?.ranked_entities?.length > 0) {
                    rankedEntities = data.ranked_entities.map((e, idx) => hydrateEntityForBento(e, e.fusion_score || (idx === 0 ? 0.995 : 0.88 - idx * 0.05)));
                  }
                }
              } catch (_) { /* offline / timeout safe */ } finally { clearTimeout(timeoutId); }
            }

            if (rankedEntities.length === 0 && topLocal && topLocal.score >= 40) {
              rankedEntities = localScored.slice(0, 6).map((m, idx) => hydrateEntityForBento(m.entity, idx === 0 ? 0.96 : 0.85 - idx * 0.05));
            }
          }
        }

        const onomasticEntity = resolveOnomasticZeroShot(q, masterCorpus, rankedEntities);
        if (onomasticEntity) {
          const synth = hydrateEntityForBento(onomasticEntity, 0.99);
          rankedEntities = [synth, ...rankedEntities.filter((e) => e.id !== synth.id)].slice(0, 6);
        }

        if (seq !== searchSeq.current) return;
        const primaryEntity = rankedEntities[0] || null;
        logFieldEvent({ raw_query: q, top_match_id: primaryEntity?.id, top_match_title: primaryEntity?.title, category: primaryEntity?.category, fusion_score: primaryEntity?.fusion_score, is_zero_hit: !primaryEntity, fork_triggered: false, fork_selected: options.forkSelected || null, clicked_relative_or_variant: options.isBranchHop ? (primaryEntity?.title || q) : null, latency_ms: performance.now() - t0 });

        if (primaryEntity) {
          setResults({ status: 'success', ranked_entities: rankedEntities });
          syncDeepLinkUrl(primaryEntity.id);
          if (options.isBranchHop) branchVeinToRelative(primaryEntity, options.relationLabel || 'Rabbit-Hole Hop');
          else (startVeinFromHearth || startVeinFromOpon || startVeinFromTooth)(q, primaryEntity);
        } else {
          setErrorMsg(q);
          setResults(null);
          syncDeepLinkUrl(null);
        }
      } finally {
        setLoading(false);
        busyRef.current = false;
      }
    },
    [apiBaseUrl, branchVeinToRelative, query, startVeinFromHearth, startVeinFromOpon, startVeinFromTooth]
  );

  // Prototype-safe Immutable-ID Deep Link hydration (?id= / ?entity= / ?q=)
  useEffect(() => {
    if (deepLinkRanRef.current) return;
    deepLinkRanRef.current = true;
    const { directEntity, rawQ } = readDeepLinkParams(CORPUS_BY_ID, masterCorpus);
    if (directEntity) { setQuery(directEntity.title); executeSearch(directEntity.id, { isBranchHop: false }); }
    else if (rawQ) { setQuery(rawQ); executeSearch(rawQ, { isBranchHop: false }); }
  }, [executeSearch]);

  const handleBranchToRelative = useCallback((relEntity, relationLabel = 'Cultural Relative') => {
    const targetTitle = relEntity.title || relEntity.id;
    setQuery(targetTitle);
    setPendingFork(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    executeSearch(targetTitle, { isBranchHop: true, relationLabel });
  }, [executeSearch]);

  const handleRetraceVeinNode = useCallback((nodeId) => {
    setPendingFork(null);
    setOrukoMode(false);
    const retraced = retraceToNode(nodeId);
    if (retraced?.entityData) {
      setQuery(retraced.title);
      const hydrated = hydrateEntityForBento(retraced.entityData, 0.995);
      setResults({ status: 'success', ranked_entities: [hydrated] });
      syncDeepLinkUrl(hydrated?.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [retraceToNode]);

  const handleCuratedDiscovery = () => {
    const anchors = PEER_CULTURES[activeCulture]?.anchors || PEER_CULTURES.yoruba.anchors;
    const randomConcept = anchors[Math.floor(Math.random() * anchors.length)];
    setQuery(randomConcept);
    setPendingFork(null);
    executeSearch(randomConcept, { isBranchHop: false, relationLabel: 'Curated Anchor' });
  };

  const handleClearAll = () => {
    setQuery(''); setResults(null); setErrorMsg(''); setPendingFork(null);
    setOrukoMode(false); setHasSearched(false); resetRabbitHole(); syncDeepLinkUrl(null);
  };

  const topMatch = results?.ranked_entities?.[0] || (activeNode?.entityData ? hydrateEntityForBento(activeNode.entityData) : null);
  const relatedMatches = useMemo(() => resolveKnowledgeGraphRelatives(topMatch, masterCorpus, 6), [topMatch]);
  const tonalContour = topMatch ? extractTonalContour(topMatch.title) : [];
  const prevNode = useMemo(() => {
    if (!Array.isArray(activeLineageIds) || activeLineageIds.length < 2) return null;
    const prevId = activeLineageIds[activeLineageIds.length - 2];
    return (graph?.nodes || []).find((n) => n.id === prevId) || null;
  }, [activeLineageIds, graph?.nodes]);

  const activeView = orukoMode ? 'ORUKO_MI'
    : pendingFork?.candidates?.length > 1 ? 'DISAMBIGUATION_FORK'
      : topMatch ? 'ENTITY_DECK'
        : hasSearched && errorMsg ? 'ZERO_HIT'
          : 'IDLE';

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 16px' }}>
      <AarinimoSearchCore
        query={query} setQuery={setQuery} loading={loading} hasSearched={hasSearched}
        isFocused={isFocused} setIsFocused={setIsFocused} activeCulture={activeCulture}
        onSelectCulture={(cultId) => setActiveCulture(cultId)}
        onExecuteSearch={(qText) => executeSearch(qText, { isBranchHop: false })}
        onCuratedDiscovery={handleCuratedDiscovery} onClearSearch={handleClearAll}
        orukoMode={orukoMode} setOrukoMode={(next) => { setOrukoMode(next); if (next) setPendingFork(null); }}
        corpusCount={masterCorpus.length}
      />

      {activeView === 'DISAMBIGUATION_FORK' && (
        <TonalDisambiguationFork
          candidates={pendingFork.candidates}
          query={pendingFork.query}
          onSelectCandidate={(candidate) => {
            setQuery(candidate.title);
            setPendingFork(null);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            executeSearch(candidate.title, { isBranchHop: false, forkSelected: candidate.title });
          }}
        />
      )}

      {activeView === 'ZERO_HIT' && (
        <ZeroHitCard
          query={errorMsg}
          onTryOrukoMi={() => { setErrorMsg(''); setOrukoMode(true); }}
          onExploreTrail={handleCuratedDiscovery}
          onSuggestEntry={() => onOpenFeedback(errorMsg, '')}
        />
      )}

      {activeView === 'ENTITY_DECK' && (
        <>
          <VeinRabbitHoleCanvas
            graph={graph} activeNode={activeNode} activeLineageIds={activeLineageIds}
            onRetraceToNode={handleRetraceVeinNode} onResetRabbitHole={handleClearAll}
          />
          <EntityBentoDeck
            topMatch={topMatch} query={query} tonalContour={tonalContour}
            relatedMatches={relatedMatches} onBranchToRelative={handleBranchToRelative}
            onOpenFeedback={onOpenFeedback} masterCorpus={masterCorpus}
            prevNode={prevNode} onRetracePrev={handleRetraceVeinNode}
          />
        </>
      )}
    </div>
  );
}

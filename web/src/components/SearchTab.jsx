import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { History } from 'lucide-react';
import masterCorpus from '../data/yoruba_master_corpus.json';
import { useExplorationGraph, PEER_CULTURES } from '../hooks/useExplorationGraph';
import AarinimoSearchCore from './AarinimoSearchCore';
import VeinRabbitHoleCanvas from './VeinRabbitHoleCanvas';
import EntityBentoDeck from './EntityBentoDeck';
import TonalDisambiguationFork from './TonalDisambiguationFork';
import ZeroHitCard from './ZeroHitCard';
import { detectTonalHomographs } from '../utils/tonalDisambiguator';
import { resolveKnowledgeGraphRelatives } from '../utils/relativesResolver';
import { findSubVariantMatchInCorpus, slugifyVariant } from '../utils/subVariantHydrator';
import { extractTonalContour, stripAccents } from '../utils/tonalContour';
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
  const [sentenceBridgeQuery, setSentenceBridgeQuery] = useState(null);
  const [activeUnindexedVariant, setActiveUnindexedVariant] = useState(null);

  const busyRef = useRef(false);
  const searchSeq = useRef(0);
  const deepLinkRanRef = useRef(false);

  const {
    graph, activeNode, activeLineageIds, recentTrails,
    startVeinFromHearth, startVeinFromOpon, startVeinFromTooth,
    branchVeinToRelative, retraceToNode, resetRabbitHole, restoreTrailFromIds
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
      setSentenceBridgeQuery(null);
      setActiveUnindexedVariant(null);

      try {
        // 1. Submit-time Disambiguation Fork Gate
        const forkHits = !options.forkSelected && !options.isBranchHop ? detectTonalHomographs(q, masterCorpus) : [];
        if (forkHits.length > 1) {
          setResults(null);
          setPendingFork({ query: q, candidates: forkHits });
          logFieldEvent({ event_type: 'TONAL_FORK', raw_query: q, is_zero_hit: false, fork_triggered: true, latency_ms: performance.now() - t0 });
          return;
        }
        setPendingFork(null);

        let rankedEntities = [];
        let unindexedVariantHit = null;
        let usedSentenceBridge = false;

        // 2. STANDALONE PREEMPTION ABSOLUTE: Exact ID or local ranked corpus ALWAYS beats sub-variants!
        const exactById = CORPUS_BY_ID.get(q);
        if (exactById) {
          rankedEntities = [hydrateEntityForBento(exactById, 1.0)];
          if (options.variantSlug && Array.isArray(exactById.sub_variants)) {
            const matchedSv = exactById.sub_variants.find((sv) => slugifyVariant(typeof sv === 'string' ? sv : sv?.title) === options.variantSlug);
            if (matchedSv) unindexedVariantHit = { variantTitle: typeof matchedSv === 'string' ? matchedSv : matchedSv.title, variantSlug: options.variantSlug };
          }
        } else {
          const localScored = searchRankedCorpusWithScores(q, masterCorpus);
          const topLocal = localScored[0];

          if (topLocal && topLocal.score >= 120) {
            rankedEntities = localScored.slice(0, 6).map((m, idx) =>
              hydrateEntityForBento(m.entity, idx === 0 ? 0.995 : Math.max(0.70, 0.90 - idx * 0.05))
            );
          } else {
            // 3. Honest Parent-Anchor for unindexed sub-variants (ZERO fake 14-tier cloning!)
            const svMatch = findSubVariantMatchInCorpus(q, masterCorpus);
            if (svMatch) {
              unindexedVariantHit = svMatch;
              rankedEntities = [hydrateEntityForBento(svMatch.parent, 1.0)];
            } else if (topLocal && topLocal.score >= 40) {
              // 4. Sub-25ms local Sentence-Query Bridge (no hanging 1,200ms dead timeout!)
              rankedEntities = localScored.slice(0, 6).map((m, idx) =>
                hydrateEntityForBento(m.entity, idx === 0 ? 0.96 : 0.85 - idx * 0.05)
              );
              const qWords = q.split(/\s+/).filter(Boolean).length;
              if (qWords >= 3 && !stripAccents(topLocal.entity.title).includes(stripAccents(q))) usedSentenceBridge = true;
            }
          }
        }

        if (!unindexedVariantHit) {
          const onomasticEntity = resolveOnomasticZeroShot(q, masterCorpus, rankedEntities);
          if (onomasticEntity) {
            const synth = hydrateEntityForBento(onomasticEntity, 0.99);
            rankedEntities = [synth, ...rankedEntities.filter((e) => e.id !== synth.id)].slice(0, 6);
          }
        }

        if (seq !== searchSeq.current) return;
        const primaryEntity = rankedEntities[0] || null;
        const eventType = !primaryEntity ? 'ZERO_HIT' : unindexedVariantHit ? 'UNINDEXED_SUBVARIANT_HONEST_PARENT' : 'STANDALONE_HIT';

        logFieldEvent({
          event_type: eventType, raw_query: q, top_match_id: primaryEntity?.id,
          top_match_title: primaryEntity?.title, category: primaryEntity?.category,
          fusion_score: primaryEntity?.fusion_score, is_zero_hit: !primaryEntity,
          fork_triggered: false, fork_selected: options.forkSelected || null,
          unindexed_variant_requested: unindexedVariantHit?.variantTitle || null,
          clicked_relative_or_variant: options.isBranchHop ? (unindexedVariantHit?.variantTitle || primaryEntity?.title || q) : null,
          latency_ms: performance.now() - t0
        });

        if (primaryEntity) {
          setResults({ status: 'success', ranked_entities: rankedEntities });
          setActiveUnindexedVariant(unindexedVariantHit?.variantTitle || null);
          setSentenceBridgeQuery(usedSentenceBridge ? q : null);
          syncDeepLinkUrl(primaryEntity.id, unindexedVariantHit?.variantSlug || null);
          if (options.isBranchHop && !unindexedVariantHit) branchVeinToRelative(primaryEntity, options.relationLabel || 'Rabbit-Hole Hop');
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
    [branchVeinToRelative, query, startVeinFromHearth, startVeinFromOpon, startVeinFromTooth]
  );

  // Reload-safe Immutable-ID + Variant Deep Link hydration (?id=<parentId>&variant=<slug> | ?q=)
  useEffect(() => {
    if (deepLinkRanRef.current) return;
    deepLinkRanRef.current = true;
    const { directEntity, rawQ, rawVariant } = readDeepLinkParams(CORPUS_BY_ID, masterCorpus);
    if (directEntity) { setQuery(directEntity.title); executeSearch(directEntity.id, { isBranchHop: false, variantSlug: rawVariant || null }); }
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
    setActiveUnindexedVariant(null);
    setSentenceBridgeQuery(null);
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

  const handleRestoreTrail = useCallback((trail) => {
    const restored = restoreTrailFromIds(trail?.nodeIds, CORPUS_BY_ID);
    if (!restored) return;
    const hydrated = hydrateEntityForBento(restored, 0.995);
    setQuery(hydrated.title); setPendingFork(null); setOrukoMode(false); setErrorMsg('');
    setActiveUnindexedVariant(null); setSentenceBridgeQuery(null); setHasSearched(true);
    setResults({ status: 'success', ranked_entities: [hydrated] });
    syncDeepLinkUrl(hydrated.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [restoreTrailFromIds]);

  const handleClearAll = () => {
    setQuery(''); setResults(null); setErrorMsg(''); setPendingFork(null);
    setOrukoMode(false); setHasSearched(false); setSentenceBridgeQuery(null);
    setActiveUnindexedVariant(null); resetRabbitHole(); syncDeepLinkUrl(null);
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

      {activeView === 'IDLE' && recentTrails.length > 0 && (
        <div className="animate-fade-in" style={{ maxWidth: '680px', margin: '0 auto 18px auto', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <History size={12} color="#d4af37" /> Recent Trails:
          </span>
          {recentTrails.map((t) => (
            <button key={t.rootId} type="button" onClick={() => handleRestoreTrail(t)} style={{ padding: '4px 11px', borderRadius: '999px', background: 'rgba(15, 23, 42, 0.72)', border: '1px solid rgba(212, 175, 55, 0.3)', color: '#fef08a', fontSize: '0.74rem', fontWeight: 600, cursor: 'pointer' }}>
              {t.count > 1 ? `${t.rootTitle} → ${t.lastTitle} (${t.count})` : t.rootTitle}
            </button>
          ))}
        </div>
      )}

      {activeView === 'DISAMBIGUATION_FORK' && (
        <TonalDisambiguationFork
          candidates={pendingFork.candidates} query={pendingFork.query}
          onSelectCandidate={(c) => {
            setQuery(c.title); setPendingFork(null); window.scrollTo({ top: 0, behavior: 'smooth' });
            executeSearch(c.title, { isBranchHop: false, forkSelected: c.title });
          }}
        />
      )}

      {activeView === 'ZERO_HIT' && (
        <ZeroHitCard
          query={errorMsg} onTryOrukoMi={() => { setErrorMsg(''); setOrukoMode(true); }}
          onExploreTrail={handleCuratedDiscovery} onSuggestEntry={() => onOpenFeedback(errorMsg, '', 'suggest')}
        />
      )}

      {activeView === 'ENTITY_DECK' && (
        <>
          <VeinRabbitHoleCanvas
            graph={graph} activeNode={activeNode} activeLineageIds={activeLineageIds}
            onRetraceToNode={handleRetraceVeinNode} onResetRabbitHole={handleClearAll}
            recentTrails={recentTrails} onRestoreTrail={handleRestoreTrail}
          />
          <EntityBentoDeck
            topMatch={topMatch} query={query} tonalContour={tonalContour}
            relatedMatches={relatedMatches} onBranchToRelative={handleBranchToRelative}
            onOpenFeedback={onOpenFeedback} masterCorpus={masterCorpus}
            prevNode={prevNode} onRetracePrev={handleRetraceVeinNode}
            sentenceBridgeQuery={sentenceBridgeQuery}
            activeUnindexedVariant={activeUnindexedVariant}
          />
        </>
      )}
    </div>
  );
}

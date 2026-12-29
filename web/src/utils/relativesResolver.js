// ==============================================================================
// 🏛️ ÀGBÀ ENGINE: GLOBAL KNOWLEDGE GRAPH RELATIVES RESOLVER (v6.2.0)
// ==============================================================================
// Eliminates static category-array slicing (which previously caused repeated
// 4-item sequences like Àlọ́ ÌJÀPÁ → Oríkì → Ewì → Rárà or Amàlà → Èlùbọ́).
// Evaluates:
//   1. Explicit sub_variants, related_entities, and cultural_relatives (NFC-first)
//   2. Reverse Sovereign Parent & sibling sub_variant lineage
//   3. Bi-directional cross-text mention & semantic/lexical token overlap
// ==============================================================================

function stripAccents(s) {
  return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function normalizeNFC(s) {
  return (s || '').trim().toLowerCase().normalize('NFC');
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'are', 'was', 'were',
  'used', 'known', 'also', 'into', 'during', 'across', 'within', 'their',
  'yoruba', 'yorùbá', 'traditional', 'sacred', 'ancient', 'cultural', 'people',
  'indigenous', 'nigeria', 'west', 'africa', 'century', 'system', 'symbol',
  'spiritual', 'ritual', 'social', 'history', 'origin', 'meaning', 'form'
]);

const CATEGORY_AFFINITY = {
  'Military Traditions, Weaponry & Defense': new Set([
    'Indigenous Sciences, Metallurgy & Traditional Engineering',
    'Royalty, Aristocracy & Chieftaincy Systems'
  ]),
  'Indigenous Sciences, Metallurgy & Traditional Engineering': new Set([
    'Military Traditions, Weaponry & Defense',
    'Traditional Trades, Agriculture & Agrarian Guilds'
  ]),
  'Oral Literature, Philosophy & Folklore': new Set([
    'Auditory Arts, Music, Drums & Chants',
    'Ancestral Masquerades & Funerary Rites'
  ]),
  'Auditory Arts, Music, Drums & Chants': new Set([
    'Oral Literature, Philosophy & Folklore',
    'Ancestral Masquerades & Funerary Rites'
  ]),
  'Indigenous Zoology, Sacred Fauna & Wildlife': new Set([
    'Sacred Botany, Flora & Herbal Medicine',
    'Traditional Trades, Agriculture & Agrarian Guilds',
    'Topography, Natural Landscapes & Architecture'
  ]),
  'Sacred Botany, Flora & Herbal Medicine': new Set([
    'Indigenous Zoology, Sacred Fauna & Wildlife',
    'Traditional Trades, Agriculture & Agrarian Guilds'
  ]),
  'Culinary Arts & Indigenous Gastronomy': new Set([
    'Traditional Trades, Agriculture & Agrarian Guilds',
    'Sacred Botany, Flora & Herbal Medicine'
  ]),
  'Textiles, Body Adornment & Sacred Regalia': new Set([
    'Visual Arts, Regalia & Classical Iconography',
    'Royalty, Aristocracy & Chieftaincy Systems'
  ]),
  'Visual Arts, Regalia & Classical Iconography': new Set([
    'Textiles, Body Adornment & Sacred Regalia',
    'Royalty, Aristocracy & Chieftaincy Systems',
    'Ancestral Masquerades & Funerary Rites'
  ]),
  'Spiritual & Cosmological Matrix': new Set([
    'Civilization, History & Civic Heritage',
    'Ancestral Masquerades & Funerary Rites'
  ])
};

function extractGraphTokens(entity) {
  const d = entity.details || entity;
  const raw = [
    entity.title,
    ...(d.aliases || []),
    d.description,
    d.etymology_and_philosophy,
    d.social_and_ritual_context,
    d.material_and_craftsmanship,
    d.geographical_origin
  ]
    .filter(Boolean)
    .join(' ');

  const cleaned = stripAccents(raw).replace(/[^a-z0-9\s]/g, ' ');
  const tokens = new Set();
  for (const w of cleaned.split(/\s+/)) {
    if (w.length >= 4 && !STOP_WORDS.has(w)) {
      tokens.add(w);
    }
  }
  return tokens;
}

export function resolveKnowledgeGraphRelatives(topMatch, masterCorpus, limit = 6) {
  if (!topMatch || !Array.isArray(masterCorpus)) return [];
  const details = topMatch.details || topMatch;
  const selfTitleNFC = normalizeNFC(topMatch.title || details.title);
  const selfTitleClean = stripAccents(topMatch.title || details.title);
  const seenIds = new Set([topMatch.id, topMatch.title, details.id, details.title].filter(Boolean));
  const blockedSV = new Set();
  for (const sv of [...(topMatch.sub_variants || []), ...(details.sub_variants || [])]) {
    const svTitle = typeof sv === 'string' ? sv : (sv?.title || sv?.id || '');
    if (!svTitle) continue;
    seenIds.add(svTitle);
    if (typeof sv === 'object' && sv?.id) seenIds.add(sv.id);
    blockedSV.add(normalizeNFC(svTitle));
    blockedSV.add(stripAccents(svTitle));
  }
  const resolved = [];

  const pushUnique = (cand) => {
    if (!cand || seenIds.has(cand.id) || seenIds.has(cand.title) || normalizeNFC(cand.title) === selfTitleNFC) return;
    if (blockedSV.has(normalizeNFC(cand.title)) || blockedSV.has(stripAccents(cand.title))) return;
    seenIds.add(cand.id);
    seenIds.add(cand.title);
    resolved.push(cand);
  };

  const selfCategory = topMatch.category || details.category;

  // Tier 1: Explicit related_entities and cultural_relatives (NFC-first)
  // Strictly enforce Law of Distinct Relational Spheres: Cell 6 must NEVER pull from sub_variants!
  const explicitNames = [
    ...(Array.isArray(details.related_entities) ? details.related_entities : []),
    ...(Array.isArray(details.cultural_relatives) ? details.cultural_relatives : [])
  ];

  for (const relName of explicitNames) {
    const relNFC = normalizeNFC(relName);
    const relClean = stripAccents(relName);
    const exactHit = masterCorpus.find(
      (e) => normalizeNFC(e.title) === relNFC || normalizeNFC(e.id) === relNFC
    );
    const fallbackHit =
      exactHit ||
      masterCorpus.find(
        (e) =>
          (e.id === relName || stripAccents(e.title) === relClean) &&
          (!selfCategory ||
            !e.category ||
            e.category === selfCategory ||
            CATEGORY_AFFINITY[selfCategory]?.has(e.category))
      );
    pushUnique(fallbackHit);
  }

  // Tier 2: Direct Sovereign Parent & Sibling Lineage
  if (resolved.length < limit && details.sovereign_parent) {
    const parentNFC = normalizeNFC(details.sovereign_parent);
    const parentClean = stripAccents(details.sovereign_parent);
    const isDomainAligned = (e) =>
      !selfCategory ||
      !e.category ||
      e.category === selfCategory ||
      CATEGORY_AFFINITY[selfCategory]?.has(e.category);

    const exactParent = masterCorpus.find(
      (e) => normalizeNFC(e.title) === parentNFC && isDomainAligned(e)
    );
    const parentHit =
      exactParent ||
      masterCorpus.find((e) => stripAccents(e.title) === parentClean && e.is_parent === true && isDomainAligned(e)) ||
      masterCorpus.find((e) => stripAccents(e.title) === parentClean && isDomainAligned(e));

    if (parentHit) {
      pushUnique(parentHit);
      if (Array.isArray(parentHit.sub_variants)) {
        for (const sib of parentHit.sub_variants) {
          if (resolved.length >= limit) break;
          const sibNFC = normalizeNFC(sib);
          const sibClean = stripAccents(sib);
          const exactSib = masterCorpus.find((e) => normalizeNFC(e.title) === sibNFC && isDomainAligned(e));
          const sibHit =
            exactSib ||
            masterCorpus.find((e) => stripAccents(e.title) === sibClean && isDomainAligned(e));
          pushUnique(sibHit);
        }
      }
    }
  }

  // Tier 2b: Reverse Sovereign Parent & Sibling Lineage (Strict NFC & Intra-Domain Confinement)
  if (resolved.length < limit) {
    for (const parentCand of masterCorpus) {
      if (!Array.isArray(parentCand.sub_variants)) continue;
      const isParentAligned =
        !selfCategory ||
        !parentCand.category ||
        parentCand.category === selfCategory ||
        CATEGORY_AFFINITY[selfCategory]?.has(parentCand.category);
      if (!isParentAligned) continue;

      const hasSelfInVariants = parentCand.sub_variants.some(
        (sv) => normalizeNFC(sv) === selfTitleNFC
      );
      if (hasSelfInVariants) {
        pushUnique(parentCand);
        for (const siblingName of parentCand.sub_variants) {
          if (resolved.length >= limit) break;
          const sibNFC = normalizeNFC(siblingName);
          const sibHit = masterCorpus.find(
            (e) =>
              normalizeNFC(e.title) === sibNFC &&
              (!selfCategory ||
                !e.category ||
                e.category === selfCategory ||
                CATEGORY_AFFINITY[selfCategory]?.has(e.category))
          );
          pushUnique(sibHit);
        }
      }
    }
  }

  // Tier 3: Global Semantic & Lexical Knowledge Graph Scorer with Semantic Domain Gating
  if (resolved.length < limit) {
    const selfTokens = extractGraphTokens(topMatch);
    const selfFullText = stripAccents(
      [details.description, details.etymology_and_philosophy, details.social_and_ritual_context]
        .filter(Boolean)
        .join(' ')
    );
    const selfCategory = topMatch.category || details.category;
    const scoredCandidates = [];

    for (const cand of masterCorpus) {
      if (seenIds.has(cand.id) || seenIds.has(cand.title)) continue;
      const candTitleClean = stripAccents(cand.title);
      if (!candTitleClean || candTitleClean === selfTitleClean) continue;

      // Universal Intra-Domain Confinement Law (P_Tier3 = 100%):
      // Dynamic token scoring in Tier 3 is strictly confined to the source entity's canonical category.
      // Inter-category links are strictly barred in Tier 3 unless forged via explicit curated edges in Tier 1 or Tier 2.
      if (selfCategory && cand.category && cand.category !== selfCategory) {
        continue;
      }

      let score = 0;

      if (candTitleClean.length >= 4 && selfFullText.includes(candTitleClean)) {
        score += 85;
      }
      const candDescClean = stripAccents(
        [cand.description, cand.etymology_and_philosophy, cand.social_and_ritual_context]
          .filter(Boolean)
          .join(' ')
      );
      if (selfTitleClean.length >= 4 && candDescClean.includes(selfTitleClean)) {
        score += 80;
      }

      // Shared lexical/philosophical tokens
      const candTokens = extractGraphTokens(cand);
      let sharedCount = 0;
      for (const tok of selfTokens) {
        if (candTokens.has(tok)) sharedCount += 1;
      }
      score += sharedCount * 18;

      if (selfCategory && cand.category === selfCategory) {
        score += 14;
      }
      if (cand.is_parent === true) {
        score += 6;
      }

      if (score > 14) {
        scoredCandidates.push({ cand, score });
      }
    }

    scoredCandidates.sort((a, b) => b.score - a.score);
    for (const item of scoredCandidates) {
      if (resolved.length >= limit) break;
      pushUnique(item.cand);
    }
  }

  return resolved.slice(0, limit);
}

import { stripAccents, normalizeNFC, escapeRegExp } from './tonalContour';

function foldSh(str) {
  return (str || '').replace(/sh/g, 's');
}

// RC-1 & RC-3 Local Ranked Search Fallback (Tonal Invariant Tiering)
export function searchRankedCorpusWithScores(q, masterCorpus = []) {
  const qClean = (q || '').replace(/[?!.,;:'"_\-()[\]]/g, ' ').replace(/\s+/g, ' ').trim();
  const coreSubject = qClean
    .replace(/^(who is|what is|tell me about|explain|who was|what was|meaning of|history of|where is|why is)\s+/i, '')
    .trim();

  const normQ = normalizeNFC(qClean);
  const normCore = normalizeNFC(coreSubject);
  const qStripped = foldSh(stripAccents(qClean));
  const coreStripped = foldSh(stripAccents(coreSubject));
  const hasQueryDiacritics = normQ !== stripAccents(qClean);

  const stopWords = new Set([
    'who', 'what', 'where', 'why', 'how', 'tell', 'about', 'and', 'the',
    'for', 'with', 'is', 'are', 'was', 'were', 'yoruba', 'tradition', 'meaning'
  ]);
  const qTokens = qStripped.split(/\s+/).filter((w) => w.length > 1 && !stopWords.has(w));
  const coreRegex = coreStripped ? new RegExp(`\\b${escapeRegExp(coreStripped)}\\b`, 'i') : null;
  const tokenRegexes = qTokens.map((tok) => new RegExp(`\\b${escapeRegExp(tok)}\\b`, 'i'));
  const scored = [];

  for (const entity of masterCorpus) {
    const title = entity.title || '';
    const normTitle = normalizeNFC(title);
    const titleStripped = foldSh(stripAccents(title));
    const eid = entity.id || '';
    const normEid = normalizeNFC(eid);
    const eidStripped = foldSh(stripAccents(eid).replace(/_/g, ' '));
    const aliases = entity.aliases || [];
    const normAliases = aliases.map(normalizeNFC);
    const aliasesStripped = aliases.map((a) => foldSh(stripAccents(a)));
    const descStripped = foldSh(stripAccents(entity.description || ''));

    let score = 0;

    // 1A. Supreme Exact Tonal/Diacritic Match (+600)
    if (normCore && (normTitle === normCore || normEid === normCore)) score += 600;
    else if (normCore && normAliases.includes(normCore)) score += 540;
    else if (normQ && (normTitle === normQ || normEid === normQ)) score += 520;
    else if (normQ && normAliases.includes(normQ)) score += 480;

    // 1B. Accent- & Anglicized-sh-Folded Match (+450 if un-diacritized, +180 if conflicting tones)
    if (coreStripped && (titleStripped === coreStripped || eidStripped === coreStripped)) {
      score += hasQueryDiacritics && normTitle !== normCore ? 180 : 450;
    } else if (coreStripped && aliasesStripped.includes(coreStripped)) {
      score += hasQueryDiacritics && !normAliases.includes(normCore) ? 150 : 400;
    } else if (qStripped && (titleStripped === qStripped || eidStripped === qStripped)) {
      score += hasQueryDiacritics && normTitle !== normQ ? 160 : 380;
    } else if (qStripped && aliasesStripped.includes(qStripped)) {
      score += hasQueryDiacritics && !normAliases.includes(normQ) ? 140 : 340;
    }

    // 2. Hoisted word-boundary phrase match
    if (coreRegex && coreRegex.test(titleStripped)) {
      score += 220;
    }

    // 3. Token matches
    for (const wordRegex of tokenRegexes) {
      if (wordRegex.test(titleStripped)) score += 50;
      if (aliasesStripped.some((a) => wordRegex.test(a))) score += 40;
      if (wordRegex.test(descStripped)) score += 8;
    }

    // 4. Sovereign Parent root priority (strictly guarded by score > 0 to eliminate silent "Ọlá" fallback)
    if (score > 0 && (entity.is_parent === true || entity.sovereign_parent_status === 'Sovereign Parent Concept')) {
      score += 25;
    }

    if (score > 0) scored.push({ entity, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored;
}

export function searchRankedCorpus(q, masterCorpus = []) {
  return searchRankedCorpusWithScores(q, masterCorpus).map((s) => s.entity);
}

export function syncDeepLinkUrl(entityId, variantSlug = null) {
  try {
    const url = new URL(window.location.href);
    url.searchParams.delete('q');
    url.searchParams.delete('entity');
    if (entityId) url.searchParams.set('id', entityId);
    else url.searchParams.delete('id');
    if (entityId && variantSlug) url.searchParams.set('variant', variantSlug);
    else url.searchParams.delete('variant');
    window.history.replaceState(null, '', url.toString());
  } catch (_) { /* noop */ }
}

export function readDeepLinkParams(corpusById, masterCorpus = []) {
  try {
    const params = new URLSearchParams(window.location.search);
    const rawId = (params.get('id') || params.get('entity') || '').trim().slice(0, 120);
    const rawQ = (params.get('q') || '').trim().slice(0, 120);
    const rawVariant = (params.get('variant') || '').trim().slice(0, 120);
    const directEntity = rawId ? corpusById.get(rawId) || masterCorpus.find((e) => e?.title === rawId) : null;
    return { directEntity, rawQ, rawVariant };
  } catch (_) {
    return { directEntity: null, rawQ: '', rawVariant: '' };
  }
}

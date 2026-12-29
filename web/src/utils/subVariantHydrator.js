// ==============================================================================
// 🏛️ ÀGBÀ ENGINE: HONEST SUB-VARIANT LOOKUP & PARENT-ANCHOR RESOLVER (v7.0)
// ==============================================================================
// Zero fake 14-tier clone fabrication. Unindexed sub-variants anchor honestly
// to their Sovereign Parent with reload-safe URL slugs.
// ==============================================================================

function stripAccents(s) {
  return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function normalizeNFC(s) {
  return (s || '').trim().toLowerCase().normalize('NFC');
}

export function slugifyVariant(text) {
  return stripAccents(text || '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

/**
 * Lightweight honest pointer stub (no fake 14-tier citations, timelines, or proverbs).
 */
export function hydrateSubVariantFromParent(variantTitle, parentEntity) {
  const normTitle = (variantTitle || '').normalize('NFC').trim();
  const pTitle = (parentEntity?.title || 'Heritage').normalize('NFC').trim();
  return {
    id: `${parentEntity?.id || 'variant'}_${slugifyVariant(normTitle)}`,
    title: normTitle,
    culture: parentEntity?.culture || 'Yorùbá',
    category: parentEntity?.category || 'Cultural Heritage',
    is_parent: false,
    is_unindexed_variant: true,
    sovereign_parent: pTitle,
    sovereign_parent_status: 'Living Sub-Variant',
    description: `Preserved within the ${pTitle} lineage and queued for dedicated 14-tier archival expansion.`
  };
}

/**
 * Matches an unindexed sub-variant across Sovereign Parents' sub_variants arrays.
 * Returns { variantTitle, parent, variantSlug } or null.
 * NOTE: Callers MUST run standalone corpus search first (Standalone Preemption Absolute).
 */
export function findSubVariantMatchInCorpus(query, masterCorpus) {
  if (!query || !Array.isArray(masterCorpus)) return null;
  const qTrim = (query || '').replace(/[?!.,;:'"]/g, '').trim();
  const qClean = stripAccents(qTrim);
  const qNFC = normalizeNFC(qTrim);
  const qSlug = slugifyVariant(qTrim);
  if (qClean.length < 2) return null;

  // Standalone Preemption Absolute: if a standalone corpus entity matches by title or id, never shadow it!
  const hasStandalone = masterCorpus.some((e) => {
    if (!e?.title) return false;
    const tClean = stripAccents(e.title);
    const tNoParen = stripAccents(e.title.replace(/\s*\([^)]*\)/g, '').trim());
    return normalizeNFC(e.title) === qNFC || tClean === qClean || tNoParen === qClean || (e.id && stripAccents(e.id) === qClean);
  });
  if (hasStandalone) return null;

  const matchesVariant = (sv) => {
    const svTitle = typeof sv === 'string' ? sv : sv?.title || '';
    if (!svTitle) return false;
    const svClean = stripAccents(svTitle);
    const svNFC = normalizeNFC(svTitle);
    if (svNFC === qNFC || svClean === qClean || slugifyVariant(svTitle) === qSlug) return true;
    const svNoParen = stripAccents(svTitle.replace(/\s*\([^)]*\)/g, '').trim());
    return svNoParen === qClean || slugifyVariant(svNoParen) === qSlug;
  };

  for (const parent of masterCorpus) {
    if (!Array.isArray(parent?.sub_variants)) continue;
    for (const sv of parent.sub_variants) {
      if (matchesVariant(sv)) {
        const variantTitle = (typeof sv === 'string' ? sv : sv.title).normalize('NFC').trim();
        return { variantTitle, parent, variantSlug: slugifyVariant(variantTitle) };
      }
    }
  }
  return null;
}

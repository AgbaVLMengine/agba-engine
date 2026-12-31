import { stripAccents, normalizeNFC } from './tonalContour.js';
import { CATEGORY_AFFINITY } from './relativesResolver.js';

export const ONTOLOGICAL_TIER = {
  SOVEREIGN_PARENT: 'SOVEREIGN_PARENT',
  LIVING_VARIANT: 'LIVING_VARIANT',
  AUTONOMOUS_CANON: 'AUTONOMOUS_CANON'
};

function isDomainAligned(catA, catB) {
  if (!catA || !catB || catA === catB) return true;
  return Boolean(CATEGORY_AFFINITY[catA]?.has(catB) || CATEGORY_AFFINITY[catB]?.has(catA));
}

function baseTitleNFC(raw) {
  return normalizeNFC((raw || '').split('(')[0]).toLowerCase();
}

function hasTonalSubVariantMatch(parentObj, entityTitleNFC, entityBaseNFC) {
  const pSVs = parentObj?.sub_variants || parentObj?.details?.sub_variants;
  if (!Array.isArray(pSVs) || pSVs.length === 0) return false;
  return pSVs.some((sv) => {
    const raw = typeof sv === 'string' ? sv : (sv?.title || sv?.id || '');
    const svNFC = normalizeNFC(raw).toLowerCase();
    const svBase = baseTitleNFC(raw);
    return svNFC === entityTitleNFC || (svBase && svBase === entityBaseNFC);
  });
}

export function getOntologicalClassification(entity, masterCorpus = []) {
  if (!entity) return null;

  const rawTitle = entity.title || entity.details?.title || '';
  const entityTitleClean = stripAccents(rawTitle);
  const entityTitleNFC = normalizeNFC(rawTitle).toLowerCase();
  const entityBaseNFC = baseTitleNFC(rawTitle);
  const entityId = entity.id || entity.details?.id;
  const selfCategory = entity.category || entity.details?.category || '';
  const hasCorpus = Array.isArray(masterCorpus) && masterCorpus.length > 0;

  const rawSubVariants = entity.sub_variants || entity.details?.sub_variants;
  const filteredSubVariants = (Array.isArray(rawSubVariants) ? rawSubVariants : []).filter((sv) => {
    const svTitle = typeof sv === 'string' ? sv : sv?.title;
    return stripAccents(svTitle) !== entityTitleClean;
  });
  const isExplicitParent =
    entity.is_parent === true ||
    entity.details?.is_parent === true ||
    ((entity.sovereign_parent_status === 'Sovereign Parent Concept' ||
      entity.details?.sovereign_parent_status === 'Sovereign Parent Concept') &&
      filteredSubVariants.length > 0);

  // Rule 1: Immutable Sovereign Parent (explicit is_parent or non-empty filtered sub_variants)
  if (isExplicitParent || filteredSubVariants.length > 0) {
    return {
      tier: ONTOLOGICAL_TIER.SOVEREIGN_PARENT,
      parentTitle: null,
      subVariants: filteredSubVariants
    };
  }

  // Rule 2: Anti-Corruption Firewall on declared sovereign_parent (Domain Alignment + exact NFC match)
  const declaredParent = entity.sovereign_parent || entity.details?.sovereign_parent;
  if (declaredParent && stripAccents(declaredParent) !== entityTitleClean) {
    if (!hasCorpus) {
      return { tier: ONTOLOGICAL_TIER.LIVING_VARIANT, parentTitle: declaredParent, subVariants: [] };
    }
    const declNFC = normalizeNFC(declaredParent).toLowerCase();
    const parentObj = masterCorpus.find(
      (p) => p && p.id !== entityId && (normalizeNFC(p.title || '').toLowerCase() === declNFC || baseTitleNFC(p.title) === baseTitleNFC(declaredParent))
    );
    if (
      parentObj &&
      isDomainAligned(selfCategory, parentObj.category) &&
      hasTonalSubVariantMatch(parentObj, entityTitleNFC, entityBaseNFC)
    ) {
      return { tier: ONTOLOGICAL_TIER.LIVING_VARIANT, parentTitle: parentObj.title, subVariants: [] };
    }
  }

  // Rule 3: Strict NFC Tone-Aware & Domain-Gated Reverse Sub-Variant Lookup
  if (hasCorpus && entityTitleNFC) {
    const parentInCorpus = masterCorpus.find((p) => {
      if (!p || p.id === entityId || normalizeNFC(p.title || '').toLowerCase() === entityTitleNFC) return false;
      if (!isDomainAligned(selfCategory, p.category)) return false;
      return hasTonalSubVariantMatch(p, entityTitleNFC, entityBaseNFC);
    });
    if (parentInCorpus) {
      return { tier: ONTOLOGICAL_TIER.LIVING_VARIANT, parentTitle: parentInCorpus.title, subVariants: [] };
    }
  }

  // Rule 4: Universal Compound Stem Discovery (multi-word head noun strictly within same category)
  if (hasCorpus && selfCategory && entityBaseNFC) {
    const tokens = entityBaseNFC.split(/\s+/).filter(Boolean);
    if (tokens.length >= 2 && tokens[0].length >= 3) {
      const headStem = tokens[0];
      const stemParent = masterCorpus.find((p) => {
        if (!p || p.id === entityId || p.category !== selfCategory) return false;
        const pIsParent = p.is_parent === true || (Array.isArray(p.sub_variants) && p.sub_variants.length > 0);
        if (!pIsParent) return false;
        return baseTitleNFC(p.title) === headStem;
      });
      if (stemParent) {
        return { tier: ONTOLOGICAL_TIER.LIVING_VARIANT, parentTitle: stemParent.title, subVariants: [] };
      }
    }
  }

  // Rule 5: Autonomous Sovereign Canon
  return {
    tier: ONTOLOGICAL_TIER.AUTONOMOUS_CANON,
    parentTitle: null,
    subVariants: []
  };
}

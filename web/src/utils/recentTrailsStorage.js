// Zero-PII Recent Trails persistence: stores canonical entity.id strings ONLY (never raw queries)
const STORAGE_KEY = 'agba_recent_trails_v1';
const MAX_TRAILS = 5;

function lookupEntity(corpusById, id) {
  if (!id || !corpusById) return null;
  if (corpusById instanceof Map) return corpusById.get(id) || null;
  return Object.prototype.hasOwnProperty.call(corpusById, id) ? corpusById[id] : null;
}

function readRawTrails() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

export function loadRecentTrails(corpusById) {
  const rawTrails = readRawTrails();
  const hydrated = [];
  for (const item of rawTrails) {
    if (!item || !Array.isArray(item.nodeIds)) continue;
    const validIds = item.nodeIds.filter((id) => typeof id === 'string' && Boolean(lookupEntity(corpusById, id)));
    if (validIds.length === 0) continue;
    const rootEntity = lookupEntity(corpusById, validIds[0]);
    const lastEntity = lookupEntity(corpusById, validIds[validIds.length - 1]);
    hydrated.push({
      rootId: validIds[0],
      rootTitle: rootEntity.title,
      lastTitle: lastEntity.title,
      category: rootEntity.category || 'Heritage Canon',
      nodeIds: validIds,
      count: validIds.length,
      savedAt: typeof item.savedAt === 'string' ? item.savedAt : ''
    });
  }
  return hydrated.slice(0, MAX_TRAILS);
}

export function saveRecentTrail(nodes, corpusById) {
  if (!Array.isArray(nodes) || nodes.length === 0) return loadRecentTrails(corpusById);
  const canonicalIds = [];
  for (const n of nodes) {
    const id = n?.entityId || n?.entityData?.id || n?.id;
    if (typeof id === 'string' && lookupEntity(corpusById, id) && !canonicalIds.includes(id)) {
      canonicalIds.push(id);
    }
  }
  if (canonicalIds.length === 0) return loadRecentTrails(corpusById);
  const rootId = canonicalIds[0];
  const existing = readRawTrails().filter((t) => t && t.rootId !== rootId);
  const next = [{ rootId, nodeIds: canonicalIds.slice(0, 12), savedAt: new Date().toISOString() }, ...existing].slice(0, MAX_TRAILS);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch (_) { /* iOS Private Mode safe */ }
  return loadRecentTrails(corpusById);
}

export function clearRecentTrailsStorage() {
  try { localStorage.removeItem(STORAGE_KEY); } catch (_) { /* noop */ }
  return [];
}

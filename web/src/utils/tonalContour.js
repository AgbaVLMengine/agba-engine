export function stripAccents(s) {
  return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function normalizeNFC(s) {
  return (s || '').trim().toLowerCase().normalize('NFC');
}

export function escapeRegExp(s) {
  return (s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Generate tonal contour breakdown using NFC/NFD grapheme clusters (High: ´, Low: `, Mid: none)
export function extractTonalContour(word) {
  if (!word) return [];
  const firstWord = word.normalize('NFC').split(/\s+/)[0] || word;
  const tones = [];
  const segments = Array.from(firstWord);

  for (const ch of segments) {
    const nfd = ch.normalize('NFD');
    const base = nfd[0]?.toLowerCase() || '';
    if (!'aeiouẹọ'.includes(base) && !'aeiou'.includes(nfd[0]?.toLowerCase())) continue;

    if (nfd.includes('\u0301')) {
      tones.push({ char: ch.normalize('NFC'), pitch: 'High (Mí)', arrow: '↗' });
    } else if (nfd.includes('\u0300')) {
      tones.push({ char: ch.normalize('NFC'), pitch: 'Low (Dò)', arrow: '↘' });
    } else {
      tones.push({ char: ch.normalize('NFC'), pitch: 'Mid (Rè)', arrow: '→' });
    }
  }
  return tones.slice(0, 5);
}

const MINOR_WORDS = new Set(['of', 'the', 'and', 'to', 'in', 'for', 'at', 'by', 'on']);

export function formatDisplayAliases(aliases = [], entityTitle = '') {
  if (!Array.isArray(aliases) || aliases.length === 0) return 'Canonical primary nomenclature';
  const baseTitleClean = stripAccents((entityTitle || '').replace(/\s*\([^)]*\)/g, '').trim());
  const fullTitleClean = stripAccents(entityTitle || '').trim();
  const byClean = new Map();

  for (const raw of aliases) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const clean = stripAccents(trimmed);
    const isBareAscii = clean === normalizeNFC(trimmed);
    if (isBareAscii && (clean === baseTitleClean || clean === fullTitleClean)) continue;
    const prev = byClean.get(clean);
    if (!prev || (!isBareAscii && stripAccents(prev) === normalizeNFC(prev))) {
      byClean.set(clean, trimmed);
    }
  }

  const formatted = Array.from(byClean.values()).map((a) => {
    if (a !== a.toLowerCase()) return a;
    return a.split(/\s+/).map((w, i) => (i > 0 && MINOR_WORDS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(' ');
  });

  return formatted.length > 0 ? formatted.join(', ') : 'Canonical primary nomenclature';
}

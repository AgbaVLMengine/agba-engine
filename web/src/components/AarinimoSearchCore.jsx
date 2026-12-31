import React, { useRef, useState, useMemo } from 'react';
import { Compass, Globe, Lock, X, UserCheck, ChevronDown } from 'lucide-react';
import { PEER_CULTURES } from '../hooks/useExplorationGraph';
import { decomposeYorubaName } from '../utils/onomasticDecomposer';

const DIACRITICS = ['À', 'Á', 'È', 'É', 'Ẹ̀', 'Ẹ́', 'Ì', 'Í', 'Ò', 'Ó', 'Ọ̀', 'Ọ́', 'Ù', 'Ú', 'Ṣ'];

export default function AarinimoSearchCore({
  query,
  setQuery,
  loading,
  hasSearched,
  isFocused,
  setIsFocused,
  activeCulture,
  onSelectCulture,
  onExecuteSearch,
  onCuratedDiscovery,
  onClearSearch,
  orukoMode,
  setOrukoMode,
  corpusCount = 1423
}) {
  const submitLockRef = useRef(false);
  const [cultureMenuOpen, setCultureMenuOpen] = useState(false);
  const [lockedCultureNotice, setLockedCultureNotice] = useState('');
  const [showDiacritics, setShowDiacritics] = useState(false);
  const cultureMeta = PEER_CULTURES[activeCulture] || PEER_CULTURES.yoruba;

  const onomasticMatch = useMemo(() => {
    if (!orukoMode || !query || query.trim().length < 3) return null;
    return decomposeYorubaName(query);
  }, [orukoMode, query]);

  const handleCultureClick = (cult) => {
    setCultureMenuOpen(false);
    if (!cult.productionUnlocked) {
      setLockedCultureNotice(`${cult.label} heritage archive is currently in curatorial preparation.`);
      setTimeout(() => setLockedCultureNotice(''), 4000);
      return;
    }
    setLockedCultureNotice('');
    onSelectCulture(cult.id);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (submitLockRef.current || loading || !query.trim()) return;
    submitLockRef.current = true;
    if (orukoMode && onomasticMatch?.sovereign_parents?.[0]) {
      setOrukoMode(false);
      onExecuteSearch(onomasticMatch.sovereign_parents[0]);
    } else {
      onExecuteSearch(query);
    }
    setTimeout(() => { submitLockRef.current = false; }, 250);
  };

  return (
    <div className="opon-search-core-container" style={{ textAlign: 'center', padding: hasSearched ? '10px 0 8px 0' : '24px 0 18px 0', transition: 'all 0.35s ease' }}>
      {/* 1. COMPACT CULTURE SELECTOR PILL */}
      <div style={{ position: 'relative', display: 'inline-block', marginBottom: '12px' }}>
        <button
          type="button"
          onClick={() => setCultureMenuOpen((v) => !v)}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '5px 14px', borderRadius: '999px', background: 'rgba(12, 17, 28, 0.85)', border: '1px solid rgba(212, 175, 55, 0.35)', color: '#f8fafc', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer' }}
        >
          <Globe size={13} color={cultureMeta.accent} />
          <span>{cultureMeta.label}</span>
          <ChevronDown size={12} color="#fbbf24" />
        </button>
        {cultureMenuOpen && (
          <div style={{ position: 'absolute', top: '110%', left: '50%', transform: 'translateX(-50%)', zIndex: 40, minWidth: '210px', padding: '6px', borderRadius: '12px', background: 'rgba(10, 14, 24, 0.98)', border: '1px solid rgba(212, 175, 55, 0.35)', boxShadow: '0 12px 32px rgba(0,0,0,0.8)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {Object.values(PEER_CULTURES).map((cult) => (
              <button key={cult.id} type="button" onClick={() => handleCultureClick(cult)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 10px', borderRadius: '8px', border: 'none', background: cult.id === activeCulture ? 'rgba(212, 175, 55, 0.2)' : 'transparent', color: cult.productionUnlocked ? '#f8fafc' : '#94a3b8', fontSize: '0.76rem', fontWeight: 600, cursor: 'pointer', textAlign: 'left' }}>
                <span>{cult.label}</span>
                {!cult.productionUnlocked && <Lock size={11} color="#94a3b8" />}
              </button>
            ))}
          </div>
        )}
      </div>

      {lockedCultureNotice && (
        <div style={{ maxWidth: '540px', margin: '0 auto 10px auto', padding: '6px 14px', borderRadius: '999px', background: 'rgba(217, 119, 6, 0.14)', border: '1px solid rgba(212, 175, 55, 0.35)', color: '#fbbf24', fontSize: '0.75rem', fontWeight: 600 }}>
          {lockedCultureNotice}
        </div>
      )}

      {/* 2. CANONICAL BRAND CREST */}
      <div style={{ marginBottom: hasSearched ? '8px' : '14px' }}>
        <h1 className="font-royal text-gold mobile-heading-compact" style={{ fontSize: hasSearched ? '1.6rem' : '2.45rem', fontWeight: 800, letterSpacing: '0.04em', marginBottom: '4px' }}>
          ÀGBÀ ENGINE
        </h1>
        <p className="mobile-subtitle-compact" style={{ color: 'var(--text-secondary)', fontSize: hasSearched ? '0.8rem' : '0.9rem', maxWidth: '640px', margin: '0 auto', lineHeight: 1.45 }}>
          {activeCulture === 'yoruba'
            ? 'Search any Yorùbá concept, regalia, Odù Ifá, or lineage—with or without tone marks.'
            : 'Search any cultural concept, royal regalia, oral tradition, or lineage—with or without diacritics.'}
        </p>
      </div>

      {/* 3. CONCENTRIC ÀÁRÍN ÌMỌ̀ SEARCH HEARTH (OPTION A) */}
      <form onSubmit={handleFormSubmit} style={{ maxWidth: '780px', margin: '0 auto', position: 'relative', width: '100%' }}>
        <div id="central-tooth-search-anchor" style={{ position: 'relative', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div className="dust-heart" style={{ position: 'absolute', width: '380px', height: '380px', background: 'radial-gradient(circle, rgba(212, 175, 55, 0.22) 0%, rgba(251, 191, 36, 0.08) 55%, transparent 75%)', borderRadius: '50%', pointerEvents: 'none', top: '10px' }} />

          <svg viewBox="0 -110 640 545" style={{ width: '100%', maxWidth: '580px', height: 'auto', filter: 'drop-shadow(0 18px 36px rgba(0,0,0,0.85))' }} fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="oponBronzeRim" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
                <stop offset="30%" stopColor="#d4af37" stopOpacity="0.9" />
                <stop offset="70%" stopColor="#854d0e" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#eab308" stopOpacity="0.9" />
              </linearGradient>
              <radialGradient id="oponHearthGrad" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#241b12" stopOpacity="0.96" />
                <stop offset="60%" stopColor="#120e0a" stopOpacity="0.98" />
                <stop offset="100%" stopColor="#060504" stopOpacity="1" />
              </radialGradient>
            </defs>
            <path d="M 175 355 A 250 250 0 1 1 465 355" stroke="url(#oponBronzeRim)" strokeWidth="4.5" strokeLinecap="round" className="glowing-ring" />
            <polygon points="320, 40 328, 48 320, 56 312, 48" fill="#fbbf24" stroke="#d4af37" strokeWidth="1.5" />
            <circle cx="320" cy="48" r="2" fill="#fff" />
            <circle cx="70" cy="200" r="3.5" fill="#d4af37" />
            <circle cx="570" cy="200" r="3.5" fill="#d4af37" />
            <path d="M 195 325 A 195 195 0 1 1 445 325" stroke="#d4af37" strokeWidth="2" strokeOpacity="0.45" strokeDasharray="8, 6" strokeLinecap="round" />
            <path d="M 220 295 A 145 145 0 1 1 420 295" fill="url(#oponHearthGrad)" stroke="#fbbf24" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M 235 290 C 235 340, 180 370, 140 425" stroke="#fbbf24" strokeWidth="2.6" strokeLinecap="round" className="cascading-vein" />
            <path d="M 405 290 C 405 340, 460 370, 500 425" stroke="#fbbf24" strokeWidth="2.6" strokeLinecap="round" className="cascading-vein" />
            <circle cx="140" cy="425" r="4.5" fill="#fef08a" />
            <circle cx="500" cy="425" r="4.5" fill="#fef08a" />
          </svg>

          <div className="opon-search-wrapper">
            <div className="opon-input-capsule" style={{ width: '100%', background: 'rgba(5, 7, 13, 0.95)', border: isFocused ? '2px solid #fbbf24' : '2px solid #d4af37', borderRadius: '16px', padding: '6px 10px', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: isFocused ? '0 0 28px rgba(251, 191, 36, 0.4)' : '0 10px 30px rgba(0, 0, 0, 0.8)', transition: 'all 0.25s ease' }}>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                placeholder={orukoMode ? 'Enter a Yorùbá name...' : 'Try "Orin", "Ade", or ask...'}
                style={{ flex: 1, minWidth: 0, background: 'transparent', border: 'none', color: '#f8fafc', fontSize: '16px', fontWeight: 600, outline: 'none' }}
              />
              {query && (
                <button type="button" onClick={onClearSearch} aria-label="Clear search" style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}>
                  <X size={16} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowDiacritics((v) => !v)}
                title="Toggle Yorùbá tone marks (Àmì Ohùn)"
                style={{ background: showDiacritics ? 'rgba(212, 175, 55, 0.25)' : 'rgba(255,255,255,0.06)', border: showDiacritics ? '1px solid #fbbf24' : '1px solid rgba(148,163,184,0.25)', borderRadius: '8px', padding: '4px 7px', color: showDiacritics ? '#fef08a' : '#94a3b8', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer', flexShrink: 0 }}
              >
                Àmì
              </button>
              <button
                type="submit"
                disabled={loading || !query.trim()}
                className="opon-search-btn"
                style={{ background: 'linear-gradient(135deg, #d4af37 0%, #b48519 100%)', border: 'none', borderRadius: '10px', padding: '7px 14px', color: '#05070d', fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer', flexShrink: 0 }}
              >
                {loading ? '...' : 'Search'}
              </button>
            </div>

            {activeCulture === 'yoruba' && (
              <div style={{ marginTop: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <button
                  type="button"
                  onClick={() => { const next = !orukoMode; setOrukoMode(next); if (next && !query) setQuery('Oyegunle'); }}
                  style={{ background: orukoMode ? 'rgba(212, 175, 55, 0.25)' : 'transparent', border: orukoMode ? '1px solid #fbbf24' : '1px solid rgba(212,175,55,0.35)', borderRadius: '999px', padding: '2px 10px', color: orukoMode ? '#fef08a' : 'var(--gold-light)', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  <UserCheck size={11} color="#fbbf24" /> {orukoMode ? 'Exit Orúkọ Mi' : 'Orúkọ Mi'}
                </button>
              </div>
            )}

            {showDiacritics && (
              <div className="opon-diacritics-grid animate-fade-in" style={{ width: '100%', marginTop: '6px', padding: '6px 8px', borderRadius: '12px', background: 'rgba(10, 14, 24, 0.95)', border: '1px solid rgba(212, 175, 55, 0.35)', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px', boxShadow: '0 8px 24px rgba(0, 0, 0, 0.85)' }}>
                {DIACRITICS.map((char) => (
                  <button key={char} type="button" className="opon-diacritic-btn" onClick={() => setQuery((prev) => prev + char)} style={{ width: '26px', height: '26px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '6px', background: 'rgba(18, 24, 38, 0.95)', border: '1px solid rgba(148, 163, 184, 0.25)', color: '#f8fafc', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}>
                    {char}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 3B. ORÚKỌ MI CARD (STRICTLY MUTUALLY EXCLUSIVE WHEN orukoMode IS ACTIVE) */}
        {orukoMode && onomasticMatch && (
          <div className="animate-fade-in" style={{ maxWidth: '680px', margin: '6px auto 14px auto', padding: '14px 18px', borderRadius: '14px', background: 'linear-gradient(145deg, rgba(15, 23, 42, 0.95) 0%, rgba(20, 16, 10, 0.96) 100%)', border: '1px solid rgba(212, 175, 55, 0.5)', textAlign: 'left', boxShadow: '0 12px 32px rgba(0, 0, 0, 0.75)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '0.07em', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <UserCheck size={13} /> Orúkọ Mi — Ancestral Name Decomposition: <strong style={{ color: '#fef08a', fontSize: '0.92rem' }}>{onomasticMatch.canonical_name}</strong>
              </span>
              <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '999px', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', color: '#34d399', fontWeight: 700 }}>{onomasticMatch.lineage_covenant}</span>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
              {onomasticMatch.morphemes.map((m, i) => (
                <div key={i} style={{ flex: '1 1 200px', padding: '7px 10px', borderRadius: '9px', background: 'rgba(0, 0, 0, 0.45)', border: '1px solid rgba(212, 175, 55, 0.25)' }}>
                  <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#fbbf24' }}>{m.morpheme}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.35 }}>{m.meaning}</div>
                </div>
              ))}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#f8fafc', marginBottom: '8px', lineHeight: 1.45 }}><strong>Lineage Covenant:</strong> {onomasticMatch.lineage_meaning}</div>
            {onomasticMatch.sovereign_parents?.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--gold-light)', fontWeight: 700 }}>Explore Ancestral Root in the Archive:</span>
                {onomasticMatch.sovereign_parents.map((sp) => (
                  <button key={sp} type="button" onClick={() => { setOrukoMode(false); setQuery(sp); onExecuteSearch(sp); }} style={{ padding: '3px 10px', borderRadius: '999px', background: 'rgba(212, 175, 55, 0.2)', border: '1px solid #fbbf24', color: '#fef08a', fontSize: '0.74rem', fontWeight: 700, cursor: 'pointer' }}>
                    Explore {sp} →
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </form>

      {/* 4. BINARY CHOICE OPTION B (IDLE ONLY — ZERO CLUTTER) */}
      {!hasSearched && !orukoMode && (
        <div style={{ marginTop: '18px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Not sure where to start?</span>
          <button
            type="button"
            onClick={onCuratedDiscovery}
            className="btn-ghost"
            style={{ padding: '8px 18px', borderRadius: '999px', fontSize: '0.82rem', fontWeight: 700, color: '#fbbf24', borderColor: 'rgba(212, 175, 55, 0.45)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <Compass size={14} /> Explore a Living Trail →
          </button>
        </div>
      )}
    </div>
  );
}

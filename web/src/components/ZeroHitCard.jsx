import React from 'react';
import { Compass, UserCheck, Flag, SearchX } from 'lucide-react';
import { decomposeYorubaName } from '../utils/onomasticDecomposer';

export default function ZeroHitCard({
  query = '',
  onTryOrukoMi,
  onExploreTrail,
  onSuggestEntry
}) {
  const looksLikeName = Boolean(decomposeYorubaName(query));

  return (
    <div
      className="glass-panel animate-fade-in"
      style={{
        maxWidth: '640px',
        margin: '8px auto 32px auto',
        padding: '24px 22px',
        borderRadius: '16px',
        border: '1px solid rgba(212, 175, 55, 0.3)',
        textAlign: 'center'
      }}
    >
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#fbbf24', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>
        <SearchX size={15} /> Entry Not Yet Inscribed
      </div>
      <h3 className="font-royal text-gold" style={{ fontSize: '1.25rem', marginBottom: '8px' }}>
        We haven&apos;t archived &ldquo;{query}&rdquo; yet
      </h3>
      <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '18px' }}>
        Every entry in Àgbà Engine is verified by living custodians before inscription — we never guess or redirect you to an unrelated record.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px' }}>
        {looksLikeName && (
          <button type="button" onClick={onTryOrukoMi} className="btn-gold" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '10px', fontSize: '0.82rem' }}>
            <UserCheck size={14} /> Try decoding &ldquo;{query}&rdquo; in Orúkọ Mi →
          </button>
        )}
        <button type="button" onClick={onExploreTrail} className="btn-ghost" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '10px', fontSize: '0.82rem', color: '#fbbf24', borderColor: 'rgba(212,175,55,0.4)' }}>
          <Compass size={14} /> Explore a Living Trail →
        </button>
        <button type="button" onClick={onSuggestEntry} className="btn-ghost" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '10px', fontSize: '0.82rem', color: '#fb923c', borderColor: 'rgba(200,90,50,0.4)' }}>
          <Flag size={14} /> Suggest This Entry
        </button>
      </div>
    </div>
  );
}

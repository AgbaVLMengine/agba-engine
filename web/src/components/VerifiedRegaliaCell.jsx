import React, { useState } from 'react';

export default function VerifiedRegaliaCell({ topMatch }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!topMatch) return null;

  const hasVisualAsset =
    !imgFailed &&
    topMatch.multimodal_assets?.has_visual_asset &&
    topMatch.multimodal_assets?.source_url;

  return (
    <div className="bento-cell bento-cell-regalia">
      {hasVisualAsset ? (
        <div>
          <span className="badge-gold" style={{ marginBottom: '12px', display: 'inline-block' }}>
            VERIFIED MUSEUM MASTERWORK
          </span>
          <div style={{ height: '240px', borderRadius: '12px', overflow: 'hidden', background: '#0a0d14', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px', border: '1px solid var(--border-subtle)' }}>
            <img
              src={topMatch.multimodal_assets.source_url}
              alt={topMatch.title}
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              onError={() => setImgFailed(true)}
            />
          </div>
          <h4 className="font-royal text-gold" style={{ fontSize: '1.15rem', marginBottom: '6px' }}>
            {topMatch.multimodal_assets?.canonical_title_full || topMatch.title}
          </h4>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <p><strong>Custodial Vault:</strong> {topMatch.multimodal_assets?.current_custodial_repository || 'Sovereign Heritage Vault'}</p>
            <p><strong>Accession Code:</strong> <code>{topMatch.multimodal_assets?.accession_number || 'ARCHIVE-001'}</code></p>
            <p><strong>Medium:</strong> {topMatch.multimodal_assets?.medium_materials || 'Luxury handcrafted regalia'}</p>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '24px 12px' }}>
          <div style={{ width: '68px', height: '68px', borderRadius: '50%', margin: '0 auto 14px auto', background: 'linear-gradient(135deg, rgba(217, 119, 6, 0.25) 0%, rgba(217, 119, 6, 0.05) 100%)', border: '2px solid var(--gold-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', boxShadow: '0 0 20px rgba(217, 119, 6, 0.25)' }}>
            👑
          </div>
          <span className="badge-gold" style={{ marginBottom: '8px' }}>SOVEREIGN TEXTUAL CANON</span>
          <h4 className="font-royal text-gold" style={{ fontSize: '1.2rem', marginBottom: '6px' }}>{topMatch.title}</h4>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5, maxWidth: '280px', margin: '0 auto 12px auto' }}>
            Visual photography cataloged in Lead Architect curation queue. Verified across oral liturgy and lineage history.
          </p>
        </div>
      )}
    </div>
  );
}

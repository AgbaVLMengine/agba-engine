import React, { useState } from 'react';
import { MapPin, ExternalLink, X, Landmark } from 'lucide-react';
import visualManifest from '../data/agba_unified_visual_regalia_manifest.json';

export default function GalleryTab() {
  const [selectedMuseum, setSelectedMuseum] = useState('All Repositories');
  const [filterText, setFilterText] = useState('');
  const [activeModalItem, setActiveModalItem] = useState(null);
  const [failedImgs, setFailedImgs] = useState(() => new Set());

  const markFailed = (key) => setFailedImgs((prev) => new Set(prev).add(key));
  const museums = ['All Repositories', ...new Set(visualManifest.map((i) => i.current_custodial_repository).filter(Boolean))];

  const filteredItems = visualManifest.filter((item) => {
    const matchesMuseum = selectedMuseum === 'All Repositories' || item.current_custodial_repository === selectedMuseum;
    const searchTarget = `${item.canonical_name || ''} ${item.canonical_title_full || ''} ${item.indigenous_place_of_origin || ''} ${item.museum_archival_title || ''} ${item.medium_materials || ''}`.toLowerCase();
    return matchesMuseum && (!filterText || searchTarget.includes(filterText.toLowerCase()));
  });

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 16px' }}>
      <div className="glass-panel-gold" style={{ padding: '28px', marginBottom: '26px', textAlign: 'center' }}>
        <span className="badge-gold" style={{ marginBottom: '8px' }}>
          {visualManifest.length} CURATED HERITAGE MASTERWORKS
        </span>
        <h2 className="font-royal text-gold" style={{ fontSize: '2rem', marginBottom: '8px', fontWeight: 800 }}>
          Sacred Regalia &amp; Provenance Gallery
        </h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '750px', margin: '0 auto 20px auto', fontSize: '0.94rem', lineHeight: 1.55 }}>
          Explore sacred crowns, ceremonial regalia, and ancestral masterworks documented from open-access museum collections and living heritage traditions.
        </p>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap', maxWidth: '780px', margin: '0 auto' }}>
          <div style={{ flex: 1, minWidth: '240px' }}>
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Search by masterwork name, region of origin, or materials..."
              style={{ width: '100%', padding: '11px 16px', borderRadius: '8px', background: 'rgba(0,0,0,0.4)', border: '1px solid var(--gold-border)', color: 'var(--text-primary)', outline: 'none', fontSize: '16px' }}
            />
          </div>
          <select
            value={selectedMuseum}
            onChange={(e) => setSelectedMuseum(e.target.value)}
            style={{ padding: '11px 16px', borderRadius: '8px', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', color: 'var(--gold-light)', fontWeight: 600, cursor: 'pointer' }}
          >
            {museums.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px', marginBottom: '28px' }}>
        {filteredItems.map((item, idx) => {
          const itemKey = item.filename || item.accession_number || String(idx);
          const imgSrc = item.local_asset_url || item.image_url || item.source_url;
          const showImg = Boolean(imgSrc) && !failedImgs.has(itemKey);
          return (
            <div
              key={itemKey}
              className="glass-panel"
              style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', transition: 'transform 0.25s ease, box-shadow 0.25s ease', cursor: 'pointer', border: '1px solid var(--border-subtle)' }}
              onClick={() => setActiveModalItem(item)}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 28px rgba(212, 175, 55, 0.15)'; e.currentTarget.style.borderColor = 'var(--gold-border)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
            >
              <div style={{ height: '210px', background: '#0a0d14', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                {showImg ? (
                  <img src={imgSrc} alt={item.canonical_name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" onError={() => markFailed(itemKey)} />
                ) : (
                  <Landmark size={40} color="#d4af37" opacity={0.75} />
                )}
                <div style={{ position: 'absolute', bottom: '10px', right: '10px', background: 'rgba(0,0,0,0.72)', padding: '4px 10px', borderRadius: '6px', fontSize: '0.72rem', color: 'var(--gold-light)', backdropFilter: 'blur(4px)' }}>
                  Inspect Provenance
                </div>
              </div>

              <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <h3 className="font-royal text-gold" style={{ fontSize: '1.12rem', lineHeight: 1.25, marginBottom: '6px' }}>{item.canonical_name}</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '10px' }}>{item.museum_archival_title}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  <MapPin size={14} color="#d4af37" />
                  <span style={{ color: 'var(--gold-light)', fontWeight: 600 }}>{item.indigenous_place_of_origin}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 'auto', paddingTop: '10px', borderTop: '1px solid var(--border-subtle)' }}>
                  <Landmark size={13} />
                  <span>{item.current_custodial_repository}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '32px', lineHeight: 1.5 }}>
        Provenance records cite open-access museum collections and living heritage traditions for educational reference; custodial rights remain with originating communities and holding institutions.
      </p>

      {activeModalItem && (() => {
        const modalKey = `modal_${activeModalItem.filename || activeModalItem.accession_number || activeModalItem.canonical_name}`;
        const modalSrc = activeModalItem.local_asset_url || activeModalItem.image_url || activeModalItem.source_url;
        const showModalImg = Boolean(modalSrc) && !failedImgs.has(modalKey);
        return (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '20px' }}>
            <div className="glass-panel-gold animate-fade-in" style={{ maxWidth: '860px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '28px', position: 'relative' }}>
              <button onClick={() => setActiveModalItem(null)} aria-label="Close provenance record" style={{ position: 'absolute', top: '18px', right: '18px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={24} />
              </button>

              <span className="badge-gold" style={{ marginBottom: '10px' }}>DOCUMENTED PROVENANCE RECORD</span>
              <h2 className="font-royal text-gold" style={{ fontSize: '1.7rem', marginBottom: '4px', paddingRight: '32px' }}>
                {activeModalItem.canonical_title_full || activeModalItem.canonical_name}
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '20px' }}>
                Archival Catalog Title: <strong>{activeModalItem.museum_archival_title}</strong> | Accession: <code>{activeModalItem.accession_number}</code>
              </p>

              <div className="regalia-modal-grid">
                <div className="regalia-modal-image-container" style={{ borderRadius: '10px', overflow: 'hidden', background: '#07090e', display: 'flex', alignItems: 'center', justifyContent: 'center', maxHeight: '340px', border: '1px solid var(--border-subtle)' }}>
                  {showModalImg ? (
                    <img src={modalSrc} alt={activeModalItem.canonical_name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} onError={() => markFailed(modalKey)} />
                  ) : (
                    <Landmark size={52} color="#d4af37" opacity={0.75} />
                  )}
                </div>

                <div className="regalia-modal-table-container" style={{ background: 'rgba(0,0,0,0.3)', padding: '16px', borderRadius: '10px', fontSize: '0.86rem' }}>
                  <table className="regalia-modal-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <tbody>
                      <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '7px 0', color: 'var(--text-muted)', width: '40%' }}>Indigenous Origin:</td>
                        <td style={{ padding: '7px 0', color: '#34d399', fontWeight: 600 }}>{activeModalItem.indigenous_place_of_origin}</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '7px 0', color: 'var(--text-muted)' }}>Custodial Museum:</td>
                        <td style={{ padding: '7px 0', fontWeight: 600 }}>{activeModalItem.current_custodial_repository}</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '7px 0', color: 'var(--text-muted)' }}>Creation Epoch:</td>
                        <td style={{ padding: '7px 0' }}>{activeModalItem.creation_epoch}</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '7px 0', color: 'var(--text-muted)' }}>Master Artisan / Guild:</td>
                        <td style={{ padding: '7px 0' }}>{activeModalItem.master_artisan_or_guild}</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '7px 0', color: 'var(--text-muted)' }}>Materials:</td>
                        <td style={{ padding: '7px 0' }}>{activeModalItem.medium_materials}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '7px 0', color: 'var(--text-muted)' }}>Public License:</td>
                        <td style={{ padding: '7px 0' }}>{activeModalItem.license || 'Open Educational Archive'}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={{ background: 'rgba(212, 175, 55, 0.05)', borderLeft: '4px solid var(--gold-primary)', padding: '14px 16px', borderRadius: '4px', marginBottom: '14px' }}>
                <h4 style={{ color: 'var(--gold-light)', marginBottom: '6px' }}>Cultural &amp; Historical Context</h4>
                <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-primary)' }}>{activeModalItem.corpus_deep_description}</p>
              </div>

              <div style={{ background: 'rgba(16, 185, 129, 0.05)', borderLeft: '4px solid #10b981', padding: '14px 16px', borderRadius: '4px', marginBottom: '18px' }}>
                <h4 style={{ color: '#86efac', marginBottom: '6px' }}>Philosophical Context &amp; Sacred Semiotics</h4>
                <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-primary)' }}>{activeModalItem.philosophical_context}</p>
              </div>

              {activeModalItem.source_url && (
                <a href={activeModalItem.source_url} target="_blank" rel="noopener noreferrer" className="btn-gold" style={{ textDecoration: 'none' }}>
                  <span>View on Museum Archival Catalog</span>
                  <ExternalLink size={16} />
                </a>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
}

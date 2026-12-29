import React, { useState, useEffect } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { formatDisplayAliases } from '../utils/tonalContour';

export default function Tier14KnowledgeAccordion({
  topMatch,
  isParent,
  isVariant,
  parentTitleToDisplay,
  etymologyText
}) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [topMatch?.id, topMatch?.title]);

  if (!topMatch) return null;

  // Preserve explicit details?.<key> property syntax (no destructuring) for ui_contract.py DETAIL_KEY_RX
  const tier14Items = [
    ['1. Canonical Entity ID', topMatch.details?.id || topMatch.id, true],
    ['2. Canonical Title (25-Letter Orthography)', topMatch.details?.title || topMatch.title, false],
    ['3. Sovereign Parent Classification', isParent ? 'Sovereign Parent Concept' : isVariant ? `Living Sub-Variant of ${parentTitleToDisplay}` : 'Autonomous Cultural Canon', false],
    ['4. Cultural Domain Category', topMatch.details?.category || topMatch.category, false],
    ['5. Aliases & Cross-Dialect Variants', formatDisplayAliases(topMatch.details?.aliases, topMatch.title), false],
    ['6. Primary Cultural Description', topMatch.details?.description, false],
    ['7. Historical Antiquity Timeline', topMatch.details?.historical_timeline || 'Deep antiquity tracing to classical Ilé-Ifẹ̀.', false],
    ['8. Etymology, Linguistics & Philosophy', etymologyText, false],
    ['9. Materiality & Craftsmanship', topMatch.details?.material_and_craftsmanship || 'Indigenous craftsmanship and materials.', false],
    ['10. Social Protocol & Ritual Context', topMatch.details?.social_and_ritual_context || 'Integral to royal court and ancestral rites.', false],
    ['11. Proverbs & Praise Poetry (Oríkì)', Array.isArray(topMatch.details?.proverbs_and_oral_traditions) && topMatch.details?.proverbs_and_oral_traditions.length > 0 ? topMatch.details.proverbs_and_oral_traditions : [topMatch.details?.proverbs_and_oral_traditions || 'Preserved across oral verse.'], 'list'],
    ['12. Transatlantic Diaspora Connections', topMatch.details?.diaspora_connections || 'Survives in Brazil Candomblé and Cuban Santería.', false],
    ['13. Geographical Origin', topMatch.details?.geographical_origin || 'Yorùbáland (Southwestern Nigeria & Diaspora)', false],
    ['14. Curatorial & Ethical Guidelines', topMatch.details?.curatorial_and_ethical_guidelines || topMatch.details?.curatorial_guidelines || topMatch.details?.media_production_notes || 'Ensure authentic period representation and correct tonal pronunciation.', false]
  ];

  return (
    <div className="glass-panel" style={{ marginTop: '20px', marginBottom: '28px', borderRadius: '14px', border: '1px solid rgba(212, 175, 55, 0.25)', overflow: 'hidden' }}>
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        style={{ width: '100%', padding: '16px 22px', background: 'rgba(212, 175, 55, 0.08)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', cursor: 'pointer', textAlign: 'left', color: '#fbbf24' }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.95rem' }}>
          <BookOpen size={17} />
          {isOpen ? 'Hide 14-Tier Knowledge Graph Schema' : 'Explore 14-Tier Knowledge Graph Schema'}
        </span>
        {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>

      {isOpen && (
        <div className="animate-fade-in" style={{ padding: '22px' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', marginBottom: '16px' }}>
            Standardized 14-Tier Cultural Knowledge Graph Metadata Schema.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px' }}>
            {tier14Items.map(([label, val, mode]) => (
              <div key={label} style={{ background: 'rgba(0,0,0,0.3)', padding: '14px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                <strong style={{ color: 'var(--gold-light)' }}>{label}:</strong>
                {mode === 'list' && Array.isArray(val) ? (
                  <ul style={{ margin: '6px 0 0 0', paddingLeft: '18px', fontSize: '0.86rem', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {val.map((p, idx) => <li key={idx}>{p}</li>)}
                  </ul>
                ) : (
                  <p style={{ fontSize: '0.88rem', marginTop: '4px' }}>{mode === true ? <code>{val}</code> : val}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

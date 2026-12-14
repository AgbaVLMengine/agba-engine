import React from 'react';

export default function Tier14KnowledgeAccordion({
  isOpen,
  topMatch,
  isParent,
  isVariant,
  parentTitleToDisplay,
  etymologyText
}) {
  if (!isOpen || !topMatch) return null;

  // Preserve explicit details?.<key> property syntax (no destructuring) for ui_contract.py DETAIL_KEY_RX
  const tier14Items = [
    ['1. Canonical Entity ID', topMatch.details?.id || topMatch.id, true],
    ['2. Canonical Title (25-Letter Orthography)', topMatch.details?.title || topMatch.title, false],
    ['3. Sovereign Parent Classification', isParent ? 'Sovereign Parent Concept' : isVariant ? `Living Sub-Variant of ${parentTitleToDisplay}` : 'Autonomous Cultural Canon', false],
    ['4. Cultural Domain Category', topMatch.details?.category || topMatch.category, false],
    ['5. Aliases & Cross-Dialect Variants', (topMatch.details?.aliases || []).join(', ') || 'Canonical primary nomenclature', false],
    ['6. Primary Cultural Description', topMatch.details?.description, false],
    ['7. Historical Antiquity Timeline', topMatch.details?.historical_timeline || 'Deep antiquity tracing to classical Ilé-Ifẹ̀.', false],
    ['8. Etymology, Linguistics & Philosophy', etymologyText, false],
    ['9. Materiality & Craftsmanship', topMatch.details?.material_and_craftsmanship || 'Indigenous craftsmanship and materials.', false],
    ['10. Social Protocol & Ritual Context', topMatch.details?.social_and_ritual_context || 'Integral to royal court and ancestral rites.', false],
    ['11. Proverbs & Praise Poetry (Oríkì)', Array.isArray(topMatch.details?.proverbs_and_oral_traditions) ? topMatch.details?.proverbs_and_oral_traditions.join('; ') : topMatch.details?.proverbs_and_oral_traditions || 'Preserved across oral verse.', false],
    ['12. Transatlantic Diaspora Connections', topMatch.details?.diaspora_connections || 'Survives in Brazil Candomblé and Cuban Santería.', false],
    ['13. Geographical Origin', topMatch.details?.geographical_origin || 'Yorùbáland (Southwestern Nigeria & Diaspora)', false],
    ['14. Curatorial & Ethical Guidelines', topMatch.details?.curatorial_and_ethical_guidelines || topMatch.details?.curatorial_guidelines || topMatch.details?.media_production_notes || 'Ensure authentic period representation and correct tonal pronunciation.', false]
  ];

  return (
    <div className="glass-panel animate-fade-in" style={{ padding: '28px', marginBottom: '28px' }}>
      <h3 className="font-royal text-gold" style={{ fontSize: '1.4rem', marginBottom: '8px' }}>
        14-Tier Cultural Knowledge Graph Schema
      </h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', marginBottom: '20px' }}>
        Standardized 14-Tier Cultural Knowledge Graph Metadata Schema.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
        {tier14Items.map(([label, val, isCode]) => (
          <div key={label} style={{ background: 'rgba(0,0,0,0.3)', padding: '14px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
            <strong style={{ color: 'var(--gold-light)' }}>{label}:</strong>
            <p style={{ fontSize: '0.88rem', marginTop: '4px' }}>{isCode ? <code>{val}</code> : val}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

import React, { useMemo } from 'react';
import { Sparkles, Compass } from 'lucide-react';
import { stripAccents } from '../utils/tonalContour';

export default function LivingVariantConstellationGrid({
  subVariants,
  onSelectVariant,
  masterCorpus = [],
  activeUnindexedVariant = null
}) {
  const idToTitleMap = useMemo(() => {
    const map = new Map();
    if (Array.isArray(masterCorpus)) {
      for (const item of masterCorpus) {
        if (item?.id && item?.title) {
          map.set(item.id, item.title);
          map.set(item.id.toLowerCase(), item.title);
        }
      }
    }
    return map;
  }, [masterCorpus]);

  if (!subVariants || !Array.isArray(subVariants) || subVariants.length === 0) return null;
  const activeClean = activeUnindexedVariant ? stripAccents(activeUnindexedVariant) : '';

  return (
    <div
      id="living-variants-anchor"
      style={{
        marginTop: '20px',
        scrollMarginTop: '16px',
        padding: '16px 18px',
        background: 'linear-gradient(135deg, rgba(20, 24, 35, 0.75) 0%, rgba(13, 17, 26, 0.9) 100%)',
        border: '1px solid rgba(212, 175, 55, 0.25)',
        borderRadius: '14px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Compass size={16} color="#fbbf24" />
          <span style={{ fontSize: '0.86rem', fontWeight: 700, color: '#fbbf24', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
            Living Sub-Variants Constellation
          </span>
        </div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          {subVariants.length > 6 && (
            <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Scroll for all {subVariants.length}</span>
          )}
          <span style={{ fontSize: '0.72rem', background: 'rgba(212, 175, 55, 0.12)', color: '#d4af37', border: '1px solid rgba(212, 175, 55, 0.3)', padding: '2px 8px', borderRadius: '12px', fontWeight: 600 }}>
            {subVariants.length} Active Nodes
          </span>
        </div>
      </div>

      <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '14px', lineHeight: 1.45 }}>
        Tap any living variant below to explore its dedicated profile or lineage placement.
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', maxHeight: '280px', overflowY: 'auto', scrollbarWidth: 'thin', paddingBottom: '10px' }}>
        {subVariants.map((variant, idx) => {
          const rawLabel = typeof variant === 'string' ? variant : variant?.title || variant?.name || variant?.id;
          if (!rawLabel) return null;
          const variantTitle = idToTitleMap.get(rawLabel) || idToTitleMap.get(rawLabel.toLowerCase()) || rawLabel;
          const isHighlighted = Boolean(activeClean && stripAccents(variantTitle) === activeClean);

          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectVariant && onSelectVariant(variantTitle)}
              style={{
                background: isHighlighted
                  ? 'linear-gradient(135deg, rgba(245, 158, 11, 0.28) 0%, rgba(217, 119, 6, 0.18) 100%)'
                  : 'radial-gradient(circle at 50% 0%, rgba(212, 175, 55, 0.15) 0%, rgba(15, 23, 42, 0.6) 100%)',
                border: isHighlighted ? '2px solid #fbbf24' : '1px solid rgba(212, 175, 55, 0.35)',
                borderRadius: '10px',
                padding: '7px 14px',
                color: isHighlighted ? '#fef08a' : '#f8fafc',
                fontSize: '0.84rem',
                fontWeight: isHighlighted ? 700 : 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                boxShadow: isHighlighted ? '0 0 18px rgba(251, 191, 36, 0.45)' : '0 2px 8px rgba(0, 0, 0, 0.25)'
              }}
            >
              <Sparkles size={12} color="#fbbf24" />
              <span>{variantTitle}</span>
              <span style={{ fontSize: '0.72rem', color: '#fbbf24', opacity: 0.85 }}>→</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

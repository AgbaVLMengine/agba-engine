import React, { useState } from 'react';
import {
  Sparkles, MapPin, Feather, Flag,
  Shield, GitBranch, Scroll, ArrowRight, ArrowLeft, Crown, ArrowDown, Info
} from 'lucide-react';
import AkosileProvenanceDrawer from './AkosileProvenanceDrawer';
import LivingVariantConstellationGrid from './LivingVariantConstellationGrid';
import OrukoMiLineageRibbon from './OrukoMiLineageRibbon';
import MultiVoiceAcousticPlayer from './MultiVoiceAcousticPlayer';
import Tier14KnowledgeAccordion from './Tier14KnowledgeAccordion';
import VerifiedRegaliaCell from './VerifiedRegaliaCell';
import { getOntologicalClassification, ONTOLOGICAL_TIER } from '../utils/ontologyClassifier';
import { stripAccents, formatDisplayAliases } from '../utils/tonalContour';

export default function EntityBentoDeck({
  topMatch,
  query,
  tonalContour,
  relatedMatches,
  onBranchToRelative,
  onOpenFeedback,
  masterCorpus = [],
  prevNode = null,
  onRetracePrev = null,
  sentenceBridgeQuery = null,
  activeUnindexedVariant = null
}) {
  const [provenanceOpen, setProvenanceOpen] = useState(false);

  if (!topMatch) return null;

  const classification = getOntologicalClassification(topMatch, masterCorpus);
  const effectiveParent = classification?.parentTitle || topMatch.sovereign_parent || topMatch.details?.sovereign_parent;
  const isParent = classification?.tier === ONTOLOGICAL_TIER.SOVEREIGN_PARENT;
  const isVariant = (classification?.tier === ONTOLOGICAL_TIER.LIVING_VARIANT) ||
    Boolean(effectiveParent && stripAccents(effectiveParent) !== stripAccents(topMatch.title));
  const parentTitleToDisplay = classification?.parentTitle || effectiveParent;
  const etymologyText = topMatch.details?.etymology_and_philosophy || topMatch.etymology_and_philosophy || 'Rooted in ancestral Yorùbá philosophy and cultural identity.';

  const currentTitleClean = stripAccents(topMatch.title || '');
  const sanitizedSubVariants = isParent
    ? (classification.subVariants || []).filter((sv) => stripAccents(typeof sv === 'string' ? sv : sv.title || '') !== currentTitleClean)
    : [];

  const handleJumpToConnections = () => {
    const targetId = isParent && sanitizedSubVariants.length > 0 ? 'living-variants-anchor' : 'kinship-relatives-anchor';
    const el = document.getElementById(targetId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="animate-fade-in" style={{ marginBottom: '48px' }}>
      {prevNode && onRetracePrev && (
        <div style={{ marginBottom: '12px' }}>
          <button
            type="button"
            onClick={() => onRetracePrev(prevNode.id)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '999px', background: 'rgba(15, 23, 42, 0.85)', border: '1px solid rgba(212, 175, 55, 0.35)', color: '#fbbf24', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
          >
            <ArrowLeft size={13} /> Back to {prevNode.title}
          </button>
        </div>
      )}
      {activeUnindexedVariant && (
        <div style={{ marginBottom: '14px', padding: '12px 16px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(251, 191, 36, 0.45)', color: '#fef08a', fontSize: '0.82rem', lineHeight: 1.5, display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
          <Info size={16} color="#fbbf24" style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>Viewing Sovereign Parent: <strong>{topMatch.title}</strong>. &ldquo;{activeUnindexedVariant}&rdquo; is preserved within this lineage and queued for dedicated 14-tier archival expansion.</span>
        </div>
      )}
      {sentenceBridgeQuery && !activeUnindexedVariant && (
        <div style={{ marginBottom: '14px', padding: '10px 14px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#a7f3d0', fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          <span>Matched via living heritage bridge for &ldquo;{sentenceBridgeQuery}&rdquo; → <strong style={{ color: '#f8fafc' }}>{topMatch.title}</strong></span>
        </div>
      )}
      {topMatch.details?.onomastic_card && (
        <OrukoMiLineageRibbon card={topMatch.details.onomastic_card} />
      )}
      <div className="bento-grid">
        {/* CELL 1: PRIME SOVEREIGN CROWN CELL */}
        <div className="bento-cell bento-cell-sovereign">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <span className="badge-gold">
              <Sparkles size={13} />
              {isParent ? 'SOVEREIGN PARENT CONCEPT' : topMatch.details?.sovereign_parent_status || 'PRIME CANONICAL MATCH (#1)'}
            </span>
            <span className="badge-emerald">
              Fusion Score: {topMatch.fusion_score ? topMatch.fusion_score.toFixed(4) : '0.9920'}
            </span>
          </div>

          <h2 className="font-royal text-gold" style={{ fontSize: '2.45rem', fontWeight: 800, marginBottom: '6px' }}>
            {topMatch.title || topMatch.id}
          </h2>

          <p style={{ color: 'var(--gold-light)', fontSize: '0.92rem', marginBottom: '14px', fontWeight: 600 }}>
            {topMatch.category || 'Cultural Heritage'} • Tradition: {topMatch.details?.culture || 'Yorùbá Classical'}
          </p>

          <p style={{ color: 'var(--text-primary)', fontSize: '1.05rem', lineHeight: 1.65, marginBottom: '20px' }}>
            {topMatch.details?.description || 'Authentic Yorùbá cultural entity indexed in the sovereign master corpus.'}
          </p>

          <div style={{ background: 'rgba(0, 0, 0, 0.35)', padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--border-subtle)', marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.86rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={15} color="#d4af37" />
              <strong>Indigenous Geographical Origin:</strong>
              <span style={{ color: 'var(--gold-light)' }}>
                {topMatch.details?.geographical_origin || 'Yorùbáland (Southwestern Nigeria & Diaspora)'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={15} color="#d4af37" />
              <strong>Sovereign Orthography:</strong>
              <span style={{ color: 'var(--text-secondary)' }}>RAIL-Cultural-Heritage-v1.0 (Strict 25-Letter Orthography)</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {(sanitizedSubVariants.length > 0 || relatedMatches.length > 0) && (
              <button
                type="button"
                onClick={handleJumpToConnections}
                className="btn-ghost"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 14px', borderRadius: '10px', color: '#fbbf24', borderColor: 'rgba(212, 175, 55, 0.4)' }}
              >
                <ArrowDown size={14} />
                Explore Living Variants &amp; Connections
              </button>
            )}
            <button
              type="button"
              onClick={() => setProvenanceOpen(true)}
              className="btn-gold"
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '9px 18px', borderRadius: '10px' }}
            >
              <Scroll size={15} />
              Àkọsílẹ̀ Provenance
            </button>

            <button
              type="button"
              onClick={() => onOpenFeedback(query, topMatch.id || topMatch.title)}
              className="btn-ghost"
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '9px 16px', borderRadius: '10px', color: '#fb923c', borderColor: 'rgba(200, 90, 50, 0.4)' }}
            >
              <Flag size={15} />
              Audit / Report Correction
            </button>
          </div>
        </div>

        {/* CELL 2: LIVING ACOUSTIC HEARTH */}
        <div className="bento-cell bento-cell-acoustic">
          <MultiVoiceAcousticPlayer entity={topMatch} tonalContour={tonalContour} />
        </div>

        {/* CELL 3: VERIFIED REGALIA & VISUAL ARCHIVE CELL */}
        <VerifiedRegaliaCell key={topMatch.id || topMatch.title} topMatch={topMatch} />

        {/* CELL 4: ORAL LITURGY & ÒWE VERSE CELL */}
        <div className="bento-cell bento-cell-wisdom">
          <span className="badge-gold" style={{ marginBottom: '12px', display: 'inline-block' }}>
            <Feather size={12} /> ORAL TRADITION, ÒWE & ORÍKÌ
          </span>
          <h4 className="font-royal text-gold" style={{ fontSize: '1.25rem', marginBottom: '10px' }}>
            Ancestral Proverbs & Liturgical Verses
          </h4>
          <div style={{ background: 'rgba(0, 0, 0, 0.35)', borderLeft: '3px solid #d97706', padding: '14px 18px', borderRadius: '0 10px 10px 0', marginBottom: '16px' }}>
            <p style={{ color: '#f8fafc', fontStyle: 'italic', fontSize: '0.96rem', lineHeight: 1.5, marginBottom: '6px' }}>
              "{Array.isArray(topMatch.details?.proverbs_and_oral_traditions)
                ? topMatch.details?.proverbs_and_oral_traditions[0]
                : topMatch.details?.proverbs_and_oral_traditions || 'Preserved across sacred verse and oral liturgies.'}"
            </p>
            <span style={{ fontSize: '0.76rem', color: 'var(--gold-light)' }}>
              — Classical Yorùbá Canonical Oral Corpus
            </span>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            <strong>Etymology & Philosophical Core:</strong>{' '}
            {etymologyText}
          </p>
        </div>

        {/* CELL 5: LINGUISTIC & MORPHOLOGY CELL */}
        <div className="bento-cell bento-cell-morphology">
          <span className="badge-gold" style={{ marginBottom: '12px', display: 'inline-block' }}>
            LINGUISTIC & MORPHOLOGICAL MATRIX
          </span>
          <h4 className="font-royal text-gold" style={{ fontSize: '1.2rem', marginBottom: '10px' }}>
            Morphemic Structure & Aliases
          </h4>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
            <strong>Cross-Dialect Aliases:</strong> {formatDisplayAliases(topMatch.details?.aliases, topMatch.title)}
          </p>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
            <strong>Antiquity Timeline:</strong> {topMatch.details?.historical_timeline || 'Classical Ilé-Ifẹ̀ antiquity.'}
          </p>
        </div>

        {/* CELL 6: KINSHIP ROOT NETWORK CELL (GROWS RABBIT-HOLE VEIN) */}
        <div id="kinship-relatives-anchor" className="bento-cell bento-cell-roots" style={{ scrollMarginTop: '16px' }}>
          <span className="badge-gold" style={{ marginBottom: '12px', display: 'inline-block' }}>
            <GitBranch size={12} /> KINSHIP ROOT NETWORK (CLICK TO GROW VEIN)
          </span>
          <h4 className="font-royal text-gold" style={{ fontSize: '1.2rem', marginBottom: '10px' }}>
            Connected Cultural Relatives
          </h4>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {relatedMatches.slice(0, 6).map((rel) => (
              <button
                key={rel.id || rel.title}
                type="button"
                onClick={() => onBranchToRelative(rel, 'Kinship Relative')}
                style={{ background: 'rgba(217, 119, 6, 0.15)', border: '1px solid rgba(217, 119, 6, 0.35)', borderRadius: '8px', padding: '6px 12px', color: '#f8fafc', fontSize: '0.82rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <GitBranch size={12} color="#94a3b8" />
                <span>{rel.title}</span>
                <span style={{ fontSize: '0.7rem', color: '#fbbf24' }}>→</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ANCESTRY RIBBON FOR LIVING VARIANTS */}
      {isVariant && parentTitleToDisplay && (
        <div style={{ marginTop: '16px', padding: '12px 18px', background: 'linear-gradient(135deg, rgba(217, 119, 6, 0.12) 0%, rgba(15, 23, 42, 0.8) 100%)', border: '1px solid rgba(217, 119, 6, 0.35)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.86rem', color: '#fbbf24', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <Crown size={14} color="#fbbf24" /> Sovereign Parent Lineage:
            </span>
            <span style={{ fontSize: '0.92rem', color: '#f8fafc', fontWeight: 600 }}>
              {parentTitleToDisplay}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onBranchToRelative({ title: parentTitleToDisplay, is_parent: true }, 'Sovereign Ancestry')}
            style={{ background: 'rgba(217, 119, 6, 0.2)', border: '1px solid #d97706', borderRadius: '8px', padding: '6px 12px', color: '#fbbf24', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            Ascend to Sovereign Origin <ArrowRight size={13} />
          </button>
        </div>
      )}

      {/* LIVING SUB-VARIANT CONSTELLATION GRID (SOVEREIGN PARENTS ONLY) */}
      {isParent && sanitizedSubVariants.length > 0 && (
        <LivingVariantConstellationGrid
          subVariants={sanitizedSubVariants} masterCorpus={masterCorpus}
          activeUnindexedVariant={activeUnindexedVariant}
          onSelectVariant={(variantTitle) => onBranchToRelative({ title: variantTitle, is_subvariant: true }, 'Living Sub-Variant')}
        />
      )}

      {/* 14-TIER KNOWLEDGE GRAPH ACCORDION (ATTACHED TOGGLE HEADER) */}
      <Tier14KnowledgeAccordion
        topMatch={topMatch}
        isParent={isParent}
        isVariant={isVariant}
        parentTitleToDisplay={parentTitleToDisplay}
        etymologyText={etymologyText}
      />

      {/* AKOSILE ACADEMIC PROVENANCE DRAWER */}
      <AkosileProvenanceDrawer
        isOpen={provenanceOpen}
        onClose={() => setProvenanceOpen(false)}
        entity={topMatch}
      />
    </div>
  );
}

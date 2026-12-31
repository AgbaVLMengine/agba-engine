import React, { useState, useRef, useEffect } from 'react';
import { X, Send, AlertTriangle, CheckCircle, ThumbsUp, ThumbsDown, Sparkles } from 'lucide-react';
import { logFieldEvent, sanitizeZeroPii } from '../utils/fieldAuditLogger';

function generateIdempotencyKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `note_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export default function FeedbackModal({
  isOpen,
  onClose,
  defaultConcept,
  defaultEntityId,
  initialMode = 'correction',
  apiBaseUrl
}) {
  const isSuggest = initialMode === 'suggest';
  const [rating, setRating] = useState('thumbs_down');
  const [correction, setCorrection] = useState('');
  const [tag, setTag] = useState(isSuggest ? 'missing_entry' : 'diacritic_correction');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const submitLockRef = useRef(false);

  useEffect(() => {
    if (!isOpen) return;
    setCorrection('');
    setStatusMsg('');
    setRating('thumbs_down');
    setTag(initialMode === 'suggest' ? 'missing_entry' : 'diacritic_correction');
  }, [isOpen, initialMode, defaultConcept]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current || submitting) return;
    submitLockRef.current = true;
    setSubmitting(true);
    setStatusMsg('');

    const idempotencyKey = generateIdempotencyKey();
    const safeConcept = sanitizeZeroPii(defaultConcept || '', 120);
    const safeNote = sanitizeZeroPii(correction.trim(), 500);
    const payload = {
      query_id: `curatorial_${Date.now()}`,
      idempotency_key: idempotencyKey,
      mode: isSuggest ? 'suggest' : 'correction',
      rating: isSuggest ? 'suggestion' : rating,
      queried_concept: safeConcept,
      returned_entity_id: defaultEntityId || safeConcept,
      user_correction: safeNote,
      tags: [tag, isSuggest ? 'entry_suggestion' : 'curatorial_review']
    };

    try {
      const res = await fetch(`${apiBaseUrl}/v6/telemetry/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(import.meta.env.VITE_AGBA_API_KEY ? { 'X-AGBA-API-KEY': import.meta.env.VITE_AGBA_API_KEY } : {}),
          'X-Idempotency-Key': idempotencyKey
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setStatusMsg('Thank you. Your note has been delivered to our curatorial review desk.');
      } else {
        logFieldEvent({ event_type: isSuggest ? 'SUGGESTION_OFFLINE' : 'CORRECTION_OFFLINE', raw_query: `${safeConcept} | ${tag}: ${safeNote}`, top_match_id: defaultEntityId || null });
        setStatusMsg('Saved to your local device review log (archive service currently offline).');
      }
      setTimeout(() => { setStatusMsg(''); onClose(); }, 2200);
    } catch (_) {
      logFieldEvent({ event_type: isSuggest ? 'SUGGESTION_OFFLINE' : 'CORRECTION_OFFLINE', raw_query: `${safeConcept} | ${tag}: ${safeNote}`, top_match_id: defaultEntityId || null });
      setStatusMsg('Saved to your local device review log (archive service currently offline).');
      setTimeout(() => { setStatusMsg(''); onClose(); }, 2200);
    } finally {
      setSubmitting(false);
      submitLockRef.current = false;
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '20px' }}>
      <div className="glass-panel-gold" style={{ maxWidth: '540px', width: '100%', padding: '26px', position: 'relative' }}>
        <button onClick={onClose} aria-label="Close modal" style={{ position: 'absolute', top: '18px', right: '18px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
          <X size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', paddingRight: '32px' }}>
          {isSuggest ? <Sparkles color="#fbbf24" size={22} /> : <AlertTriangle color="#fb923c" size={22} />}
          <h3 className="font-royal text-gold" style={{ fontSize: '1.22rem', margin: 0 }}>
            {isSuggest ? 'Suggest a Missing Heritage Entry' : 'Report a Cultural Correction'}
          </h3>
        </div>

        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.5 }}>
          {isSuggest
            ? 'Share a heritage concept, lineage, instrument, or proverb you would like our curators to research and document.'
            : 'Share a tone-mark correction, regional context, or provenance note for our editorial curation desk.'}
        </p>

        {statusMsg ? (
          <div style={{ padding: '16px', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid #10b981', borderRadius: '8px', color: '#34d399', textAlign: 'center', fontSize: '0.9rem' }}>
            <CheckCircle size={26} style={{ margin: '0 auto 8px auto', display: 'block' }} />
            {statusMsg}
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                {isSuggest ? 'Suggested Concept or Term' : 'Archive Entry / Searched Term'}
              </label>
              <input
                type="text"
                disabled
                value={defaultConcept || defaultEntityId || 'General Archive Note'}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--border-subtle)', color: 'var(--gold-light)', fontWeight: 600 }}
              />
            </div>

            {!isSuggest && (
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Assessment
                </label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="button" onClick={() => setRating('thumbs_down')} style={{ flex: 1, padding: '8px', borderRadius: '6px', border: rating === 'thumbs_down' ? '1px solid #ef4444' : '1px solid var(--border-subtle)', background: rating === 'thumbs_down' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255, 255, 255, 0.03)', color: rating === 'thumbs_down' ? '#fca5a5' : 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.84rem' }}>
                    <ThumbsDown size={15} /> Needs Correction
                  </button>
                  <button type="button" onClick={() => setRating('thumbs_up')} style={{ flex: 1, padding: '8px', borderRadius: '6px', border: rating === 'thumbs_up' ? '1px solid #10b981' : '1px solid var(--border-subtle)', background: rating === 'thumbs_up' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.03)', color: rating === 'thumbs_up' ? '#86efac' : 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.84rem' }}>
                    <ThumbsUp size={15} /> Accurate Entry
                  </button>
                </div>
              </div>
            )}

            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                {isSuggest ? 'Suggestion Category' : 'Note Category'}
              </label>
              <select
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                {isSuggest ? (
                  <>
                    <option value="missing_entry">Suggest Missing Cultural Entry</option>
                    <option value="missing_variant">Suggest Regional Variant or Alias</option>
                    <option value="missing_proverb">Suggest Proverb or Oral Tradition</option>
                    <option value="missing_media">Suggest Regalia or Audio Recording</option>
                  </>
                ) : (
                  <>
                    <option value="diacritic_correction">Orthography / Tone Mark Correction</option>
                    <option value="historical_distortion">Historical / Origin Context</option>
                    <option value="missing_proverb">Missing Proverb or Oral Tradition</option>
                    <option value="visual_mismatch">Regalia / Provenance Note</option>
                    <option value="other">Other Archival Note</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {isSuggest ? 'Cultural Context & Details' : 'Correction & Cultural Notes'}
                </label>
                <span style={{ fontSize: '0.72rem', color: correction.length >= 480 ? '#fbbf24' : 'var(--text-muted)' }}>
                  {correction.length}/500
                </span>
              </div>
              <textarea
                rows={3}
                required
                maxLength={500}
                value={correction}
                onChange={(e) => setCorrection(e.target.value)}
                placeholder={isSuggest ? 'Share what this term means, its region, or any oral tradition tied to it...' : 'Explain the correct orthography, regional origin, or missing context...'}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', background: 'rgba(0, 0, 0, 0.3)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)', fontSize: '0.9rem', resize: 'vertical' }}
              />
            </div>

            <p style={{ fontSize: '0.72rem', color: '#fbbf24', lineHeight: 1.4, margin: 0 }}>
              {(!apiBaseUrl || apiBaseUrl.includes('localhost'))
                ? 'Offline preview mode: Saved locally on your device. Live submission to our curatorial stewards activates once connected to the Àgbà archival gateway.'
                : 'Connected to the Àgbà curatorial review queue.'}
            </p>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: 1.45, margin: 0 }}>
              By submitting, you confirm this contribution is non-confidential, excludes restricted sacred or initiatory knowledge, does not infringe third-party rights, and grants Àgbà Engine a non-exclusive, royalty-free license to review, adapt, and publish permitted cultural metadata with appropriate attribution. Please do not include sensitive personal data.
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
              <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
              <button type="submit" disabled={submitting} className="btn-gold">
                <Send size={15} />
                {submitting ? 'Submitting...' : isSuggest ? 'Submit Suggestion' : 'Submit Correction'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

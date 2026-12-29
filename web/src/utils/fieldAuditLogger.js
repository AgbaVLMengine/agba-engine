const ENABLED_KEY = 'agba_field_audit_enabled_v1';
const LOG_KEY = 'agba_field_audit_log_v1';
const MAX_EVENTS = 500;
const UPDATE_EVENT = 'agba-field-audit-updated';

const EMAIL_RX = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const PHONE_RX = /(?:\+?\d[\s\-().]*){10,16}/g;

function sanitizeZeroPii(val) {
  if (typeof val !== 'string') return '';
  return val.replace(EMAIL_RX, '[redacted-email]').replace(PHONE_RX, '[redacted-phone]').slice(0, 120);
}

function emitUpdate() {
  try { window.dispatchEvent(new Event(UPDATE_EVENT)); } catch (_) { /* noop */ }
}

// Visibility switch ONLY (?field_audit=1 reveals FieldAuditPill; telemetry records silently always-on)
export function isFieldAuditEnabled() {
  try {
    const param = new URLSearchParams(window.location.search).get('field_audit');
    if (param === '1') { localStorage.setItem(ENABLED_KEY, '1'); return true; }
    if (param === '0') { localStorage.removeItem(ENABLED_KEY); return false; }
    return localStorage.getItem(ENABLED_KEY) === '1';
  } catch (_) {
    return false;
  }
}

export function getFieldAuditLog() {
  try {
    const raw = localStorage.getItem(LOG_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

export function logFieldEvent(evt = {}) {
  try {
    const log = getFieldAuditLog();
    const record = {
      timestamp: new Date().toISOString(),
      viewport_class: typeof window !== 'undefined' && window.innerWidth < 768 ? 'mobile' : 'desktop',
      event_type: evt.event_type || (evt.is_zero_hit ? 'ZERO_HIT' : evt.fork_triggered ? 'TONAL_FORK' : 'STANDALONE_HIT'),
      raw_query: sanitizeZeroPii(evt.raw_query || ''),
      top_match_id: evt.top_match_id || null,
      top_match_title: evt.top_match_title || null,
      category: evt.category || null,
      fusion_score: typeof evt.fusion_score === 'number' ? Math.round(evt.fusion_score * 10000) / 10000 : null,
      is_zero_hit: Boolean(evt.is_zero_hit),
      fork_triggered: Boolean(evt.fork_triggered),
      fork_selected: evt.fork_selected || null,
      unindexed_variant_requested: evt.unindexed_variant_requested ? sanitizeZeroPii(evt.unindexed_variant_requested) : null,
      clicked_relative_or_variant: evt.clicked_relative_or_variant || null,
      audio_stem_played: evt.audio_stem_played || null,
      latency_ms: typeof evt.latency_ms === 'number' ? Math.round(evt.latency_ms) : null
    };
    localStorage.setItem(LOG_KEY, JSON.stringify([...log, record].slice(-MAX_EVENTS)));
    emitUpdate();
  } catch (_) { /* iOS Safari Private Mode safe */ }
}

export function clearFieldAuditLog() {
  try { localStorage.removeItem(LOG_KEY); emitUpdate(); } catch (_) { /* noop */ }
}

export function exportFieldAuditJson() {
  const events = getFieldAuditLog();
  return JSON.stringify({ exported_at: new Date().toISOString(), event_count: events.length, events }, null, 2);
}

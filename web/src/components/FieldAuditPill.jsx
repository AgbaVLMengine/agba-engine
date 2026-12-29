import React, { useState, useEffect, useRef } from 'react';
import { ClipboardCheck, Copy, Download, Trash2 } from 'lucide-react';
import { isFieldAuditEnabled, getFieldAuditLog, clearFieldAuditLog, exportFieldAuditJson } from '../utils/fieldAuditLogger';

export default function FieldAuditPill() {
  const enabled = isFieldAuditEnabled();
  const [count, setCount] = useState(() => (enabled ? getFieldAuditLog().length : 0));
  const [copied, setCopied] = useState(false);
  const lockRef = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    const sync = () => setCount(getFieldAuditLog().length);
    window.addEventListener('agba-field-audit-updated', sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener('agba-field-audit-updated', sync); window.removeEventListener('storage', sync); };
  }, [enabled]);

  if (!enabled) return null;

  const runLocked = (fn) => {
    if (lockRef.current) return;
    lockRef.current = true;
    Promise.resolve().then(fn).finally(() => { lockRef.current = false; });
  };

  const handleCopy = () => runLocked(async () => {
    try { await navigator.clipboard.writeText(exportFieldAuditJson()); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch (_) { /* noop */ }
  });

  const handleExport = () => runLocked(() => {
    try {
      const blob = new Blob([exportFieldAuditJson()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `agba_field_audit_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (_) { /* noop */ }
  });

  const handleClear = () => runLocked(() => { clearFieldAuditLog(); setCount(0); });
  const btnStyle = { background: 'rgba(212,175,55,0.12)', border: '1px solid rgba(212,175,55,0.35)', color: '#fbbf24', borderRadius: '999px', padding: '4px 10px', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' };

  return (
    <div className="safe-area-bottom" style={{ marginTop: '12px', display: 'inline-flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '6px 12px', borderRadius: '999px', background: 'rgba(15,23,42,0.85)', border: '1px solid rgba(212,175,55,0.35)', fontSize: '0.74rem', color: '#cbd5e1' }}>
      <span style={{ color: '#34d399', fontWeight: 700 }}>● Field Audit ({count})</span>
      <button type="button" onClick={handleCopy} style={btnStyle}>{copied ? <><ClipboardCheck size={12} /> Copied!</> : <><Copy size={12} /> Copy JSON</>}</button>
      <button type="button" onClick={handleExport} style={btnStyle}><Download size={12} /> Export JSON</button>
      <button type="button" onClick={handleClear} style={{ ...btnStyle, color: '#fca5a5', borderColor: 'rgba(239,68,68,0.35)', background: 'rgba(239,68,68,0.1)' }}><Trash2 size={12} /> Clear</button>
    </div>
  );
}

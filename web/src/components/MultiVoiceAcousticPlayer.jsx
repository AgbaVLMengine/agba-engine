import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Volume2, Pause, Sparkles, Music, Mic, Crown, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import playableAudioIndex from '../data/playableAudioIndex.json';
import { logFieldEvent } from '../utils/fieldAuditLogger';

const SAFE_AUDIO_URL_RX = /^\/audio\/[a-zA-Z0-9._-]+\.(mp3|opus|ogg)$/;
const INITIAL_VISIBLE_STEMS = 5;

function slugifyStemId(rawId) {
  return (rawId || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function formatDuration(sec) {
  const num = Number(sec);
  if (!Number.isFinite(num) || num <= 0) return 'Audio';
  if (num >= 60) {
    const mins = Math.floor(num / 60);
    return `${mins}m ${String(Math.round(num % 60)).padStart(2, '0')}s`;
  }
  return `${num < 10 ? Math.round(num * 100) / 100 : Math.round(num)}s`;
}

function classifyStem(stem) {
  const idLower = (stem.id || '').toLowerCase();
  const catLower = (stem.category || '').toLowerCase();
  if (catLower.includes('vocal') || idLower.includes('vocal')) return { priority: 0, icon: Crown, role: 'Royal Vocal Anchor • Oríkì Recitation' };
  if (catLower.includes('master') || idLower.includes('master_suite')) return { priority: 1, icon: Music, role: 'Master Percussion Suite • Guild Archive' };
  if (idLower.includes('spoken')) return { priority: 2, icon: Mic, role: 'Tone Witness • Spoken Pronunciation' };
  if (idLower.includes('dundun') || idLower.includes('gangan') || catLower.includes('gangan')) return { priority: 3, icon: Volume2, role: 'Dùndún Gángan • Talking Drum Response' };
  return { priority: 4, icon: Sparkles, role: (stem.category || 'Custodial Acoustic Archive').replace(/_/g, ' ') };
}

export default function MultiVoiceAcousticPlayer({ entity, tonalContour = [] }) {
  const [activeVoice, setActiveVoice] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [playbackError, setPlaybackError] = useState(null);
  const audioRef = useRef(null);
  const playLockRef = useRef(false);

  const playableStems = useMemo(() => {
    const rawLinks = entity?.audio_links || entity?.audio_refs || entity?.details?.audio_links || entity?.details?.audio_refs || [];
    if (!Array.isArray(rawLinks) || rawLinks.length === 0) return [];
    const seen = new Set();
    const verified = [];
    for (const stem of rawLinks) {
      if (!stem?.id) continue;
      const slug = slugifyStemId(stem.id);
      const url = playableAudioIndex[slug];
      if (!url || !SAFE_AUDIO_URL_RX.test(url) || seen.has(slug)) continue;
      seen.add(slug);
      verified.push({ slug, url, label: stem.id.replace(/_/g, ' '), dur: formatDuration(stem.duration_s), ...classifyStem(stem) });
    }
    return verified.sort((a, b) => a.priority - b.priority);
  }, [entity]);

  // Eradicate ghost audio & reset UI state cleanly on unmount or entity switch
  useEffect(() => {
    setIsPlaying(false);
    setActiveVoice(null);
    setPlaybackError(null);
    setShowAll(false);
    playLockRef.current = false;
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
      playLockRef.current = false;
    };
  }, [entity]);

  const togglePlayback = (stem) => {
    if (playLockRef.current) return;
    setPlaybackError(null);

    if (activeVoice === stem.slug && isPlaying) {
      if (audioRef.current) audioRef.current.pause();
      setIsPlaying(false);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
    }
    if (!SAFE_AUDIO_URL_RX.test(stem.url)) {
      setPlaybackError('Audio path failed security allowlist validation.');
      return;
    }

    playLockRef.current = true;
    const audio = new Audio(stem.url);
    audioRef.current = audio;

    audio.onended = () => { setIsPlaying(false); setActiveVoice(null); };
    audio.onerror = () => {
      setIsPlaying(false);
      setActiveVoice(null);
      setPlaybackError(`Unable to play "${stem.label}". Please check your connection or try another stem.`);
    };

    // Synchronous invocation inside click/tap handler for iOS Safari compliance
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => { setActiveVoice(stem.slug); setIsPlaying(true); logFieldEvent({ top_match_id: entity?.id, top_match_title: entity?.title, category: entity?.category, audio_stem_played: stem.slug }); })
        .catch(() => {
          setIsPlaying(false);
          setActiveVoice(null);
          setPlaybackError(`Playback blocked or failed for "${stem.label}". Tap again to retry.`);
        })
        .finally(() => { playLockRef.current = false; });
    } else {
      setActiveVoice(stem.slug);
      setIsPlaying(true);
      playLockRef.current = false;
    }
  };

  const visibleStems = showAll ? playableStems : playableStems.slice(0, INITIAL_VISIBLE_STEMS);

  return (
    <div className="multi-voice-acoustic-player" style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <span className="badge-gold" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <Volume2 size={13} /> LIVING ACOUSTIC HEARTH
        </span>
        <span style={{ fontSize: '0.72rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
          ● 100% Free Public Sanctuary
        </span>
      </div>

      <h4 className="font-royal text-gold" style={{ fontSize: '1.2rem', marginBottom: '6px' }}>
        {entity?.title || 'Tonal Phonetics & Drum Mimicry'}
      </h4>
      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '14px', lineHeight: 1.4 }}>
        Multi-generational acoustic constellation honoring the spoken tone and sacred talking drum counterpart.
      </p>

      {/* 25-Letter Tonal Pitch Contour Ribbon */}
      {tonalContour.length > 0 && (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px' }}>
          {tonalContour.map((t, idx) => (
            <div key={idx} style={{ background: 'rgba(0, 0, 0, 0.45)', border: '1px solid var(--border-subtle)', borderRadius: '6px', padding: '4px 8px', textAlign: 'center', minWidth: '32px' }}>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc' }}>{t.char}</div>
              <div style={{ fontSize: '0.65rem', color: '#fbbf24' }}>{t.arrow} {t.pitch}</div>
            </div>
          ))}
        </div>
      )}

      {playbackError && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 10px', marginBottom: '10px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.35)', color: '#fca5a5', fontSize: '0.76rem' }}>
          <AlertCircle size={14} /> <span>{playbackError}</span>
        </div>
      )}

      {/* Verified Playable Stems or Honest Empty State */}
      {playableStems.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
          {visibleStems.map((stem) => {
            const Icon = stem.icon;
            const active = activeVoice === stem.slug && isPlaying;
            return (
              <button
                key={stem.slug}
                type="button"
                onClick={() => togglePlayback(stem)}
                aria-label={`Play ${stem.label}`}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: '44px',
                  padding: '8px 12px', borderRadius: '10px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s ease',
                  border: active ? '1.5px solid #d97706' : '1px solid var(--border-subtle)',
                  background: active ? 'rgba(217, 119, 6, 0.18)' : 'rgba(0, 0, 0, 0.35)',
                  color: active ? '#fbbf24' : '#e2e8f0'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0, background: active ? '#d97706' : 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: active ? '#000' : '#fbbf24' }}>
                    {active ? <Pause size={14} /> : <Icon size={14} />}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>{stem.label}</div>
                    <div style={{ fontSize: '0.70rem', color: 'var(--text-muted)' }}>{stem.role}</div>
                  </div>
                </div>
                <span style={{ fontSize: '0.72rem', color: '#fbbf24', background: 'rgba(251,191,36,0.1)', padding: '2px 6px', borderRadius: '6px', whiteSpace: 'nowrap' }}>
                  {active ? 'Playing...' : stem.dur}
                </span>
              </button>
            );
          })}
          {playableStems.length > INITIAL_VISIBLE_STEMS && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '5px', padding: '7px 12px', borderRadius: '8px', background: 'rgba(212, 175, 55, 0.1)', border: '1px solid rgba(212, 175, 55, 0.3)', color: '#fbbf24', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}
            >
              {showAll ? (<>Show fewer <ChevronUp size={14} /></>) : (<>Show all {playableStems.length} Royal Stems <ChevronDown size={14} /></>)}
            </button>
          )}
        </div>
      ) : (
        <div style={{ marginTop: '10px', padding: '12px 14px', borderRadius: '10px', background: 'rgba(0, 0, 0, 0.3)', border: '1px dashed rgba(212, 175, 55, 0.3)', color: 'var(--text-secondary)', fontSize: '0.8rem', lineHeight: 1.45 }}>
          <strong style={{ color: '#fbbf24' }}>Custodial Audio Recording Pending in Field Queue</strong>
          <div style={{ marginTop: '3px', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
            Only verified living elder and talking-drum stems are mounted here. Tonal contour notation above remains active.
          </div>
        </div>
      )}
    </div>
  );
}

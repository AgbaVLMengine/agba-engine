import React, { useState } from 'react';
import { Send, Sparkles, BookOpen, User, Crown, Compass } from 'lucide-react';
import masterCorpus from '../data/yoruba_master_corpus.json';

function stripAccents(s) {
  return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

const CORPUS_COUNT = masterCorpus.length.toLocaleString();

export default function ChatTab({ apiBaseUrl }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Welcome. I am Ọgbọ́n, the Cultural Historian & Archive Guide for Àgbà Engine. Ask about documented heritage traditions, regalia, oral literature, or historical lineages—beginning with our inaugural Yorùbá archive.',
      sources: []
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const synthesizeLocalScholarResponse = (userQuestion) => {
    const rawLower = (userQuestion || '').toLowerCase();
    const cleanedMsg = rawLower.replace(/^(that is fascinating|that is interesting|fascinating|interesting|thank you|thanks|great|good to know|i see|well done)[.,!]?\s*/i, '').trim();

    const personaPatterns = [
      /\b(what does your name|who are you|meaning of your name|why are you called|what is ogbon|tell me about yourself|ogbon mean|ki ni oruko re|ta ni e|what are you)\b/i,
      /\b(what is the meaning of ogbon|what does ogbon mean|who is ogbon|why ogbon)\b/i
    ];
    if (personaPatterns.some((p) => p.test(cleanedMsg))) {
      return {
        response: `I am **Ọgbọ́n**, the Cultural Historian & Archive Guide for **Àgbà Engine**.\n\nIn classical Yorùbá epistemology, **Ọgbọ́n** signifies wisdom and discernment within a foundational triad:\n\n1. **Ọgbọ́n** (Wisdom) — Discernment and moral equilibrium.\n2. **Ìmọ̀** (Knowledge) — Grounded understanding of lineage, natural laws, and historical record.\n3. **Òye** (Understanding) — Insight that translates knowledge into balanced character (*Ìwà Rere*).\n\nMy role is to guide visitors through curated archival entries, museum provenance, and documented oral traditions across world heritage—starting with our inaugural Yorùbá archive. What tradition or concept would you like to explore?`,
        sources: [
          { title: 'Orúnmìlà', id: 'ORUNMILA-001', category: 'Spiritual & Cosmological Matrix' },
          { title: 'Ọgbọ́n, Ìmọ̀ àti Òye', id: 'OGBON-TRIAD-001', category: 'Indigenous Epistemology' }
        ]
      };
    }

    if (cleanedMsg.includes('first ooni') || cleanedMsg.includes('first oni') || (cleanedMsg.includes('ooni') && cleanedMsg.includes('ife'))) {
      return {
        response: `According to classical Yorùbá history and oral traditions, **Odùduwà** is recognized as the progenitor of Yorùbá civilization and the first paramount **Ọọ̀ni of Ilé-Ifẹ̀**.\n\nReigning from Ilé-Ifẹ̀, Odùduwà unified pre-existing settlements into a centralized state from which crowned dynasties trace the right to wear the beaded crown with veil (*Adé Ìlèkè*). The royal palace (**Àfin Ọọ̀ni**) remains a living center of historical stewardship.`,
        sources: [
          { title: 'Ọọ̀ni Odùduwà', id: 'ODUDUWA-001', category: 'Monarchy, Royal Regalia & Governance' },
          { title: 'Àfin Ọọ̀ni', id: 'AFIN-OONI-001', category: 'Monarchy, Royal Regalia & Governance' }
        ]
      };
    }

    if (cleanedMsg.includes('how many orisha') || cleanedMsg.includes('how many orisa') || cleanedMsg.includes('number of orisha') || cleanedMsg.includes('number of orisa')) {
      return {
        response: `In classical Yorùbá cosmology, the pantheon is traditionally expressed as **400 + 1 (401) Òrìṣà** (or *Irúnmọlẹ̀*): 200 forces of the right (*Irúnmọlẹ̀ Ojúkọ̀tún*, associated with temperance and creation) and 200 forces of the left (*Irúnmọlẹ̀ Ojúkòsì*, associated with transformation and vigor), completed by the '+1' representing **Èṣù-Ẹlẹ́gbára**, guardian of the crossroads. Regional traditions also speak poetically of 601 or 1,001.`,
        sources: [
          { title: 'Òrìṣà Pantheon', id: 'ORISA-401', category: 'Spiritual & Cosmological Matrix' },
          { title: 'Èṣù Ọ̀dàrà', id: 'ESU-001', category: 'Spiritual & Cosmological Matrix' }
        ]
      };
    }

    if (cleanedMsg.includes('orunmila') || cleanedMsg.includes('òrúnmìlà')) {
      return {
        response: `In Yorùbá cosmology, **Ọ̀rúnmìlà** (*Barà Àgbọnmìrègún*) is revered as the custodian of wisdom, discernment, and the 256-chapter Odù Ifá oral literary corpus (*Ẹlẹ́rìí Ìpín*—witness to destiny). Traditional consultation employs instruments such as the **Ọpọ́n Ifá** and **Ikin Ifá** to seek ethical balance (*Àlàáfíà*).`,
        sources: [
          { title: 'Orúnmìlà', id: 'ORUNMILA-001', category: 'Spiritual & Cosmological Matrix' },
          { title: 'Ọpọ́n Ifá', id: 'OPON-IFA-001', category: 'Spiritual & Cosmological Matrix' }
        ]
      };
    }

    if (cleanedMsg.includes('patience') || cleanedMsg.includes('suuru') || cleanedMsg.includes('sùúrù') || cleanedMsg.includes('humility')) {
      return {
        response: `Within the Odù Ifá literary tradition, **Ìrẹtẹ̀ Méjì** (alongside *Ọ̀wọ́nrín Méjì* and *Òtúrá Méjì*) highlights **Sùúrù** (patience and enduring equanimity). As the classical proverb states: *"Sùúrù ni baba ìwà; gbogbo nǹkan l'ó nígbà"* (Patience is the father of character; all things unfold in their season).`,
        sources: [
          { title: 'Ìrẹtẹ̀', id: 'IRETE-001', category: 'Spiritual & Cosmological Matrix' },
          { title: 'Ọ̀wọ́nrín Méjì', id: 'OWONRIN-001', category: 'Spiritual & Cosmological Matrix' }
        ]
      };
    }

    const qClean = stripAccents(cleanedMsg).replace(/[?!.,;:'"]/g, '').trim();
    const coreSubject = qClean.replace(/^(who is|what is|tell me about|explain|who was|what was|meaning of|history of|where is|why is)\s+/i, '').trim();
    const stopWords = new Set(['who', 'what', 'where', 'why', 'how', 'tell', 'about', 'and', 'the', 'for', 'with', 'is', 'are', 'was', 'were']);
    const qTokens = qClean.split(/\s+/).filter((w) => w.length > 2 && !stopWords.has(w));
    let bestHit = null;
    let bestScore = 0;

    for (const entity of masterCorpus) {
      let score = 0;
      const t = stripAccents(entity.title);
      const a = (entity.aliases || []).map(stripAccents);
      const d = stripAccents(entity.description || '');
      if (coreSubject && t === coreSubject) score += 500;
      else if (coreSubject && a.includes(coreSubject)) score += 400;
      else if (coreSubject && t.includes(coreSubject)) score += 200;
      for (const tok of qTokens) {
        if (t === tok) score += 100;
        else if (t.includes(tok)) score += 40;
        if (a.some((alias) => alias === tok)) score += 80;
        else if (a.some((alias) => alias.includes(tok))) score += 30;
        if (d.includes(tok)) score += 5;
      }
      if (score > bestScore) { bestScore = score; bestHit = entity; }
    }

    if (bestHit && bestScore >= 30) {
      const paragraphs = [
        `**${bestHit.title}** is documented within our ${bestHit.category ? bestHit.category.toLowerCase() : 'cultural'} archive. ${bestHit.description || ''}`,
        `Philosophical & historical context: ${bestHit.etymology_and_philosophy || 'Rooted in documented ancestral philosophy and communal character.'} ${bestHit.historical_timeline || ''}`.trim()
      ];
      const prov = Array.isArray(bestHit.proverbs_and_oral_traditions) ? bestHit.proverbs_and_oral_traditions[0] : bestHit.proverbs_and_oral_traditions;
      if (prov) paragraphs.push(`Documented oral aphorism: *"${prov}"*`);
      paragraphs.push('Ask if you would like to explore related traditions, historical origins, or provenance records.');
      return {
        response: paragraphs.join('\n\n'),
        sources: [{ title: bestHit.title, id: bestHit.id, category: bestHit.category }]
      };
    }

    return {
      response: `I searched across our ${CORPUS_COUNT} curated heritage entries and documented oral traditions. For direct archive grounding, try asking about specific lineages, regalia, instruments, or traditions (e.g., Òkèlè, Agbádá, Adé Ààrẹ, Ọpọ́n Ifá, Bàtá, or Ṣàngó).`,
      sources: []
    };
  };

  const handleSend = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);
    try {
      const res = await fetch(`${apiBaseUrl}/v6/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(import.meta.env.VITE_AGBA_API_KEY ? { 'X-AGBA-API-KEY': import.meta.env.VITE_AGBA_API_KEY } : {})
        },
        body: JSON.stringify({
          message: userMsg,
          session_history: messages.map((m) => ({ role: m.role, content: m.content }))
        })
      });
      if (!res.ok) throw new Error(`API returned HTTP ${res.status}`);
      const data = await res.json();
      setMessages((prev) => [...prev, { role: 'assistant', content: data.response || 'No response returned.', sources: data.grounding_sources || [] }]);
    } catch (_) {
      const fallback = synthesizeLocalScholarResponse(userMsg);
      setMessages((prev) => [...prev, { role: 'assistant', content: fallback.response, sources: fallback.sources }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '980px', margin: '0 auto', padding: '0 16px' }}>
      <div className="glass-panel" style={{ padding: '24px', borderRadius: '18px', minHeight: '600px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '16px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h2 className="font-royal text-gold" style={{ fontSize: '1.5rem', marginBottom: '4px' }}>
              Ọgbọ́n • Cultural Historian & Archive Guide
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Guided cultural dialogue grounded in {CORPUS_COUNT} curated heritage entries and documented scholarly sources.
            </p>
          </div>
          <span className="badge-gold">
            <Compass size={14} /> Archive-Grounded Guide
          </span>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '18px', marginBottom: '20px', paddingRight: '6px' }}>
          {messages.map((m, idx) => (
            <div key={idx} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '88%' }}>
              {m.role === 'assistant' && (
                <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'linear-gradient(135deg, #d97706, #92400e)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 0 12px rgba(217, 119, 6, 0.4)' }}>
                  <Crown size={18} color="#fef08a" />
                </div>
              )}
              <div style={{ background: m.role === 'user' ? 'rgba(217, 119, 6, 0.18)' : 'rgba(15, 23, 42, 0.88)', border: m.role === 'user' ? '1px solid rgba(217, 119, 6, 0.4)' : '1px solid var(--border-subtle)', borderRadius: '14px', padding: '15px 18px', boxShadow: '0 4px 14px rgba(0, 0, 0, 0.3)' }}>
                <div style={{ whiteSpace: 'pre-line', fontSize: '0.95rem', lineHeight: 1.6, color: '#f8fafc' }}>{m.content}</div>
                {m.sources && m.sources.length > 0 && (
                  <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Archive Sources:</span>
                    {m.sources.map((s, sIdx) => (
                      <span key={sIdx} className="badge-gold" style={{ fontSize: '0.72rem', padding: '2px 8px' }}>
                        <BookOpen size={11} /> {s.title || s.id}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              {m.role === 'user' && (
                <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '1px solid var(--border-subtle)' }}>
                  <User size={18} color="#d4af37" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'linear-gradient(135deg, #d97706, #92400e)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Crown size={18} color="#fef08a" />
              </div>
              <div style={{ color: 'var(--gold-light)', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={15} className="animate-spin" />
                Ọgbọ́n is consulting the {CORPUS_COUNT}-entry heritage archive...
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSend} style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Ọgbọ́n about cultural history, regalia, oral traditions, or philosophy..."
            style={{ flex: 1, minWidth: 0, background: 'rgba(15, 23, 42, 0.85)', border: '1.5px solid var(--gold-border)', borderRadius: '12px', padding: '12px 16px', color: '#f8fafc', fontSize: '16px', outline: 'none' }}
          />
          <button type="submit" disabled={loading || !input.trim()} className="btn-gold" style={{ padding: '12px 20px', borderRadius: '12px', opacity: !input.trim() ? 0.6 : 1, flexShrink: 0 }}>
            <Send size={17} /> Send
          </button>
        </form>
        <p style={{ marginTop: '10px', fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.45 }}>
          Educational &amp; cultural reference only — responses are grounded in curated archival entries and do not substitute for initiated elders or living community custodians.
        </p>
      </div>
    </div>
  );
}

'use client';

import { AppShell } from '../components/AppShell';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Baby, Copy, Send, Sparkles } from 'lucide-react';

type Message = { role: 'user' | 'model'; text: string };

const QUICK = [
  'Mon bébé a de la fièvre, que faire ? (âge : … mois)',
  'Diarrhée depuis 2 jours : signes de déshydratation ?',
  'Allaitement : combien de tétées par jour ?',
  'Mon bébé tousse : quand consulter ?',
  'Vaccins : que faut-il vérifier ce mois-ci ?',
];

function renderMessage(text: string) {
  const blocks = text.split(/\n{2,}/g).map((b) => b.trim()).filter(Boolean);
  return blocks.map((block, idx) => {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    const isList = lines.length > 1 && lines.every((l) => /^[-•]\s+/.test(l));
    const looksLikeTitle = lines.length === 1 && /^[A-ZÉÈÀÙÂÊÎÔÛÇ][^:]{2,60}:?$/.test(lines[0]);

    if (looksLikeTitle) {
      return (
        <p key={idx} className="font-extrabold text-gray-900">
          {lines[0].replace(/:$/, '')}
        </p>
      );
    }

    if (isList) {
      return (
        <ul key={idx} className="list-disc pl-5 space-y-1">
          {lines.map((l, j) => (
            <li key={j}>{l.replace(/^[-•]\s+/, '')}</li>
          ))}
        </ul>
      );
    }

    return (
      <p key={idx} className="whitespace-pre-wrap">
        {block}
      </p>
    );
  });
}

function bumpMetric(key: string, by = 1) {
  try {
    const v = Number(localStorage.getItem(key) || '0') + by;
    localStorage.setItem(key, String(v));
  } catch { }
}

function pushQuestion(bucket: 'grossesse' | 'bebe', text: string) {
  try {
    const key = bucket === 'grossesse' ? 'keneya_questions_grossesse' : 'keneya_questions_bebe';
    const prev = JSON.parse(localStorage.getItem(key) || '[]') as { text: string; at: string }[];
    prev.unshift({ text, at: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(prev.slice(0, 50)));
  } catch { }
}

export default function BebePage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text:
        "Bonjour, je suis PediIA.\n\nDécrivez la situation (âge en mois, température, durée, alimentation) et je vous guide.\n\n⚠️ Si bébé < 3 mois avec fièvre : urgence/centre de santé.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, loading]);

  const send = async (text?: string) => {
    const msgToSend = (text ?? input).trim();
    if (!msgToSend || loading) return;
    setInput('');

    const updated: Message[] = [...messages, { role: 'user', text: msgToSend }];
    setMessages(updated);
    setLoading(true);
    bumpMetric('keneya_kpi_bebe_questions', 1);
    pushQuestion('bebe', msgToSend);

    try {
      const res = await fetch('/api/chat-bebe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updated }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.error || `Erreur ${res.status}`);
      }
      const data = await res.json();
      setMessages((prev) => [...prev, { role: 'model', text: data.reply }]);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Erreur inconnue';
      setMessages((prev) => [...prev, { role: 'model', text: `❌ ${msg}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell
      title="Nourrisson"
      subtitle="Posez vos questions (fièvre, diarrhée, alimentation, sommeil). Réponses structurées + quand consulter."
      actions={
        <Link
          href="/carnet"
          className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <Sparkles size={16} />
          Analyser un carnet
        </Link>
      }
    >
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <section className="rounded-3xl border border-gray-100 bg-white p-8 shadow-sm">
          <div className="mb-4 rounded-3xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-950">
            <div className="flex items-center gap-2 font-extrabold">
              <Baby size={18} />
              Informations utiles à donner
            </div>
            <p className="mt-1 leading-7">
              Âge (mois), température (°C), durée des symptômes, tétées/biberons, urines, diarrhée/vomissements, respiration.
            </p>
          </div>

          <div className="h-[520px] overflow-y-auto rounded-3xl border border-gray-100 bg-gray-50 p-4">
            <div className="space-y-3">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={[
                      'max-w-[86%] rounded-3xl px-4 py-3 text-sm leading-6',
                      m.role === 'user'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white border border-gray-200 text-gray-800',
                    ].join(' ')}
                  >
                    <div className="space-y-2">{renderMessage(m.text)}</div>
                    {m.role === 'model' && (
                      <div className="mt-2 flex justify-end">
                        <button
                          type="button"
                          onClick={async () => { try { await navigator.clipboard.writeText(m.text); } catch { } }}
                          className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2.5 py-1 text-[11px] text-gray-600 hover:bg-gray-50"
                        >
                          <Copy size={14} />
                          Copier
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && <div className="text-xs italic text-gray-400">PediIA écrit…</div>}
              <div ref={endRef} />
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Décrivez la situation…"
              className="flex-1 rounded-full border border-gray-200 bg-white px-4 py-3 text-base outline-none focus:ring-2 focus:ring-emerald-200"
              onKeyDown={(e) => e.key === 'Enter' && send()}
              disabled={loading}
            />
            <button
              onClick={() => send()}
              disabled={loading || !input.trim()}
              className="inline-flex items-center justify-center rounded-full bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white hover:bg-emerald-700 disabled:opacity-50"
              title="Envoyer"
            >
              <Send size={18} />
            </button>
          </div>
        </section>

        <aside className="rounded-3xl border border-gray-100 bg-white p-8 shadow-sm">
          <Image
            src="/enfant.png"
            alt="Illustration nourrisson"
            width={520}
            height={360}
            className="h-40 w-full rounded-2xl object-cover"
          />
          <h3 className="mt-4 text-base font-extrabold text-gray-900">Questions fréquentes</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {QUICK.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                disabled={loading}
              >
                {q}
              </button>
            ))}
          </div>
          <div className="mt-6 rounded-3xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <div className="font-extrabold">Quand consulter ?</div>
            <ul className="mt-2 list-disc space-y-1 pl-5 leading-7">
              <li>Bébé &lt; 3 mois avec fièvre</li>
              <li>Difficulté respiratoire, convulsions</li>
              <li>Refus de boire / somnolence inhabituelle</li>
              <li>Signes de déshydratation</li>
            </ul>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}


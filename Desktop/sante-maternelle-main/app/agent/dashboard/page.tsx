'use client';

import { AppShell } from '../../components/AppShell';
import Link from 'next/link';
import { useState } from 'react';
import { BarChart3, Baby, HeartPulse, ScanText, Trash2, ArrowRight } from 'lucide-react';

type StoredQuestion = { text: string; at: string };

function readNum(key: string) {
  try { return Number(localStorage.getItem(key) || '0'); } catch { return 0; }
}
function readList(key: string): StoredQuestion[] {
  try { return JSON.parse(localStorage.getItem(key) || '[]') as StoredQuestion[]; } catch { return []; }
}
function hasAgentSession() {
  try { return Boolean(localStorage.getItem('keneya_agent_session')); } catch { return false; }
}

export default function AgentDashboardPage() {
  const [ready] = useState(true);
  const [logged] = useState(() => hasAgentSession());
  const [refresh, setRefresh] = useState(0);

  void refresh;
  const kpis = {
    carnetAnalyses: readNum('keneya_kpi_carnet_analyses'),
    grossesseQuestions: readNum('keneya_kpi_grossesse_questions'),
    bebeQuestions: readNum('keneya_kpi_bebe_questions'),
  };

  const grossesse = readList('keneya_questions_grossesse');
  const bebe = readList('keneya_questions_bebe');

  if (!ready) {
    return (
      <AppShell title="Dashboard agent" subtitle="Chargement…">
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm text-sm text-gray-600">
          Chargement…
        </div>
      </AppShell>
    );
  }

  if (!logged) {
    return (
      <AppShell
        title="Dashboard agent"
        subtitle="Connexion requise (prototype)."
        actions={
          <Link
            href="/agent"
            className="inline-flex items-center gap-2 rounded-2xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-black"
          >
            Se connecter
            <ArrowRight size={16} />
          </Link>
        }
      >
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          <div className="font-extrabold">Accès restreint</div>
          <p className="mt-2 leading-7">
            Cet espace est réservé aux agents. Connectez‑vous pour consulter les KPI et les questions.
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Dashboard agent"
      subtitle="KPI (prototype) + questions récentes des patientes : grossesse et nourrisson."
      actions={
        <>
          <button
            type="button"
            onClick={() => setRefresh((x) => x + 1)}
            className="inline-flex items-center gap-2 rounded-2xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50"
          >
            Actualiser
          </button>
          <button
            type="button"
            onClick={() => {
              try {
                localStorage.removeItem('keneya_kpi_carnet_analyses');
                localStorage.removeItem('keneya_kpi_grossesse_questions');
                localStorage.removeItem('keneya_kpi_bebe_questions');
                localStorage.removeItem('keneya_questions_grossesse');
                localStorage.removeItem('keneya_questions_bebe');
              } catch { }
              setRefresh((x) => x + 1);
            }}
            className="inline-flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-800 hover:bg-red-100"
          >
            <Trash2 size={16} />
            Réinitialiser stats
          </button>
        </>
      }
    >
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="text-sm font-extrabold text-gray-900">Analyses carnet</div>
            <ScanText size={18} className="text-emerald-700" />
          </div>
          <div className="mt-3 text-4xl font-extrabold text-gray-900">{kpis.carnetAnalyses}</div>
          <div className="mt-1 text-sm text-gray-600">Nombre d’analyses effectuées sur cet appareil.</div>
          <Link
            href="/carnet"
            className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2 text-sm font-extrabold text-white hover:bg-emerald-700"
          >
            Ouvrir carnet
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="text-sm font-extrabold text-gray-900">Questions grossesse</div>
            <HeartPulse size={18} className="text-pink-600" />
          </div>
          <div className="mt-3 text-4xl font-extrabold text-gray-900">{kpis.grossesseQuestions}</div>
          <div className="mt-1 text-sm text-gray-600">Questions envoyées dans le chat grossesse.</div>
          <Link
            href="/grossesse"
            className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-pink-500 px-4 py-2 text-sm font-extrabold text-white hover:bg-pink-600"
          >
            Ouvrir grossesse
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="text-sm font-extrabold text-gray-900">Questions nourrisson</div>
            <Baby size={18} className="text-emerald-700" />
          </div>
          <div className="mt-3 text-4xl font-extrabold text-gray-900">{kpis.bebeQuestions}</div>
          <div className="mt-1 text-sm text-gray-600">Questions envoyées dans le chat nourrisson.</div>
          <Link
            href="/bebe"
            className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-gray-200 bg-white px-4 py-2 text-sm font-extrabold text-gray-800 hover:bg-gray-50"
          >
            Ouvrir nourrisson
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <BarChart3 size={18} className="text-gray-800" />
            <h2 className="text-lg font-extrabold text-gray-900">Questions récentes — Grossesse</h2>
          </div>
          <p className="mt-1 text-sm text-gray-600">Stockage local (prototype). Limité aux 50 dernières.</p>
          <div className="mt-4 space-y-3">
            {grossesse.length === 0 ? (
              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4 text-sm text-gray-600">
                Aucune question enregistrée pour l’instant.
              </div>
            ) : (
              grossesse.slice(0, 12).map((q, idx) => (
                <div key={idx} className="rounded-2xl border border-pink-100 bg-pink-50 p-4">
                  <div className="text-xs font-bold text-pink-700">{new Date(q.at).toLocaleString('fr-FR')}</div>
                  <div className="mt-1 text-sm font-semibold text-gray-900">{q.text}</div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <BarChart3 size={18} className="text-gray-800" />
            <h2 className="text-lg font-extrabold text-gray-900">Questions récentes — Nourrisson</h2>
          </div>
          <p className="mt-1 text-sm text-gray-600">Stockage local (prototype). Limité aux 50 dernières.</p>
          <div className="mt-4 space-y-3">
            {bebe.length === 0 ? (
              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4 text-sm text-gray-600">
                Aucune question enregistrée pour l’instant.
              </div>
            ) : (
              bebe.slice(0, 12).map((q, idx) => (
                <div key={idx} className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
                  <div className="text-xs font-bold text-emerald-700">{new Date(q.at).toLocaleString('fr-FR')}</div>
                  <div className="mt-1 text-sm font-semibold text-gray-900">{q.text}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </AppShell>
  );
}


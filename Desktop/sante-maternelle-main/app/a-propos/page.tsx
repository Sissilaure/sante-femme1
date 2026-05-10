import Link from 'next/link';
import { AppShell } from '../components/AppShell';
import { Globe, ShieldCheck, Sparkles } from 'lucide-react';

export default function AProposPage() {
  return (
    <AppShell
      title="À propos de Kénéya"
      subtitle="Kénéya (“santé / bien‑être”) : continuité des soins SMI, du carnet papier à l’action."
      actions={
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Nous contacter
          <Sparkles size={16} />
        </Link>
      }
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-extrabold text-gray-900">Pourquoi ce produit ?</h2>
          <p className="mt-2 text-sm leading-7 text-gray-700">
            La mortalité maternelle et infantile reste un défi. Une partie du problème est “logistique” :
            informations dispersées, carnet perdu, rendez‑vous oubliés, signes d’alerte non reconnus.
            Kénéya vise à créer un <strong>historique numérique</strong> et des <strong>rappels intelligents</strong>,
            avec une expérience “basse technologie” côté utilisateur.
          </p>

          <h3 className="mt-6 text-sm font-extrabold uppercase tracking-wider text-gray-500">Ce que fait Kénéya</h3>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            <li className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
              <div className="text-sm font-extrabold text-gray-900">Vision/OCR</div>
              <div className="mt-1 text-sm text-gray-600">Photo du carnet → extraction → statut vaccinal.</div>
            </li>
            <li className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
              <div className="text-sm font-extrabold text-gray-900">Chat spécialisé</div>
              <div className="mt-1 text-sm text-gray-600">Grossesse et nourrisson, réponses structurées.</div>
            </li>
            <li className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
              <div className="text-sm font-extrabold text-gray-900">Prévention</div>
              <div className="mt-1 text-sm text-gray-600">Conseils et alertes (SMS/WhatsApp prévu).</div>
            </li>
            <li className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
              <div className="text-sm font-extrabold text-gray-900">Espace agent</div>
              <div className="mt-1 text-sm text-gray-600">KPI + questions + triage communautaire.</div>
            </li>
          </ul>
        </section>

        <aside className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6 text-sm text-emerald-900">
          <div className="flex items-center gap-2 font-extrabold">
            <ShieldCheck size={18} />
            Principes
          </div>
          <ul className="mt-3 space-y-2 leading-7">
            <li><strong>Clarté :</strong> langage simple + actions concrètes.</li>
            <li><strong>Prudence :</strong> toujours rediriger vers un professionnel en cas d’urgence.</li>
            <li><strong>Terrain :</strong> fonctionne avec photo, faible friction.</li>
            <li><strong>Évolutif :</strong> modules (rappels, épidémiologie locale, SMS/WhatsApp).</li>
          </ul>

          <div className="mt-5 flex items-center gap-2 font-extrabold">
            <Globe size={18} />
            Vision produit
          </div>
          <p className="mt-2 leading-7">
            Un réseau d’agents de santé peut suivre les tendances (questions récurrentes, risques) et agir plus vite.
          </p>
        </aside>
      </div>
    </AppShell>
  );
}


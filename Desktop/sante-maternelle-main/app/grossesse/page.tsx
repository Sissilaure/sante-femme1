'use client';

import { useState, useEffect, useRef } from 'react';
import { AppShell } from '../components/AppShell';
import { motion, AnimatePresence } from 'framer-motion';
type SpeechRecognitionConstructor = new () => SpeechRecognition;
import {
  Send,
  Calendar,
  Stethoscope,
  Plus,
  Mic,
  Square,
  Trash2,
  Sparkles,
  MessageCircleQuestion,
  BookOpen,
  User,
  ShieldCheck,
  FileText,
  Volume2,
  X,
} from 'lucide-react';

type Message = { role: 'user' | 'model'; text?: string; image?: string };

const AGENTS = [
  {
    id: 'dr_amina',
    name: 'Dr. Amina',
    role: 'Gynécologue',
    color: 'bg-emerald-600',
    image: '/dr_amina_avatar.png',
    desc: 'Expertise médicale & suivi prénatal.',
  },
  {
    id: 'sister_fatima',
    name: 'Sœur Fatima',
    role: 'Sage-femme',
    color: 'bg-pink-500',
    image: '/sister_fatima_avatar.png',
    desc: 'Conseils pratiques & bien-être.',
  },
];

const TABS = [
  { key: 'chat', label: 'Chat Expert', icon: MessageCircleQuestion },
  { key: 'journal', label: 'Journal de bord', icon: BookOpen },
  { key: 'calcul', label: 'Ma Grossesse', icon: Calendar },
  { key: 'rdv', label: 'Planning ANC', icon: Stethoscope },
] as const;

type TabKey = (typeof TABS)[number]['key'];

export default function GrossessePage() {
  const [activeTab, setActiveTab] = useState<TabKey>('chat');
  const [selectedAgent, setSelectedAgent] = useState(AGENTS[0]);
  const [bilan, setBilan] = useState<string | null>(null);
  const [isGeneratingBilan, setIsGeneratingBilan] = useState(false);

  const chatMessagesRef = useRef<Message[]>([]);

  const generateBilan = async () => {
    setIsGeneratingBilan(true);
    try {
      const res = await fetch('/api/health-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: chatMessagesRef.current,
          journal: [],
          carnetData: {},
        }),
      });
      const data = await res.json();
      if (data.report) setBilan(data.report);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingBilan(false);
    }
  };

  return (
    <AppShell
      title="Suivi Maternité Expert"
      subtitle="Une équipe d'IA à votre service pour une grossesse sereine et sécurisée."
    >
      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="space-y-6">
          <nav className="flex flex-wrap gap-2 p-1 glass rounded-3xl w-fit">
            {TABS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold transition-all ${
                  activeTab === key
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                    : 'text-gray-500 hover:text-emerald-600'
                }`}
              >
                <Icon size={18} />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="min-h-[600px]"
          >
            {activeTab === 'chat' && (
              <ChatPanel agent={selectedAgent} messagesRef={chatMessagesRef} />
            )}
            {activeTab === 'journal' && <JournalPanel />}
            {activeTab === 'calcul' && <CalculPanel />}
            {activeTab === 'rdv' && <RdvPanel />}
          </motion.div>
        </div>

        <aside className="space-y-6">
          <div className="glass rounded-[2.5rem] p-6 border-white/50">
            <h3 className="text-lg font-black text-gray-900 mb-6 flex items-center gap-2">
              <Sparkles size={20} className="text-emerald-600" />
              Vos Experts
            </h3>
            <div className="space-y-4">
              {AGENTS.map((agent) => (
                <button
                  key={agent.id}
                  onClick={() => setSelectedAgent(agent)}
                  className={`w-full text-left p-4 rounded-3xl border transition-all ${
                    selectedAgent.id === agent.id
                      ? 'border-emerald-200 bg-emerald-50/50 shadow-sm'
                      : 'border-transparent hover:bg-white/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-12 w-12 rounded-2xl ${agent.color} flex items-center justify-center text-white font-black overflow-hidden`}
                    >
                      <User size={24} />
                    </div>
                    <div>
                      <div className="font-bold text-gray-900">{agent.name}</div>
                      <div className="text-[10px] font-black uppercase tracking-widest text-emerald-600">
                        {agent.role}
                      </div>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-gray-500 font-medium leading-relaxed">
                    {agent.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="glass rounded-[2.5rem] p-6 border-white/50 bg-gradient-to-br from-emerald-600 to-teal-700 text-white relative overflow-hidden">
            <h3 className="text-lg font-black mb-2 flex items-center gap-2">
              <FileText size={20} />
              Bilan de Santé
            </h3>
            <p className="text-xs text-emerald-50/80 font-medium leading-relaxed mb-6">
              Générez une analyse complète de votre suivi pour votre prochain rendez-vous médical.
            </p>
            <button
              onClick={generateBilan}
              disabled={isGeneratingBilan}
              className="w-full py-3 rounded-2xl bg-white text-emerald-700 font-black text-sm hover:bg-emerald-50 transition-all shadow-lg active:scale-95 disabled:opacity-50"
            >
              {isGeneratingBilan ? 'Analyse en cours...' : 'Générer mon Bilan'}
            </button>
          </div>
        </aside>
      </div>

      <AnimatePresence>
        {bilan && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="glass max-w-2xl w-full max-h-[80vh] overflow-y-auto rounded-[3rem] p-8 border-white shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                    <FileText size={20} />
                  </div>
                  <h2 className="text-2xl font-black text-gray-900">Votre Bilan Expert</h2>
                </div>
                <button
                  onClick={() => setBilan(null)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
              <div className="prose prose-emerald max-w-none font-medium text-gray-700 leading-relaxed whitespace-pre-wrap">
                {bilan}
              </div>
              <div className="mt-8 flex gap-3">
                <button className="btn-premium flex-1">Télécharger PDF</button>
                <button onClick={() => setBilan(null)} className="btn-secondary flex-1">
                  Fermer
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}

/* ── ChatPanel ───────────────────────────────────────────────── */

function ChatPanel({
  agent,
  messagesRef,
}: {
  agent: (typeof AGENTS)[0];
  messagesRef: React.MutableRefObject<Message[]>;
}) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: `Bonjour, je suis ${agent.name}. Je suis ravie de vous accompagner aujourd'hui. Comment vous sentez-vous ?`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [speechAvailable, setSpeechAvailable] = useState(false);
  const [recognitionActive, setRecognitionActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Détection support vocal (client uniquement)
  useEffect(() => {
    setSpeechAvailable(
      typeof window !== 'undefined' &&
        ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
    );
  }, []);

  // Sync messages vers le parent pour le bilan
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages, messagesRef]);

  // Auto-scroll
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startSpeechRecognition = () => {
    if (typeof window === 'undefined') return;
    const Recognition =
      (
        window as unknown as {
          SpeechRecognition?: SpeechRecognitionConstructor;
          webkitSpeechRecognition?: SpeechRecognitionConstructor;
        }
      ).SpeechRecognition ??
      (
        window as unknown as {
          webkitSpeechRecognition?: SpeechRecognitionConstructor;
        }
      ).webkitSpeechRecognition;
    if (!Recognition) return;

    const recognition = new Recognition();
    recognition.lang = 'fr-FR';
    recognition.interimResults = true;
    recognition.continuous = false;
    // recognition.maxAlternatives = 1; // Not supported in all browsers

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalText = '';
      let interimText = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) finalText += result[0]?.transcript ?? '';
        else interimText += result[0]?.transcript ?? '';
      }
      setInput(`${finalText}${interimText}`.trim());
    };

    // Quand la dictée se termine, envoyer automatiquement si du texte a été capturé
    recognition.onend = () => {
      recognitionRef.current = null;
      setRecognitionActive(false);
      // Envoyer après un court délai pour laisser setInput se propager
      setTimeout(() => {
        setInput((current) => {
          if (current.trim()) {
            handleSendText(current.trim());
            return '';
          }
          return current;
        });
      }, 300);
    };

    recognition.onerror = (event: Event) => {
      console.error('Speech recognition error', event);
      recognitionRef.current = null;
      setRecognitionActive(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setRecognitionActive(true);
  };

  const stopSpeechRecognition = () => {
    recognitionRef.current?.stop();
    setRecognitionActive(false);
  };

  // Fonction d'envoi découplée pour pouvoir être appelée depuis onend
  const handleSendText = async (text: string, image?: string | null) => {
    if ((!text && !image) || loading) return;

    const userMsg: Message = {
      role: 'user',
      ...(text ? { text } : {}),
      ...(image ? { image } : {}),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setImageBase64(null);
    setLoading(true);

    try {
      const res = await fetch('/api/chat-grossesse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          agentPersona: agent.id,
        }),
      });

      const data = await res.json();
      if (data.reply) {
        setMessages((prev) => [...prev, { role: 'model', text: data.reply }]);
      } else if (data.error) {
        setMessages((prev) => [
          ...prev,
          { role: 'model', text: `⚠️ Erreur : ${data.error}` },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'model', text: 'Une erreur est survenue. Veuillez réessayer.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = () => {
    handleSendText(input.trim(), imageBase64);
    setInput('');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      setImageBase64(base64);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col h-[600px] glass rounded-[2.5rem] overflow-hidden border-white/50">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: m.role === 'user' ? 20 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={m.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}>
              {m.image && (
                <div className="mb-2 rounded-xl overflow-hidden border border-white/20">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`data:image/jpeg;base64,${m.image}`}
                    alt="Image partagée"
                    className="max-w-full h-auto"
                  />
                </div>
              )}
              <div className="text-sm leading-relaxed whitespace-pre-wrap font-medium">
                {m.text}
              </div>
            </div>
          </motion.div>
        ))}
        {loading && (
          <div className="flex gap-2 items-center text-emerald-600 font-bold text-xs animate-pulse">
            <Sparkles size={14} />
            {agent.name} analyse...
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 bg-white/50 border-t border-white/20">
        {/* Indicateur dictée active */}
        {recognitionActive && (
          <div className="mb-3 flex items-center gap-2 text-emerald-600 text-xs font-bold animate-pulse">
            <Volume2 size={14} />
            Dictée en cours — parlez maintenant...
          </div>
        )}

        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                recognitionActive
                  ? 'En attente de votre voix...'
                  : `Parler à ${agent.name}...`
              }
              className="w-full bg-white rounded-2xl px-6 py-4 text-sm font-medium border border-gray-100 outline-none focus:ring-2 focus:ring-emerald-200 transition-all shadow-sm"
              onKeyDown={(e) => e.key === 'Enter' && !recognitionActive && handleSend()}
              readOnly={recognitionActive}
            />
            {imageBase64 && (
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-emerald-600">
                <div className="h-8 w-8 rounded-lg overflow-hidden border border-emerald-200 shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`data:image/jpeg;base64,${imageBase64}`}
                    alt="Aperçu"
                    className="w-full h-full object-cover"
                  />
                </div>
                <button
                  onClick={() => setImageBase64(null)}
                  className="p-1 hover:bg-gray-100 rounded-full"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            )}
          </div>

          <input
            type="file"
            accept="image/*"
            className="hidden"
            ref={fileInputRef}
            onChange={handleImageUpload}
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-4 rounded-2xl bg-white text-gray-500 border border-gray-100 hover:text-emerald-600 transition-colors"
            title="Joindre une image"
          >
            <Plus size={20} />
          </button>

          {/* Dictée vocale — transcription directe dans le champ */}
          {speechAvailable && (
            <button
              onClick={recognitionActive ? stopSpeechRecognition : startSpeechRecognition}
              className={`p-4 rounded-2xl transition-all ${
                recognitionActive
                  ? 'bg-emerald-600 text-white animate-pulse shadow-lg shadow-emerald-600/30'
                  : 'bg-white text-gray-500 border border-gray-100 hover:text-emerald-600'
              }`}
              title={recognitionActive ? 'Arrêter la dictée' : 'Dicter votre message'}
            >
              {recognitionActive ? <Square size={20} /> : <Mic size={20} />}
            </button>
          )}

          <button
            onClick={handleSend}
            disabled={(!input.trim() && !imageBase64) || loading || recognitionActive}
            className="btn-premium p-4 rounded-2xl disabled:opacity-40"
            title="Envoyer"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Panels secondaires ──────────────────────────────────────── */

function JournalPanel() {
  return (
    <div className="glass rounded-[2.5rem] p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-black text-gray-900">Journal de Bord</h3>
        <button className="btn-premium text-sm py-2 px-4">
          <Plus size={16} /> Nouvelle Entrée
        </button>
      </div>
      <div className="grid gap-4">
        <div className="p-6 rounded-3xl bg-white/50 border border-white/50">
          <p className="text-gray-400 text-sm font-medium">
            Votre journal est vide. Enregistrez vos symptômes et vos émotions pour un meilleur
            suivi.
          </p>
        </div>
      </div>
    </div>
  );
}

function CalculPanel() {
  return (
    <div className="glass rounded-[2.5rem] p-8">
      <h3 className="text-2xl font-black text-gray-900 mb-6">Ma Grossesse</h3>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="p-8 rounded-[2rem] bg-emerald-600 text-white shadow-xl shadow-emerald-600/20">
          <div className="text-4xl font-black mb-2">Semaine 24</div>
          <div className="text-emerald-50 text-sm font-bold uppercase tracking-widest">
            2e Trimestre
          </div>
        </div>
        <div className="p-8 rounded-[2rem] glass border-white/40">
          <div className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-2">
            Prochain RDV
          </div>
          <div className="text-xl font-black text-gray-900">Consultation Prénatale n°3</div>
          <div className="text-emerald-600 font-bold mt-1">Dans 12 jours</div>
        </div>
      </div>
    </div>
  );
}

function RdvPanel() {
  return (
    <div className="glass rounded-[2.5rem] p-8">
      <h3 className="text-2xl font-black text-gray-900 mb-6">Planning ANC</h3>
      <div className="space-y-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <div
            key={n}
            className="flex items-center gap-4 p-4 rounded-2xl bg-white/50 border border-white/50"
          >
            <div className="h-10 w-10 rounded-xl bg-gray-100 flex items-center justify-center font-black text-gray-400">
              {n}
            </div>
            <div className="flex-1">
              <div className="font-bold text-gray-900">Consultation Prénatale {n}</div>
              <div className="text-xs text-gray-400">Basé sur les recommandations OMS</div>
            </div>
            <ShieldCheck size={20} className="text-gray-200" />
          </div>
        ))}
      </div>
    </div>
  );
}
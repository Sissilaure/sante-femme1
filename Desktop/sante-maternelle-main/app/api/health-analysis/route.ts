import { NextRequest, NextResponse } from 'next/server';
import { openRouterChat } from '../../lib/openrouter';

interface HealthAnalysisInput {
  history?: Array<{ role: 'user' | 'assistant'; text?: string }>;
  journal?: Array<{ date?: string; symptom?: string; note?: string }>;
  carnetData?: Record<string, any>;
}

export interface HealthAnalysisResponse {
  report: string;
  summary: string;
  riskLevel: 'Vert' | 'Orange' | 'Rouge';
  indicators: {
    tension: 'normal' | 'élevée';
    stress: 'Faible' | 'Modéré' | 'Élevé';
    nutrition: 'Excellent' | 'Bon' | 'À améliorer';
    hydration: 'Bonne' | 'Moyenne' | 'Faible';
  };
  recommendations: string[];
  nextQuestions: string[];
  modelUsed: string;
  heartRate?: number;
}

function parseTension(value: unknown) {
  if (typeof value !== 'string') return null;
  const match = value.match(/(\d{2,3})\s*[\/|,\-]\s*(\d{2,3})/);
  if (!match) return null;
  return { systolic: Number(match[1]), diastolic: Number(match[2]) };
}

function countWarnings(history: HealthAnalysisInput['history'], journal: HealthAnalysisInput['journal'], carnetData: HealthAnalysisInput['carnetData']) {
  const warnings: string[] = [];

  const textSources = [
    ...(history ?? []).map((item) => item.text?.toLowerCase() ?? ''),
    ...(journal ?? []).map((entry) => `${entry.symptom ?? ''} ${entry.note ?? ''}`.toLowerCase()),
    JSON.stringify(carnetData ?? {}).toLowerCase(),
  ];


  const keywords = [
    { term: 'maux de tête', severity: 2 },
    { term: 'vertige', severity: 2 },
    { term: 'douleur', severity: 1 },
    { term: 'fatigue', severity: 1 },
    { term: 'stress', severity: 1 },
    { term: 'nausée', severity: 1 },
    { term: 'brûlure', severity: 1 },
    { term: 'protéinurie', severity: 2 },
    { term: 'hypertension', severity: 2 },
    { term: 'contractions', severity: 2 },
  ];

  for (const text of textSources) {
    for (const keyword of keywords) {
      if (text.includes(keyword.term) && !warnings.includes(keyword.term)) {
        warnings.push(keyword.term);
      }
    }
  }

  const tension = parseTension(carnetData?.tension);
  if (tension && (tension.systolic >= 140 || tension.diastolic >= 90)) {
    warnings.push('tension élevée');
  }

  const haemoglobin = Number(carnetData?.hemoglobine ?? carnetData?.hémoglobine ?? 0);
  if (haemoglobin > 0 && haemoglobin < 11) {
    warnings.push('anémie légère');
  }

  return warnings;
}

function getRiskLevel(warnings: string[]) {
  if (warnings.length >= 4) return 'Rouge';
  if (warnings.length >= 2) return 'Orange';
  return 'Vert';
}

function getIndicator(value: string | number | undefined, kind: 'stress' | 'nutrition' | 'hydration') {
  if (kind === 'stress') {
    const text = String(value ?? '').toLowerCase();
    if (text.includes('élevé') || text.includes('très') || text.includes('stress')) return 'Élevé';
    if (text.includes('moyen') || text.includes('modéré') || text.includes('légère')) return 'Modéré';
    return 'Faible';
  }
  if (kind === 'nutrition') {
    const text = String(value ?? '').toLowerCase();
    if (text.includes('bon') || text.includes('excellent') || text.includes('optimal')) return 'Excellent';
    if (text.includes('moyen') || text.includes('acceptable') || text.includes('satisfaisant')) return 'Bon';
    return 'À améliorer';
  }
  if (kind === 'hydration') {
    const text = String(value ?? '').toLowerCase();
    if (text.includes('bonne') || text.includes('bien') || text.includes('optimale')) return 'Bonne';
    if (text.includes('moyenne') || text.includes('correcte')) return 'Moyenne';
    return 'Faible';
  }
  return 'Faible';
}

function computeHeartRate(input: HealthAnalysisInput, warnings: string[]) {
  const tension = parseTension(input.carnetData?.tension);
  const baseRate = tension && (tension.systolic > 130 || tension.diastolic > 85) ? 92 : 72;
  const extra = warnings.some((item) => /palpitations|tachycardie|stress|fatigue/i.test(item)) ? 12 : 0;
  return baseRate + extra;
}

function buildFallbackReport(input: HealthAnalysisInput): HealthAnalysisResponse {
  const warnings = countWarnings(input.history, input.journal, input.carnetData);
  const riskLevel = getRiskLevel(warnings);

  const tensionValue = input.carnetData?.tension ?? 'normale';
  const hydrationValue = input.carnetData?.hydration ?? 'moyenne';
  const nutritionValue = input.carnetData?.nutrition ?? 'moyenne';

  const indicators = {
    tension: (warnings.some((item) => item.includes('tension')) ? 'élevée' : 'normal') as 'normal' | 'élevée',
    stress: getIndicator(input.carnetData?.stress ?? warnings.join(' '), 'stress') as 'Faible' | 'Modéré' | 'Élevé',
    nutrition: getIndicator(input.carnetData?.nutrition ?? '', 'nutrition') as 'Excellent' | 'Bon' | 'À améliorer',
    hydration: getIndicator(hydrationValue, 'hydration') as 'Bonne' | 'Moyenne' | 'Faible',
  };
  const heartRate = computeHeartRate(input, warnings);

  const recommendations: string[] = [];
  const nextQuestions: string[] = [];

  if (indicators.tension === 'élevée') {
    recommendations.push('Surveiller la tension artérielle quotidiennement et partager les valeurs avec le médecin.');
    nextQuestions.push('Avez-vous observé des maux de tête persistants ou un gonflement des mains/visage ?');
  }

  if (indicators.stress !== 'Faible') {
    recommendations.push('Pratiquer des respirations lentes, du repos ciblé et des pauses hydratation.');
    nextQuestions.push('Comment votre sommeil a-t-il évolué depuis la dernière consultation ?');
  }

  if (indicators.nutrition === 'À améliorer') {
    recommendations.push('Renforcer l’apport en protéines, fer et liquides équilibrés.');
    nextQuestions.push('Avez-vous des nausées qui limitent votre appétit ?');
  }

  if (warnings.includes('protéinurie')) {
    recommendations.push('Faire un contrôle urinaire et signaler toute douleur ou gonflement.');
  }

  if (riskLevel === 'Vert') {
    recommendations.push('Suivre le calendrier de visites prénatales habituel et garder une bonne hygiène de vie.');
  }

  if (riskLevel === 'Orange') {
    recommendations.push('Planifier une consultation de suivi dans les 7 jours et vérifier les bilans sanguins.');
  }

  const summary = `Le dossier présente un niveau de risque ${riskLevel}. ${warnings.length > 0 ? `Signaux observés : ${warnings.join(', ')}.` : 'Aucun signal critique détecté pour l’instant.'}`;

  const reportLines = [
    `### Bilan holistique`,
    `- Niveau de risque : **${riskLevel}**`,
    `- Tension : ${tensionValue}`,
    `- Niveau de stress : ${indicators.stress}`,
    `- Nutrition : ${indicators.nutrition}`,
    `- Hydratation : ${indicators.hydration}`,
    ``,
    `### Recommandations`,
    ...recommendations.map((item) => `- ${item}`),
    ``,
    `### Points d’attention`,
    ...warnings.length > 0 ? warnings.map((item) => `- ${item}`) : ['- Aucun point critique immédiat.'],
    ``,
    `### Questions à préparer`,
    ...nextQuestions.map((item) => `- ${item}`),
  ];

  return {
    report: reportLines.join('\n'),
    summary,
    riskLevel,
    indicators,
    recommendations,
    nextQuestions,
    modelUsed: 'fallback-heuristic',
    heartRate,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as HealthAnalysisInput;
    const model = process.env.OPENROUTER_MODEL || 'openai/gpt-3.5-mini';
    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      return NextResponse.json(buildFallbackReport(body));
    }

    const systemPrompt = `Tu es un expert en santé publique et maternité. Ton rôle est de synthétiser les données d'une patiente pour créer un bilan clair, structuré et professionnel. Identifie les points positifs, les points d'attention et les prochaines étapes.`;
    const userContent = `Analyse les données suivantes et génère un bilan structuré en Markdown :\n- Historique de chat : ${JSON.stringify(body.history)}\n- Journal des symptômes : ${JSON.stringify(body.journal)}\n- Données du carnet : ${JSON.stringify(body.carnetData)}\n\nLe bilan doit contenir :\n1. Résumé de l'état actuel.\n2. Indicateurs de risque (Vert/Orange/Rouge).\n3. Recommandations personnalisées (Nutrition, Examens, Repos).\n4. Questions à poser au médecin lors de la prochaine visite.`;

    try {
      const report = await openRouterChat(
        [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userContent },
        ],
        model,
      );

      const tension = parseTension(body.carnetData?.tension);
      const heartRate = tension && (tension.systolic > 130 || tension.diastolic > 85) ? 92 : 72;

      return NextResponse.json({
        report,
        summary: `Bilan généré par ${model}`,
        riskLevel: 'Vert',
        indicators: {
          tension: 'normal',
          stress: 'Faible',
          nutrition: 'Excellent',
          hydration: 'Bonne',
        },
        recommendations: [],
        nextQuestions: [],
        modelUsed: model,
        heartRate,
      });
    } catch (error: unknown) {
      console.error('OpenRouter analysis failed, fallback applied:', error);
      return NextResponse.json(buildFallbackReport(body));
    }
  } catch (error: unknown) {
    console.error(error);
    const errorMessage = error instanceof Error ? error.message : 'Analysis failed';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

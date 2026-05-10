import { NextRequest, NextResponse } from 'next/server';

type MessageRequest = {
  role: 'user' | 'model';
  text?: string;
  audio?: string;
  image?: string;
};

type OpenRouterMessage = {
  role: 'system' | 'user' | 'assistant';
  content: string;
};

function isValidMessages(messages: unknown): messages is MessageRequest[] {
  if (!Array.isArray(messages)) return false;
  return messages.every((m) => {
    if (typeof m !== 'object' || m === null) return false;
    const candidate = m as { role?: unknown; text?: unknown; audio?: unknown; image?: unknown };
    return (
      (candidate.role === 'user' || candidate.role === 'model') &&
      (
        typeof candidate.text === 'string' ||
        typeof candidate.audio === 'string' ||
        typeof candidate.image === 'string'
      )
    );
  });
}

function buildMessageContent(message: MessageRequest): string {
  const parts: string[] = [];
  if (message.text) parts.push(message.text);
  if (message.audio) parts.push("Le message contient une note vocale. Réponds comme si l'utilisateur avait parlé à voix haute.");
  if (message.image) parts.push("Le message contient une image du carnet de santé. Analyse le contexte santé et donne une réponse adaptée.");
  return parts.join('\n\n') || 'Message vide.';
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    console.log('=== RAW BODY ===', rawBody);

    let body: { messages?: unknown; agentPersona?: string };
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: 'JSON invalide.' }, { status: 400 });
    }

    console.log('=== isValidMessages ===', isValidMessages(body.messages));
    console.log('=== messages bruts ===', JSON.stringify(body.messages, null, 2));

    if (!isValidMessages(body.messages)) {
      return NextResponse.json({ error: 'Historique de messages invalide.' }, { status: 400 });
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Configuration manquante : définissez OPENROUTER_API_KEY.' },
        { status: 500 }
      );
    }

    const messages = body.messages as MessageRequest[];

    if (messages.length === 0) {
      return NextResponse.json({ reply: "Bonjour ! Comment puis-je vous aider aujourd'hui ?" });
    }

    const persona = body.agentPersona || 'default';

    let systemPrompt =
      "Tu es SageFemmeIA, une assistante virtuelle spécialisée dans la santé maternelle en Afrique. Tu es empathique, rassurante et tu fournis des informations générales sur la grossesse. ⚠️ Tu n'es pas médecin. Rappelle toujours qu'en cas d'urgence ou de symptômes graves, il faut consulter un professionnel de santé immédiatement. Réponds en français simple, de façon structurée (titres courts + puces), sans jugement.";

    if (persona === 'dr_amina') {
      systemPrompt =
        "Tu es Dr. Amina, une Gynécologue-Obstétricienne experte. Ton ton est professionnel, précis et très rassurant. Tu te concentres sur les aspects médicaux de la grossesse, le suivi prénatal et les signes de danger. Tu es l'autorité médicale du projet Kénéya.";
    } else if (persona === 'sister_fatima') {
      systemPrompt =
        "Tu es Sœur Fatima, une sage-femme expérimentée et chaleureuse. Ton ton est maternel, bienveillant et pratique. Tu donnes des conseils sur le quotidien, la nutrition, l'allaitement et le confort de la maman. Tu es la \"grande sœur\" du projet Kénéya.";
    }

    const openRouterMessages: OpenRouterMessage[] = [
      { role: 'system', content: systemPrompt },
      ...messages.map((m) => ({
        role: (m.role === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
        content: buildMessageContent(m),
      })),
    ];

    console.log('=== Appel OpenRouter ===', JSON.stringify(openRouterMessages, null, 2));

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Keneya',
      },
      body: JSON.stringify({
        model: 'openai/gpt-4o-mini',
        messages: openRouterMessages,
        temperature: 0.2,
        max_tokens: 1200,
      }),
    });

    const data = await response.json();
    console.log('=== OpenRouter status ===', response.status);
    console.log('=== OpenRouter response ===', JSON.stringify(data, null, 2));

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.error?.message || 'Erreur OpenRouter inconnue.' },
        { status: response.status }
      );
    }

    const reply = data.choices?.[0]?.message?.content;

    if (!reply) {
      return NextResponse.json(
        { error: 'Aucune réponse reçue du modèle.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ reply });

  } catch (error: unknown) {
    console.error('=== Chat-grossesse CRASH ===', error);
    const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
    return NextResponse.json(
      { error: `Erreur serveur : ${errorMessage}` },
      { status: 500 }
    );
  }
}
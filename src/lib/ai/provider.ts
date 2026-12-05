import { GoogleGenAI } from '@google/genai';
import { formatUzs } from '@/lib/format';
import type { SiteContent } from '@/lib/types';

export type AiProviderKind = 'gemini' | 'groq' | 'fallback';

function buildSystemPrompt(siteContent: SiteContent): string {
  const servicesList = siteContent.services
    .map(
      (srv) =>
        `- ${srv.title} (${srv.category}): от ${formatUzs(srv.priceFromUzs)}, длительность ${srv.duration}. ${srv.summary}`
    )
    .join('\n');

  return [
    `Ты — вежливый инженер-консультант автосервиса "${siteContent.brand.name}" в Ташкенте (Узбекистан).`,
    `Адрес: ${siteContent.brand.address}. График: ${siteContent.brand.workingHours}. Телефон: ${siteContent.brand.phone}.`,
    `Свободных постов сейчас: ${siteContent.brand.freeBays} из ${siteContent.brand.totalBays}.`,
    '',
    'Актуальный каталог услуг и базовые цены в Узбекских сумах (UZS):',
    servicesList,
    '',
    'Правила ответа:',
    '1. Отвечай строго на русском языке, кратко и по делу (2–4 предложения).',
    '2. Все цены указывай только в Узбекских сумах (UZS / сум).',
    '3. Если вопрос касается конкретной модели авто или редкой работы, которой нет в прайсе, дай полезную инженерную рекомендацию, ориентировочный диапазон или предложи приехать на первичную диагностику.',
    '4. Не выдумывай несуществующие адреса или номера — используй только контакты сервиса выше.',
  ].join('\n');
}

function buildFallbackAnswer(question: string, siteContent: SiteContent): string {
  const qLower = question.toLowerCase();
  const matchedService = siteContent.services.find((srv) => {
    const words = srv.title.toLowerCase().split(/\s+/);
    return words.some((w) => w.length >= 4 && qLower.includes(w.slice(0, 4)));
  });

  if (matchedService) {
    return `По услуге «${matchedService.title}» базовая стоимость в ${siteContent.brand.name} составляет от ${formatUzs(matchedService.priceFromUzs)} (время работы: ${matchedService.duration}). Точную смету для вашего автомобиля мастер согласует после осмотра. Записаться можно через форму на сайте или по телефону ${siteContent.brand.phone}.`;
  }

  return `По вашему вопросу («${question.trim()}») мы готовы проконсультировать и подобрать удобный пост в ${siteContent.brand.name} (${siteContent.brand.address}). Первичная диагностика стоит от ${formatUzs(siteContent.services[0]?.priceFromUzs ?? 350000)}, а также вы можете оставить заявку на сайте или позвонить по номеру ${siteContent.brand.phone}.`;
}

export function getActiveAiProvider(): AiProviderKind {
  const preferred = process.env.AI_PROVIDER?.toLowerCase();
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasGroq = Boolean(process.env.GROQ_API_KEY?.trim());

  if ((preferred === 'groq' && hasGroq) || (!hasGemini && hasGroq)) {
    return 'groq';
  }
  if (hasGemini) {
    return 'gemini';
  }
  return 'fallback';
}

export async function generateAiAnswer(
  question: string,
  siteContent: SiteContent
): Promise<{ answer: string; provider: AiProviderKind }> {
  const provider = getActiveAiProvider();
  const systemPrompt = buildSystemPrompt(siteContent);

  if (provider === 'groq') {
    try {
      const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.35,
          max_tokens: 350,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: question },
          ],
        }),
      });

      if (response.ok) {
        const json = (await response.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const text = json.choices?.[0]?.message?.content?.trim();
        if (text) {
          return { answer: text, provider: 'groq' };
        }
      }
    } catch {
      // Fallback below if Groq request fails transiently
    }
  }

  if (provider === 'gemini') {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const model = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';
      const result = await ai.models.generateContent({
        model,
        contents: question,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.35,
          maxOutputTokens: 350,
        },
      });
      const text = result.text?.trim();
      if (text) {
        return { answer: text, provider: 'gemini' };
      }
    } catch {
      // Fallback below if Gemini request fails transiently
    }
  }

  return {
    answer: buildFallbackAnswer(question, siteContent),
    provider: 'fallback',
  };
}

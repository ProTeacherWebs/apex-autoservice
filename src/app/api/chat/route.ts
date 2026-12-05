import { NextResponse } from 'next/server';
import { z } from 'zod';
import { extractKeywords, findBestQaMatch } from '@/lib/ai/matcher';
import { generateAiAnswer } from '@/lib/ai/provider';
import { repository } from '@/lib/db/repository';

const ChatRequestSchema = z.object({
  sessionId: z.string().trim().min(3, 'Некорректный sessionId'),
  question: z.string().trim().min(2, 'Введите вопрос (минимум 2 символа)').max(1200),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ChatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Некорректный запрос' },
        { status: 400 }
      );
    }

    const { sessionId, question } = parsed.data;

    const userMessage = await repository.createChatMessage({
      sessionId,
      role: 'user',
      content: question,
      source: 'user',
      qaEntryId: null,
    });

    const entries = await repository.listQaEntries();
    const matched = findBestQaMatch(question, entries);

    if (matched) {
      await repository.incrementQaHits(matched.entry.id);
      const assistantMessage = await repository.createChatMessage({
        sessionId,
        role: 'assistant',
        content: matched.entry.answer,
        source: 'kb',
        qaEntryId: matched.entry.id,
      });

      return NextResponse.json({
        userMessage,
        assistantMessage,
        matchedFromKb: true,
        qaEntry: matched.entry,
      });
    }

    const siteContent = await repository.getSiteContent();
    const aiResult = await generateAiAnswer(question, siteContent);

    const createdQa = await repository.createQaEntry({
      question,
      answer: aiResult.answer,
      keywords: extractKeywords(question),
      source: 'ai',
    });

    const assistantMessage = await repository.createChatMessage({
      sessionId,
      role: 'assistant',
      content: aiResult.answer,
      source: 'ai',
      qaEntryId: createdQa.id,
    });

    return NextResponse.json({
      userMessage,
      assistantMessage,
      matchedFromKb: false,
      qaEntry: createdQa,
      provider: aiResult.provider,
    });
  } catch (error) {
    console.error('POST /api/chat error:', error);
    return NextResponse.json(
      { error: 'Ошибка обработки вопроса ассистентом' },
      { status: 500 }
    );
  }
}

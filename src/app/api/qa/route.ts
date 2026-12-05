import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isAdminAuthenticated } from '@/lib/auth';
import { repository } from '@/lib/db/repository';

const CreateQaSchema = z.object({
  question: z.string().trim().min(3, 'Введите вопрос (минимум 3 символа)'),
  answer: z.string().trim().min(3, 'Введите ответ (минимум 3 символа)'),
  keywords: z.array(z.string().trim().min(1)).optional(),
  source: z.enum(['admin', 'ai']).optional().default('admin'),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('q') ?? undefined;
    const rawSource = searchParams.get('source');
    const source =
      rawSource === 'admin' || rawSource === 'ai' ? rawSource : undefined;

    const entries = await repository.listQaEntries(search, source);
    return NextResponse.json({ entries });
  } catch (error) {
    console.error('GET /api/qa error:', error);
    return NextResponse.json(
      { error: 'Не удалось получить базу вопросов' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
    }

    const body = await request.json();
    const parsed = CreateQaSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Некорректные данные' },
        { status: 400 }
      );
    }

    const entry = await repository.createQaEntry(parsed.data);
    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    console.error('POST /api/qa error:', error);
    return NextResponse.json(
      { error: 'Не удалось создать запись базы знаний' },
      { status: 500 }
    );
  }
}

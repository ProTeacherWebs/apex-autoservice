import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isAdminAuthenticated } from '@/lib/auth';
import { repository } from '@/lib/db/repository';

const PatchQaSchema = z.object({
  question: z.string().trim().min(3).optional(),
  answer: z.string().trim().min(3).optional(),
  keywords: z.array(z.string().trim().min(1)).optional(),
  source: z.enum(['admin', 'ai']).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json();
    const parsed = PatchQaSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Некорректные данные' }, { status: 400 });
    }

    const entry = await repository.updateQaEntry(id, parsed.data);
    if (!entry) {
      return NextResponse.json({ error: 'Запись не найдена' }, { status: 404 });
    }

    return NextResponse.json({ entry });
  } catch (error) {
    console.error('PATCH /api/qa/[id] error:', error);
    return NextResponse.json(
      { error: 'Не удалось обновить запись' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
    }

    const { id } = await context.params;
    const deleted = await repository.deleteQaEntry(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Запись не найдена' }, { status: 404 });
    }

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error('DELETE /api/qa/[id] error:', error);
    return NextResponse.json(
      { error: 'Не удалось удалить запись' },
      { status: 500 }
    );
  }
}

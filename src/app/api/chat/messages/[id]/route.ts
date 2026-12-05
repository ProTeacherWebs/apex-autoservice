import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isAdminAuthenticated } from '@/lib/auth';
import { repository } from '@/lib/db/repository';

const PatchMessageSchema = z.object({
  content: z.string().trim().min(1, 'Текст сообщения не может быть пустым').max(2000),
  sessionId: z.string().trim().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = PatchMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Некорректные данные' },
        { status: 400 }
      );
    }

    const existing = await repository.getChatMessageById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Сообщение не найдено' }, { status: 404 });
    }

    const isAdmin = await isAdminAuthenticated();
    const isOwner = Boolean(parsed.data.sessionId && parsed.data.sessionId === existing.sessionId);

    if (!isAdmin && !isOwner) {
      return NextResponse.json({ error: 'Доступ запрещён' }, { status: 403 });
    }

    const updated = await repository.updateChatMessage(id, parsed.data.content, isAdmin);
    return NextResponse.json({ message: updated });
  } catch (error) {
    console.error('PATCH /api/chat/messages/[id] error:', error);
    return NextResponse.json(
      { error: 'Не удалось обновить сообщение' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');

    const existing = await repository.getChatMessageById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Сообщение не найдено' }, { status: 404 });
    }

    const isAdmin = await isAdminAuthenticated();
    const isOwner = Boolean(sessionId && sessionId === existing.sessionId);

    if (!isAdmin && !isOwner) {
      return NextResponse.json({ error: 'Доступ запрещён' }, { status: 403 });
    }

    await repository.deleteChatMessage(id);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error('DELETE /api/chat/messages/[id] error:', error);
    return NextResponse.json(
      { error: 'Не удалось удалить сообщение' },
      { status: 500 }
    );
  }
}

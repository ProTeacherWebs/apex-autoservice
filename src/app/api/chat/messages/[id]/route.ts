import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isAdminAuthenticated } from '@/lib/auth';
import { repository } from '@/lib/db/repository';

const PatchMessageSchema = z.object({
  content: z.string().trim().min(1, 'Текст сообщения не может быть пустым').max(2000),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Редактирование сообщений доступно только администратору' },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();
    const parsed = PatchMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Некорректные данные' },
        { status: 400 }
      );
    }

    const updated = await repository.updateChatMessage(id, parsed.data.content, true);
    if (!updated) {
      return NextResponse.json({ error: 'Сообщение не найдено' }, { status: 404 });
    }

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
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Удаление сообщений доступно только администратору' },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const deleted = await repository.deleteChatMessage(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Сообщение не найдено' }, { status: 404 });
    }

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error('DELETE /api/chat/messages/[id] error:', error);
    return NextResponse.json(
      { error: 'Не удалось удалить сообщение' },
      { status: 500 }
    );
  }
}

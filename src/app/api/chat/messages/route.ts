import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { repository } from '@/lib/db/repository';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const all = searchParams.get('all') === '1';
    const sessionId = searchParams.get('sessionId');

    if (all) {
      const isAdmin = await isAdminAuthenticated();
      if (!isAdmin) {
        return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
      }
      const messages = await repository.listChatMessages();
      return NextResponse.json({ messages });
    }

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Параметр sessionId обязателен' },
        { status: 400 }
      );
    }

    const messages = await repository.listChatMessages(sessionId);
    return NextResponse.json({ messages });
  } catch (error) {
    console.error('GET /api/chat/messages error:', error);
    return NextResponse.json(
      { error: 'Не удалось загрузить историю сообщений' },
      { status: 500 }
    );
  }
}

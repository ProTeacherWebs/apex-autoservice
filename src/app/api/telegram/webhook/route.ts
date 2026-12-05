import { NextResponse } from 'next/server';
import { sendBotStartMenu } from '@/lib/telegram/bot';

interface TelegramUpdate {
  message?: {
    chat?: { id?: number | string };
    text?: string;
  };
}

export async function POST(request: Request) {
  try {
    const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
    if (expectedSecret) {
      const provided = request.headers.get('x-telegram-bot-api-secret-token');
      if (provided !== expectedSecret) {
        return NextResponse.json({ ok: false }, { status: 401 });
      }
    }

    const update = (await request.json()) as TelegramUpdate;
    const text = update.message?.text?.trim() || '';
    const chatId = update.message?.chat?.id;

    if (chatId && text.startsWith('/start')) {
      await sendBotStartMenu(chatId);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('POST /api/telegram/webhook error:', error);
    return NextResponse.json({ ok: true });
  }
}

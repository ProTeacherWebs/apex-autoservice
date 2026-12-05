import { NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyTelegramInitData } from '@/lib/telegram/bot';

const AuthBodySchema = z.object({
  initData: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = AuthBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { valid: false, configured: false, error: 'Некорректные initData' },
        { status: 400 }
      );
    }

    const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
    if (!token) {
      return NextResponse.json({
        valid: false,
        configured: false,
        error: 'TELEGRAM_BOT_TOKEN не задан на сервере',
      });
    }

    const result = verifyTelegramInitData(parsed.data.initData, token);
    return NextResponse.json({
      valid: result.valid,
      configured: true,
      user: result.user ?? null,
      error: result.error ?? null,
    });
  } catch (error) {
    console.error('POST /api/telegram/auth error:', error);
    return NextResponse.json(
      { valid: false, configured: false, error: 'Ошибка проверки initData' },
      { status: 500 }
    );
  }
}

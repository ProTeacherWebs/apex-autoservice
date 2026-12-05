import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  clearAdminSessionCookie,
  isAdminAuthenticated,
  setAdminSessionCookie,
  verifyAdminPassword,
} from '@/lib/auth';
import { getStorageInfo } from '@/lib/db/repository';

const LoginSchema = z.object({
  password: z.string().min(1, 'Введите пароль'),
});

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({
    authenticated,
    storage: getStorageInfo(),
    usingDefaultPassword: !process.env.ADMIN_PASSWORD,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Введите пароль' },
        { status: 400 }
      );
    }

    if (!verifyAdminPassword(parsed.data.password)) {
      return NextResponse.json({ error: 'Неверный пароль' }, { status: 401 });
    }

    await setAdminSessionCookie();
    return NextResponse.json({ authenticated: true });
  } catch (error) {
    console.error('POST /api/admin/auth error:', error);
    return NextResponse.json({ error: 'Ошибка авторизации' }, { status: 500 });
  }
}

export async function DELETE() {
  await clearAdminSessionCookie();
  return NextResponse.json({ authenticated: false });
}

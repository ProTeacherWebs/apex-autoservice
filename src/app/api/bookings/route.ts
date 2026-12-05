import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { repository } from '@/lib/db/repository';
import { CreateBookingSchema } from '@/lib/types';

export async function GET() {
  try {
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
    }

    const bookings = await repository.listBookings();
    return NextResponse.json({ bookings });
  } catch (error) {
    console.error('GET /api/bookings error:', error);
    return NextResponse.json(
      { error: 'Не удалось загрузить заявки' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CreateBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Проверьте заполнение полей формы' },
        { status: 400 }
      );
    }

    // Telegram Bot отправка будет подключена на Шаге 6 (Telegram Mini App & Bot)
    const booking = await repository.createBooking(parsed.data, {
      sent: false,
      messageId: null,
      error: null,
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    console.error('POST /api/bookings error:', error);
    return NextResponse.json(
      { error: 'Не удалось сохранить заявку' },
      { status: 500 }
    );
  }
}

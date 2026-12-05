import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isAdminAuthenticated } from '@/lib/auth';
import { repository } from '@/lib/db/repository';

const PatchBookingSchema = z.object({
  status: z.enum(['new', 'confirmed', 'done', 'cancelled']),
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
    const parsed = PatchBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Некорректный статус' }, { status: 400 });
    }

    const booking = await repository.updateBookingStatus(id, parsed.data.status);
    if (!booking) {
      return NextResponse.json({ error: 'Заявка не найдена' }, { status: 404 });
    }

    return NextResponse.json({ booking });
  } catch (error) {
    console.error('PATCH /api/bookings/[id] error:', error);
    return NextResponse.json(
      { error: 'Не удалось обновить статус заявки' },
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
    const deleted = await repository.deleteBooking(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Заявка не найдена' }, { status: 404 });
    }

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error('DELETE /api/bookings/[id] error:', error);
    return NextResponse.json(
      { error: 'Не удалось удалить заявку' },
      { status: 500 }
    );
  }
}

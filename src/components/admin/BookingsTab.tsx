'use client';

import { useCallback, useEffect, useState } from 'react';
import { ArrowsClockwise, TelegramLogo, Trash } from '@phosphor-icons/react';
import type { Booking } from '@/lib/types';

const STATUS_LABELS: Record<Booking['status'], string> = {
  new: 'Новая',
  confirmed: 'Подтверждена',
  done: 'Выполнена',
  cancelled: 'Отменена',
};

export function BookingsTab() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/bookings');
      const payload = (await res.json()) as { bookings?: Booking[]; error?: string };
      if (!res.ok) throw new Error(payload.error || 'Failed');
      setBookings(payload.bookings ?? []);
    } catch {
      setError('Не удалось загрузить заявки клиентов');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const res = await fetch('/api/bookings');
        const payload = (await res.json()) as { bookings?: Booking[]; error?: string };
        if (!res.ok) throw new Error(payload.error || 'Failed');
        if (active) setBookings(payload.bookings ?? []);
      } catch {
        if (active) setError('Не удалось загрузить заявки клиентов');
      } finally {
        if (active) setLoading(false);
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, []);

  const handleStatusChange = async (id: string, status: Booking['status']) => {
    setError(null);
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const payload = (await res.json()) as { booking?: Booking; error?: string };
      if (!res.ok || !payload.booking) {
        setError(payload.error || 'Не удалось обновить статус');
        return;
      }
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? (payload.booking as Booking) : b))
      );
    } catch {
      setError('Сбой соединения при обновлении статуса');
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        setError('Не удалось удалить заявку');
        return;
      }
      setBookings((prev) => prev.filter((b) => b.id !== id));
    } catch {
      setError('Ошибка сети при удалении заявки');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">Заявки и обратная связь</h2>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            Все заявки с сайта и Telegram Mini App сохраняются в Neon и могут дублироваться в Telegram-бота.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadBookings()}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#12141A] px-3.5 text-xs font-medium text-white hover:border-white/30"
        >
          <ArrowsClockwise size={14} />
          <span>Обновить</span>
        </button>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="space-y-3">
          <div className="h-28 animate-pulse rounded-xl bg-[#12141A]" />
          <div className="h-28 animate-pulse rounded-xl bg-[#12141A]" />
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#12141A] p-8 text-center text-sm text-[#9CA3AF]">
          Заявок с сайта пока не поступало.
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => (
            <article
              key={booking.id}
              data-testid="admin-booking-card"
              className="rounded-xl border border-white/10 bg-[#12141A] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-base font-semibold text-white">
                      {booking.customerName}
                    </h3>
                    <span className="font-mono text-sm text-[#F04A1D] tabular-nums">
                      {booking.phone}
                    </span>
                    <span className="rounded border border-white/10 bg-[#090A0D] px-2 py-0.5 font-mono text-[11px] text-[#9CA3AF]">
                      {booking.source === 'telegram_mini_app' ? 'Mini App' : 'Веб-сайт'}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] ${
                        booking.telegramSent
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                          : 'border-white/10 bg-[#090A0D] text-[#6B7280]'
                      }`}
                    >
                      <TelegramLogo size={12} />
                      <span>
                        {booking.telegramSent ? 'Отправлено в бота' : 'Ожидает настройки бота'}
                      </span>
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#D1D5DB]">
                    <span>Авто: {booking.carModel}</span>
                    <span>·</span>
                    <span>Услуга: {booking.serviceTitle}</span>
                    <span>·</span>
                    <span className="font-mono">Дата: {booking.preferredDate}</span>
                  </div>

                  {booking.comment ? (
                    <p className="mt-2.5 text-sm text-[#9CA3AF]">{booking.comment}</p>
                  ) : null}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    data-testid="booking-status-select"
                    aria-label={`Статус заявки ${booking.customerName}`}
                    value={booking.status}
                    onChange={(e) =>
                      void handleStatusChange(booking.id, e.target.value as Booking['status'])
                    }
                    className="h-9 rounded-lg border border-white/15 bg-[#090A0D] px-3 text-xs text-white focus:border-[#F04A1D] focus:outline-none"
                  >
                    {(Object.keys(STATUS_LABELS) as Array<Booking['status']>).map((st) => (
                      <option key={st} value={st}>
                        {STATUS_LABELS[st]}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    data-testid="booking-delete-btn"
                    onClick={() => void handleDelete(booking.id)}
                    aria-label="Удалить заявку"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#090A0D] text-[#9CA3AF] hover:border-red-500/40 hover:text-red-300"
                  >
                    <Trash size={14} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

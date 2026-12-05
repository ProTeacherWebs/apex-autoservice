'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  CheckCircle,
  Clock,
  EnvelopeSimple,
  MapPin,
  Phone,
  TelegramLogo,
} from '@phosphor-icons/react';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { formatUzPhoneInput, formatUzs, isValidUzPhone } from '@/lib/format';
import type { BrandInfo, ServiceItem } from '@/lib/types';

interface BookingAndContactsProps {
  brand: BrandInfo;
  services: ServiceItem[];
  selectedService: string;
  onSelectService: (serviceTitle: string) => void;
}

interface FormState {
  customerName: string;
  phone: string;
  carModel: string;
  preferredDate: string;
  comment: string;
}

export function BookingAndContacts({
  brand,
  services,
  selectedService,
  onSelectService,
}: BookingAndContactsProps) {
  const activeService = selectedService || services[0]?.title || 'Компьютерная диагностика';

  const [form, setForm] = useState<FormState>({
    customerName: '',
    phone: '+998 ',
    carModel: '',
    preferredDate: '',
    comment: '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof FormState, string>> = {};
    if (form.customerName.trim().length < 2) {
      nextErrors.customerName = 'Укажите ваше имя (минимум 2 символа)';
    }
    if (!isValidUzPhone(form.phone)) {
      nextErrors.phone = 'Введите номер Узбекистана в формате +998 (XX) XXX-XX-XX';
    }
    if (form.carModel.trim().length < 2) {
      nextErrors.carModel = 'Укажите марку и модель автомобиля';
    }
    if (!form.preferredDate.trim()) {
      nextErrors.preferredDate = 'Выберите дату визита';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitStatus(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: form.customerName.trim(),
          phone: form.phone.trim(),
          carModel: form.carModel.trim(),
          serviceTitle: activeService,
          preferredDate: form.preferredDate,
          comment: form.comment.trim(),
          source: 'web',
        }),
      });

      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        setSubmitStatus({
          type: 'error',
          message: payload.error || 'Не удалось сохранить заявку. Проверьте поля формы.',
        });
        return;
      }

      setSubmitStatus({
        type: 'success',
        message: `Заявка на «${activeService}» сохранена в базе сервиса. Мастер свяжется по номеру ${form.phone}.`,
      });
      setForm({
        customerName: '',
        phone: '+998 ',
        carModel: '',
        preferredDate: '',
        comment: '',
      });
    } catch {
      setSubmitStatus({
        type: 'error',
        message: 'Сбой соединения при отправке заявки. Позвоните нам напрямую.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="booking"
      className="border-t border-white/10 bg-[#0D1016] py-20 text-[#F5F6F8] sm:py-28"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
        <div className="rounded-xl border border-white/12 bg-[#090A0D] p-6 sm:p-8 lg:col-span-7">
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Запись и обратная связь
          </h2>
          <p className="mt-2 text-sm text-[#9CA3AF]">
            Оставьте контакты — согласуем удобный пост и ориентировочную стоимость в сумах.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="booking-name"
                  className="text-sm font-medium text-[#E5E7EB]"
                >
                  Ваше имя
                </label>
                <input
                  id="booking-name"
                  type="text"
                  value={form.customerName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, customerName: e.target.value }))
                  }
                  placeholder="Например, Рустам"
                  className="h-11 rounded-lg border border-white/15 bg-[#12141A] px-3.5 text-sm text-white placeholder:text-[#6B7280] focus:border-[#F04A1D] focus:outline-none"
                />
                {errors.customerName ? (
                  <p className="text-xs text-[#FCA5A5]">{errors.customerName}</p>
                ) : null}
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="booking-phone"
                  className="text-sm font-medium text-[#E5E7EB]"
                >
                  Телефон (+998)
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  inputMode="tel"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      phone: formatUzPhoneInput(e.target.value),
                    }))
                  }
                  placeholder="+998 (90) 123-45-67"
                  className="h-11 rounded-lg border border-white/15 bg-[#12141A] px-3.5 font-mono text-sm text-white placeholder:text-[#6B7280] focus:border-[#F04A1D] focus:outline-none"
                />
                {errors.phone ? (
                  <p className="text-xs text-[#FCA5A5]">{errors.phone}</p>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="booking-car"
                  className="text-sm font-medium text-[#E5E7EB]"
                >
                  Марка и модель авто
                </label>
                <input
                  id="booking-car"
                  type="text"
                  value={form.carModel}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, carModel: e.target.value }))
                  }
                  placeholder="BYD Song Plus / Chevrolet Malibu"
                  className="h-11 rounded-lg border border-white/15 bg-[#12141A] px-3.5 text-sm text-white placeholder:text-[#6B7280] focus:border-[#F04A1D] focus:outline-none"
                />
                {errors.carModel ? (
                  <p className="text-xs text-[#FCA5A5]">{errors.carModel}</p>
                ) : null}
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="booking-date"
                  className="text-sm font-medium text-[#E5E7EB]"
                >
                  Желаемая дата
                </label>
                <input
                  id="booking-date"
                  type="date"
                  value={form.preferredDate}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, preferredDate: e.target.value }))
                  }
                  className="h-11 rounded-lg border border-white/15 bg-[#12141A] px-3.5 text-sm text-white focus:border-[#F04A1D] focus:outline-none [color-scheme:dark]"
                />
                {errors.preferredDate ? (
                  <p className="text-xs text-[#FCA5A5]">{errors.preferredDate}</p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="booking-service"
                className="text-sm font-medium text-[#E5E7EB]"
              >
                Услуга
              </label>
              <select
                id="booking-service"
                value={activeService}
                onChange={(e) => onSelectService(e.target.value)}
                className="h-11 rounded-lg border border-white/15 bg-[#12141A] px-3.5 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
              >
                {services.map((srv) => (
                  <option key={srv.id} value={srv.title}>
                    {srv.title} — от {formatUzs(srv.priceFromUzs)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="booking-comment"
                className="text-sm font-medium text-[#E5E7EB]"
              >
                Комментарий или симптом неисправности
              </label>
              <textarea
                id="booking-comment"
                rows={3}
                value={form.comment}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, comment: e.target.value }))
                }
                placeholder="Опишите проблему или укажите удобное время звонка"
                className="rounded-lg border border-white/15 bg-[#12141A] p-3.5 text-sm text-white placeholder:text-[#6B7280] focus:border-[#F04A1D] focus:outline-none"
              />
            </div>

            <MagneticButton
              type="submit"
              disabled={submitting}
              className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-[#F04A1D] px-6 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#D93E14] active:scale-[0.98] disabled:opacity-60 sm:w-auto"
            >
              {submitting ? 'Отправка заявки...' : 'Записаться на сервис'}
            </MagneticButton>

            {submitStatus ? (
              <div
                role="status"
                className={`flex items-start gap-2.5 rounded-lg border p-3.5 text-sm ${
                  submitStatus.type === 'success'
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                    : 'border-red-500/30 bg-red-500/10 text-red-200'
                }`}
              >
                <CheckCircle size={18} weight="regular" className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>{submitStatus.message}</span>
              </div>
            ) : null}
          </form>
        </div>

        <aside
          id="contacts"
          className="flex flex-col justify-between rounded-xl border border-white/12 bg-[#090A0D] p-6 sm:p-8 lg:col-span-5"
        >
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-white">
              Контакты техцентра
            </h2>
            <p className="mt-2 text-sm text-[#9CA3AF]">
              Приём автомобилей по предварительной записи и срочная диагностика в день обращения.
            </p>

            <dl className="mt-8 divide-y divide-white/10 border-y border-white/10">
              <div className="flex items-start gap-3 py-4">
                <Phone size={18} weight="regular" className="mt-0.5 shrink-0 text-[#F04A1D]" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-[#9CA3AF]">Телефон приёмки</dt>
                  <dd className="mt-1 font-mono text-base font-medium text-white tabular-nums">
                    {brand.phone}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3 py-4">
                <MapPin size={18} weight="regular" className="mt-0.5 shrink-0 text-[#F04A1D]" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-[#9CA3AF]">Адрес в Ташкенте</dt>
                  <dd className="mt-1 text-sm text-[#E5E7EB]">{brand.address}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3 py-4">
                <Clock size={18} weight="regular" className="mt-0.5 shrink-0 text-[#F04A1D]" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-[#9CA3AF]">График работы</dt>
                  <dd className="mt-1 text-sm text-[#E5E7EB]">{brand.workingHours}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3 py-4">
                <EnvelopeSimple size={18} weight="regular" className="mt-0.5 shrink-0 text-[#F04A1D]" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-[#9CA3AF]">Электронная почта</dt>
                  <dd className="mt-1 font-mono text-sm text-[#E5E7EB]">{brand.email}</dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="mt-8 rounded-lg border border-white/10 bg-[#12141A] p-4">
            <div className="flex items-center gap-2.5 text-sm font-medium text-white">
              <TelegramLogo size={18} weight="regular" className="text-[#F04A1D]" aria-hidden="true" />
              <span>Telegram Mini App и бот</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF]">
              Заявка с формы мгновенно поступает дежурному мастеру и в наш Telegram-бот — статус визита можно отслеживать прямо в мессенджере.
            </p>
            <Link
              href="/tg"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#F04A1D] transition-opacity hover:opacity-85"
            >
              <span>Открыть версию Telegram Mini App</span>
              <ArrowUpRight size={14} weight="regular" aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}

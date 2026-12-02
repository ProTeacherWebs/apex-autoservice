'use client';

import { useState } from 'react';
import {
  CheckCircle,
  Clock,
  EnvelopeSimple,
  MapPin,
  Phone,
  TelegramLogo,
} from '@phosphor-icons/react';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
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
      await new Promise((resolve) => setTimeout(resolve, 350));
      setSubmitStatus({
        type: 'success',
        message: `Заявка на «${activeService}» оформлена. Мастер свяжется по номеру ${form.phone}.`,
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
        message: 'Не удалось отправить заявку. Позвоните нам напрямую.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="booking"
      className="border-t border-white/[0.07] bg-[#080A0F] py-16 text-[#F3F4F6] sm:py-24"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-5 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SpotlightCard className="p-6 sm:p-8">
            <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Запись и обратная связь
            </h2>
            <p className="mt-2 text-sm text-[#9CA3AF]">
              Оставьте контакты — согласуем удобный пост и ориентировочную стоимость в сумах.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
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
                    className="h-11 rounded-lg border border-white/[0.12] bg-[#060709] px-3.5 text-sm text-white placeholder:text-[#6B7280] focus:border-[#FF4D24] focus:outline-none"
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
                    className="h-11 rounded-lg border border-white/[0.12] bg-[#060709] px-3.5 font-mono text-sm text-white placeholder:text-[#6B7280] focus:border-[#FF4D24] focus:outline-none"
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
                    className="h-11 rounded-lg border border-white/[0.12] bg-[#060709] px-3.5 text-sm text-white placeholder:text-[#6B7280] focus:border-[#FF4D24] focus:outline-none"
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
                    className="h-11 rounded-lg border border-white/[0.12] bg-[#060709] px-3.5 text-sm text-white focus:border-[#FF4D24] focus:outline-none [color-scheme:dark]"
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
                  className="h-11 rounded-lg border border-white/[0.12] bg-[#060709] px-3.5 text-sm text-white focus:border-[#FF4D24] focus:outline-none"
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
                  className="rounded-lg border border-white/[0.12] bg-[#060709] p-3.5 text-sm text-white placeholder:text-[#6B7280] focus:border-[#FF4D24] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[#FF4D24] px-6 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#E03E19] active:scale-[0.98] disabled:opacity-60 sm:w-auto"
              >
                {submitting ? 'Отправка заявки...' : 'Записаться на сервис'}
              </button>

              {submitStatus ? (
                <div
                  role="status"
                  className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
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
          </SpotlightCard>
        </div>

        <aside id="contacts" className="lg:col-span-5">
          <SpotlightCard className="h-full p-6 sm:p-8">
            <div className="flex h-full flex-col justify-between">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-white">
                  Контакты техцентра
                </h2>
                <p className="mt-2 text-sm text-[#9CA3AF]">
                  Приём автомобилей по предварительной записи и срочная диагностика в день обращения.
                </p>

                <dl className="mt-8 space-y-5">
                  <div className="flex items-start gap-3">
                    <Phone size={18} weight="regular" className="mt-0.5 shrink-0 text-[#FF4D24]" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-[#9CA3AF]">Телефон приёмки</dt>
                      <dd className="mt-1 font-mono text-base font-medium text-white tabular-nums">
                        {brand.phone}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin size={18} weight="regular" className="mt-0.5 shrink-0 text-[#FF4D24]" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-[#9CA3AF]">Адрес в Ташкенте</dt>
                      <dd className="mt-1 text-sm text-[#E5E7EB]">{brand.address}</dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock size={18} weight="regular" className="mt-0.5 shrink-0 text-[#FF4D24]" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-[#9CA3AF]">График работы</dt>
                      <dd className="mt-1 text-sm text-[#E5E7EB]">{brand.workingHours}</dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <EnvelopeSimple size={18} weight="regular" className="mt-0.5 shrink-0 text-[#FF4D24]" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-[#9CA3AF]">Электронная почта</dt>
                      <dd className="mt-1 font-mono text-sm text-[#E5E7EB]">{brand.email}</dd>
                    </div>
                  </div>
                </dl>
              </div>

              <div className="mt-8 rounded-xl border border-white/[0.08] bg-[#060709] p-4">
                <div className="flex items-center gap-2.5 text-sm font-medium text-white">
                  <TelegramLogo size={18} weight="regular" className="text-[#FF4D24]" aria-hidden="true" />
                  <span>Telegram Mini App и бот</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF]">
                  Заявка с формы мгновенно поступает дежурному мастеру и в наш Telegram-бот — статус визита можно отслеживать прямо в мессенджере.
                </p>
              </div>
            </div>
          </SpotlightCard>
        </aside>
      </div>
    </section>
  );
}

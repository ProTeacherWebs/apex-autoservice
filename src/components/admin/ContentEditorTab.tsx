'use client';

import { useEffect, useState } from 'react';
import { CheckCircle, Plus, Trash, WarningCircle } from '@phosphor-icons/react';
import { formatUzPhoneInput, formatUzs } from '@/lib/format';
import type { ServiceCategory, SiteContent } from '@/lib/types';

const SERVICE_CATEGORIES: ServiceCategory[] = [
  'Диагностика',
  'Двигатель и ТО',
  'Подвеска и тормоза',
  'Детейлинг',
];

export function ContentEditorTab() {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/content');
        if (!res.ok) throw new Error('Failed');
        const data = (await res.json()) as SiteContent;
        if (active) setContent(data);
      } catch {
        if (active) {
          setStatus({ type: 'error', message: 'Не удалось загрузить контент сайта' });
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async () => {
    if (!content || saving) return;
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch('/api/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content),
      });
      const payload = (await res.json()) as SiteContent & { error?: string };
      if (!res.ok) {
        setStatus({
          type: 'error',
          message: payload.error || 'Проверьте корректность полей (включая телефон +998)',
        });
        return;
      }
      setContent(payload);
      setStatus({
        type: 'success',
        message: 'Контент сайта сохранён в базе данных и сразу обновлён на главной странице.',
      });
    } catch {
      setStatus({ type: 'error', message: 'Сбой соединения при сохранении' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-36 animate-pulse rounded-xl bg-[#12141A]" />
        <div className="h-56 animate-pulse rounded-xl bg-[#12141A]" />
      </div>
    );
  }

  if (!content) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
        Не удалось загрузить данные контента.
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">Редактирование контента сайта</h2>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            Все изменения сохраняются в Neon Postgres и сразу отображаются на главной странице.
          </p>
        </div>

        <button
          type="button"
          data-testid="save-content-btn"
          disabled={saving}
          onClick={() => void handleSave()}
          className="inline-flex h-10 items-center justify-center rounded-lg bg-[#F04A1D] px-5 text-sm font-semibold text-white transition-[background-color,transform] hover:bg-[#D93E14] active:scale-[0.98] disabled:opacity-50"
        >
          {saving ? 'Сохранение...' : 'Сохранить контент'}
        </button>
      </div>

      {status ? (
        <div
          role="status"
          data-testid="content-save-status"
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            status.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
              : 'border-red-500/30 bg-red-500/10 text-red-200'
          }`}
        >
          {status.type === 'success' ? (
            <CheckCircle size={18} weight="regular" />
          ) : (
            <WarningCircle size={18} weight="regular" />
          )}
          <span>{status.message}</span>
        </div>
      ) : null}

      {/* Brand & Contacts */}
      <section className="rounded-xl border border-white/10 bg-[#12141A] p-6">
        <h3 className="text-base font-semibold text-white">Бренд, контакты (+998) и посты</h3>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[#D1D5DB]">Название сервиса</label>
            <input
              type="text"
              value={content.brand.name}
              onChange={(e) =>
                setContent({
                  ...content,
                  brand: { ...content.brand, name: e.target.value },
                })
              }
              className="h-10 rounded-lg border border-white/15 bg-[#090A0D] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[#D1D5DB]">Телефон (+998)</label>
            <input
              type="text"
              value={content.brand.phone}
              onChange={(e) =>
                setContent({
                  ...content,
                  brand: { ...content.brand, phone: formatUzPhoneInput(e.target.value) },
                })
              }
              className="h-10 rounded-lg border border-white/15 bg-[#090A0D] px-3 font-mono text-sm text-white focus:border-[#F04A1D] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[#D1D5DB]">Email</label>
            <input
              type="email"
              value={content.brand.email}
              onChange={(e) =>
                setContent({
                  ...content,
                  brand: { ...content.brand, email: e.target.value },
                })
              }
              className="h-10 rounded-lg border border-white/15 bg-[#090A0D] px-3 font-mono text-sm text-white focus:border-[#F04A1D] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="text-xs font-medium text-[#D1D5DB]">Адрес в Ташкенте</label>
            <input
              type="text"
              value={content.brand.address}
              onChange={(e) =>
                setContent({
                  ...content,
                  brand: { ...content.brand, address: e.target.value },
                })
              }
              className="h-10 rounded-lg border border-white/15 bg-[#090A0D] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[#D1D5DB]">График работы</label>
            <input
              type="text"
              value={content.brand.workingHours}
              onChange={(e) =>
                setContent({
                  ...content,
                  brand: { ...content.brand, workingHours: e.target.value },
                })
              }
              className="h-10 rounded-lg border border-white/15 bg-[#090A0D] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[#D1D5DB]">Свободные посты сейчас</label>
            <input
              type="number"
              min={0}
              max={50}
              value={content.brand.freeBays}
              onChange={(e) =>
                setContent({
                  ...content,
                  brand: { ...content.brand, freeBays: Number(e.target.value) || 0 },
                })
              }
              className="h-10 rounded-lg border border-white/15 bg-[#090A0D] px-3 font-mono text-sm text-white focus:border-[#F04A1D] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[#D1D5DB]">Всего постов в цехе</label>
            <input
              type="number"
              min={1}
              max={50}
              value={content.brand.totalBays}
              onChange={(e) =>
                setContent({
                  ...content,
                  brand: { ...content.brand, totalBays: Math.max(1, Number(e.target.value) || 1) },
                })
              }
              className="h-10 rounded-lg border border-white/15 bg-[#090A0D] px-3 font-mono text-sm text-white focus:border-[#F04A1D] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Hero Section */}
      <section className="rounded-xl border border-white/10 bg-[#12141A] p-6">
        <h3 className="text-base font-semibold text-white">Главный экран (Hero)</h3>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[#D1D5DB]">Надзаголовок (eyebrow)</label>
            <input
              type="text"
              value={content.hero.eyebrow}
              onChange={(e) =>
                setContent({
                  ...content,
                  hero: { ...content.hero, eyebrow: e.target.value },
                })
              }
              className="h-10 rounded-lg border border-white/15 bg-[#090A0D] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[#D1D5DB]">Главный заголовок (H1)</label>
            <input
              data-testid="hero-headline-input"
              type="text"
              value={content.hero.headline}
              onChange={(e) =>
                setContent({
                  ...content,
                  hero: { ...content.hero, headline: e.target.value },
                })
              }
              className="h-10 rounded-lg border border-white/15 bg-[#090A0D] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="text-xs font-medium text-[#D1D5DB]">Подзаголовок</label>
            <textarea
              rows={2}
              value={content.hero.subtext}
              onChange={(e) =>
                setContent({
                  ...content,
                  hero: { ...content.hero, subtext: e.target.value },
                })
              }
              className="rounded-lg border border-white/15 bg-[#090A0D] p-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[#D1D5DB]">Основная кнопка</label>
            <input
              type="text"
              value={content.hero.primaryCta}
              onChange={(e) =>
                setContent({
                  ...content,
                  hero: { ...content.hero, primaryCta: e.target.value },
                })
              }
              className="h-10 rounded-lg border border-white/15 bg-[#090A0D] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[#D1D5DB]">Вторая кнопка</label>
            <input
              type="text"
              value={content.hero.secondaryCta}
              onChange={(e) =>
                setContent({
                  ...content,
                  hero: { ...content.hero, secondaryCta: e.target.value },
                })
              }
              className="h-10 rounded-lg border border-white/15 bg-[#090A0D] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Services in UZS */}
      <section className="rounded-xl border border-white/10 bg-[#12141A] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-white">Услуги и цены (в сумах UZS)</h3>
            <p className="mt-1 text-xs text-[#9CA3AF]">
              AI-ассистент использует этот прайс при ответе на новые вопросы клиентов.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setContent({
                ...content,
                services: [
                  ...content.services,
                  {
                    id: `srv-${Date.now()}`,
                    title: 'Новая услуга автосервиса',
                    category: 'Диагностика',
                    priceFromUzs: 400000,
                    duration: '60 мин',
                    summary: 'Описание регламента работы и результата проверки.',
                  },
                ],
              })
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#090A0D] px-3 text-xs font-medium text-white hover:border-[#F04A1D]"
          >
            <Plus size={14} weight="bold" />
            <span>Добавить услугу</span>
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {content.services.map((srv, idx) => (
            <div
              key={srv.id}
              className="rounded-xl border border-white/10 bg-[#090A0D] p-4"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs text-[#9CA3AF]">Название услуги</label>
                  <input
                    type="text"
                    value={srv.title}
                    onChange={(e) => {
                      const next = [...content.services];
                      next[idx] = { ...srv, title: e.target.value };
                      setContent({ ...content, services: next });
                    }}
                    className="h-9 rounded-lg border border-white/15 bg-[#12141A] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-[#9CA3AF]">Категория</label>
                  <select
                    value={srv.category}
                    onChange={(e) => {
                      const next = [...content.services];
                      next[idx] = { ...srv, category: e.target.value as ServiceCategory };
                      setContent({ ...content, services: next });
                    }}
                    className="h-9 rounded-lg border border-white/15 bg-[#12141A] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
                  >
                    {SERVICE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-[#9CA3AF]">
                    Цена от ({formatUzs(srv.priceFromUzs)})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={10000}
                    value={srv.priceFromUzs}
                    onChange={(e) => {
                      const next = [...content.services];
                      next[idx] = {
                        ...srv,
                        priceFromUzs: Math.max(0, Number(e.target.value) || 0),
                      };
                      setContent({ ...content, services: next });
                    }}
                    className="h-9 rounded-lg border border-white/15 bg-[#12141A] px-3 font-mono text-sm text-white focus:border-[#F04A1D] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-[#9CA3AF]">Длительность</label>
                  <input
                    type="text"
                    value={srv.duration}
                    onChange={(e) => {
                      const next = [...content.services];
                      next[idx] = { ...srv, duration: e.target.value };
                      setContent({ ...content, services: next });
                    }}
                    className="h-9 rounded-lg border border-white/15 bg-[#12141A] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs text-[#9CA3AF]">Краткое описание</label>
                  <input
                    type="text"
                    value={srv.summary}
                    onChange={(e) => {
                      const next = [...content.services];
                      next[idx] = { ...srv, summary: e.target.value };
                      setContent({ ...content, services: next });
                    }}
                    className="h-9 rounded-lg border border-white/15 bg-[#12141A] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
                  />
                </div>

                <div className="flex items-end justify-end">
                  <button
                    type="button"
                    disabled={content.services.length <= 1}
                    onClick={() =>
                      setContent({
                        ...content,
                        services: content.services.filter((s) => s.id !== srv.id),
                      })
                    }
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 px-3 text-xs text-[#9CA3AF] hover:border-red-500/40 hover:text-red-300 disabled:opacity-40"
                  >
                    <Trash size={14} />
                    <span>Удалить</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Metrics */}
      <section className="rounded-xl border border-white/10 bg-[#12141A] p-6">
        <h3 className="text-base font-semibold text-white">Ключевые метрики цеха</h3>
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {content.stats.map((stat, idx) => (
            <div
              key={stat.id}
              className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#090A0D] p-4"
            >
              <div className="flex flex-col gap-1">
                <label className="text-xs text-[#9CA3AF]">Число</label>
                <input
                  type="number"
                  value={stat.value}
                  onChange={(e) => {
                    const next = [...content.stats];
                    next[idx] = { ...stat, value: Number(e.target.value) || 0 };
                    setContent({ ...content, stats: next });
                  }}
                  className="h-9 rounded-lg border border-white/15 bg-[#12141A] px-3 font-mono text-sm text-white focus:border-[#F04A1D] focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-[#9CA3AF]">Суффикс</label>
                <input
                  type="text"
                  value={stat.suffix}
                  onChange={(e) => {
                    const next = [...content.stats];
                    next[idx] = { ...stat, suffix: e.target.value };
                    setContent({ ...content, stats: next });
                  }}
                  className="h-9 rounded-lg border border-white/15 bg-[#12141A] px-3 font-mono text-sm text-white focus:border-[#F04A1D] focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-[#9CA3AF]">Заголовок</label>
                <input
                  type="text"
                  value={stat.label}
                  onChange={(e) => {
                    const next = [...content.stats];
                    next[idx] = { ...stat, label: e.target.value };
                    setContent({ ...content, stats: next });
                  }}
                  className="h-9 rounded-lg border border-white/15 bg-[#12141A] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-[#9CA3AF]">Пояснение</label>
                <input
                  type="text"
                  value={stat.detail}
                  onChange={(e) => {
                    const next = [...content.stats];
                    next[idx] = { ...stat, detail: e.target.value };
                    setContent({ ...content, stats: next });
                  }}
                  className="h-9 rounded-lg border border-white/15 bg-[#12141A] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section className="rounded-xl border border-white/10 bg-[#12141A] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-white">Отзывы клиентов</h3>
          <button
            type="button"
            onClick={() =>
              setContent({
                ...content,
                reviews: [
                  ...content.reviews,
                  {
                    id: `rev-${Date.now()}`,
                    author: 'Имя клиента',
                    car: 'Автомобиль',
                    rating: 5,
                    text: 'Текст отзыва после обслуживания.',
                    serviceDone: 'Плановое ТО',
                    date: 'Декабрь 2026',
                  },
                ],
              })
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#090A0D] px-3 text-xs font-medium text-white hover:border-[#F04A1D]"
          >
            <Plus size={14} weight="bold" />
            <span>Добавить отзыв</span>
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {content.reviews.map((rev, idx) => (
            <div
              key={rev.id}
              className="grid grid-cols-1 gap-3 rounded-xl border border-white/10 bg-[#090A0D] p-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              <div className="flex flex-col gap-1">
                <label className="text-xs text-[#9CA3AF]">Автор</label>
                <input
                  type="text"
                  value={rev.author}
                  onChange={(e) => {
                    const next = [...content.reviews];
                    next[idx] = { ...rev, author: e.target.value };
                    setContent({ ...content, reviews: next });
                  }}
                  className="h-9 rounded-lg border border-white/15 bg-[#12141A] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs text-[#9CA3AF]">Автомобиль</label>
                <input
                  type="text"
                  value={rev.car}
                  onChange={(e) => {
                    const next = [...content.reviews];
                    next[idx] = { ...rev, car: e.target.value };
                    setContent({ ...content, reviews: next });
                  }}
                  className="h-9 rounded-lg border border-white/15 bg-[#12141A] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs text-[#9CA3AF]">Выполненная работа</label>
                <input
                  type="text"
                  value={rev.serviceDone}
                  onChange={(e) => {
                    const next = [...content.reviews];
                    next[idx] = { ...rev, serviceDone: e.target.value };
                    setContent({ ...content, reviews: next });
                  }}
                  className="h-9 rounded-lg border border-white/15 bg-[#12141A] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs text-[#9CA3AF]">Дата</label>
                <input
                  type="text"
                  value={rev.date}
                  onChange={(e) => {
                    const next = [...content.reviews];
                    next[idx] = { ...rev, date: e.target.value };
                    setContent({ ...content, reviews: next });
                  }}
                  className="h-9 rounded-lg border border-white/15 bg-[#12141A] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1 sm:col-span-2 lg:col-span-3">
                <label className="text-xs text-[#9CA3AF]">Текст отзыва</label>
                <input
                  type="text"
                  value={rev.text}
                  onChange={(e) => {
                    const next = [...content.reviews];
                    next[idx] = { ...rev, text: e.target.value };
                    setContent({ ...content, reviews: next });
                  }}
                  className="h-9 rounded-lg border border-white/15 bg-[#12141A] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
                />
              </div>

              <div className="flex items-end justify-end">
                <button
                  type="button"
                  disabled={content.reviews.length <= 1}
                  onClick={() =>
                    setContent({
                      ...content,
                      reviews: content.reviews.filter((r) => r.id !== rev.id),
                    })
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 px-3 text-xs text-[#9CA3AF] hover:border-red-500/40 hover:text-red-300 disabled:opacity-40"
                >
                  <Trash size={14} />
                  <span>Удалить</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  ChatTeardropDots,
  Check,
  CheckCircle,
  Clock,
  Database,
  PaperPlaneTilt,
  PencilSimple,
  Sparkle,
  TelegramLogo,
  Trash,
  Wrench,
} from '@phosphor-icons/react';
import { formatUzPhoneInput, formatUzs, isValidUzPhone } from '@/lib/format';
import type { ChatMessage, ServiceCategory, SiteContent } from '@/lib/types';
import { useTelegramWebApp } from './TelegramProvider';

interface TelegramMiniAppClientProps {
  initialContent: SiteContent;
}

type MiniTab = 'services' | 'booking' | 'chat';

const CATEGORIES: Array<'Все' | ServiceCategory> = [
  'Все',
  'Диагностика',
  'Двигатель и ТО',
  'Подвеска и тормоза',
  'Детейлинг',
];

const TG_CHAT_STORAGE_KEY = 'apex_tg_chat_session_id';

function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return '';
  let existing = window.localStorage.getItem(TG_CHAT_STORAGE_KEY);
  if (!existing) {
    const idPart =
      typeof window.crypto?.randomUUID === 'function'
        ? window.crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    existing = `tg-sess-${idPart}`;
    window.localStorage.setItem(TG_CHAT_STORAGE_KEY, existing);
  }
  return existing;
}

export function TelegramMiniAppClient({
  initialContent,
}: TelegramMiniAppClientProps) {
  const { isTelegram, user, triggerHaptic } = useTelegramWebApp();
  const [tab, setTab] = useState<MiniTab>('services');
  const [category, setCategory] = useState<'Все' | ServiceCategory>('Все');

  // Booking form state
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [carModel, setCarModel] = useState('');
  const [serviceTitle, setServiceTitle] = useState(
    initialContent.services[0]?.title ?? ''
  );
  const [preferredDate, setPreferredDate] = useState('');
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Chat state
  const [sessionId, setSessionId] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatSending, setChatSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  useEffect(() => {
    let active = true;
    const init = async () => {
      const sid = getOrCreateSessionId();
      if (!sid || !active) return;
      setSessionId(sid);
      try {
        const res = await fetch(`/api/chat/messages?sessionId=${encodeURIComponent(sid)}`);
        if (!res.ok) return;
        const data = (await res.json()) as { messages?: ChatMessage[] };
        if (active && Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      } catch {
        // Silent initial load
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, []);

  const effectiveCustomerName = customerName || user?.first_name || '';

  const filteredServices =
    category === 'Все'
      ? initialContent.services
      : initialContent.services.filter((s) => s.category === category);

  const handleSelectService = (title: string) => {
    triggerHaptic('light');
    setServiceTitle(title);
    setTab('booking');
  };

  const handleBookingSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const nameToSend = effectiveCustomerName.trim();
    if (nameToSend.length < 2) {
      setFormError('Введите ваше имя');
      triggerHaptic('error');
      return;
    }
    if (!isValidUzPhone(phone)) {
      setFormError('Введите номер в формате +998 (XX) XXX-XX-XX');
      triggerHaptic('error');
      return;
    }
    if (carModel.trim().length < 2) {
      setFormError('Укажите марку и модель автомобиля');
      triggerHaptic('error');
      return;
    }
    if (!preferredDate) {
      setFormError('Выберите дату визита');
      triggerHaptic('error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: nameToSend,
          phone: phone.trim(),
          carModel: carModel.trim(),
          serviceTitle,
          preferredDate,
          comment: comment.trim(),
          source: 'telegram_mini_app',
          telegramUserId: user?.id ? String(user.id) : undefined,
          telegramUsername: user?.username,
        }),
      });
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFormError(payload.error || 'Не удалось оформить заявку');
        triggerHaptic('error');
        return;
      }

      triggerHaptic('success');
      setFormSuccess(
        `Заявка на «${serviceTitle}» принята. Мастер свяжется по номеру ${phone}.`
      );
      setPhone('+998 ');
      setCarModel('');
      setPreferredDate('');
      setComment('');
    } catch {
      setFormError('Сбой соединения. Попробуйте ещё раз.');
      triggerHaptic('error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChatSend = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = chatInput.trim();
    if (!q || chatSending) return;

    const sid = sessionId || getOrCreateSessionId();
    if (!sid) return;
    if (!sessionId) setSessionId(sid);

    setChatInput('');
    setChatError(null);
    setChatSending(true);
    triggerHaptic('light');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: sid, question: q }),
      });
      const payload = (await res.json()) as {
        userMessage?: ChatMessage;
        assistantMessage?: ChatMessage;
        error?: string;
      };
      if (!res.ok || !payload.userMessage || !payload.assistantMessage) {
        setChatError(payload.error || 'Не удалось получить ответ');
        setChatInput(q);
        return;
      }
      setMessages((prev) => [
        ...prev,
        payload.userMessage as ChatMessage,
        payload.assistantMessage as ChatMessage,
      ]);
    } catch {
      setChatError('Сбой соединения с сервером');
      setChatInput(q);
    } finally {
      setChatSending(false);
    }
  };

  const saveEdit = async (id: string) => {
    const trimmed = editDraft.trim();
    if (!trimmed) return;
    try {
      const res = await fetch(`/api/chat/messages/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, content: trimmed }),
      });
      const payload = (await res.json()) as { message?: ChatMessage };
      if (res.ok && payload.message) {
        setMessages((prev) =>
          prev.map((m) => (m.id === id ? (payload.message as ChatMessage) : m))
        );
        setEditingId(null);
      }
    } catch {
      setChatError('Не удалось сохранить правку');
    }
  };

  const deleteMessage = async (id: string) => {
    try {
      const res = await fetch(
        `/api/chat/messages/${encodeURIComponent(id)}?sessionId=${encodeURIComponent(sessionId)}`,
        { method: 'DELETE' }
      );
      if (res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== id));
      }
    } catch {
      setChatError('Не удалось удалить сообщение');
    }
  };

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-lg flex-col bg-[#090A0D] pb-24 text-[#F5F6F8]">
      {/* Compact Header */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#090A0D]/95 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-[#12141A] text-[#F04A1D]">
              <Wrench size={16} weight="regular" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-sm font-semibold text-white">
                {initialContent.brand.name}
              </h1>
              <p className="font-mono text-[11px] text-[#9CA3AF]">
                Свободно {initialContent.brand.freeBays} из {initialContent.brand.totalBays} постов
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#12141A] px-2.5 py-1 font-mono text-[11px] text-[#D1D5DB]">
            <TelegramLogo size={13} className="text-[#F04A1D]" aria-hidden="true" />
            <span>
              {isTelegram && user
                ? user.username
                  ? `@${user.username}`
                  : user.first_name
                : 'Mini App'}
            </span>
          </span>
        </div>
      </header>

      <main className="flex-1 px-4 py-5">
        {tab === 'services' ? (
          <section className="space-y-4">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                    category === cat
                      ? 'border-[#F04A1D] bg-[#F04A1D] text-white'
                      : 'border-white/10 bg-[#12141A] text-[#9CA3AF]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {filteredServices.map((srv) => (
                <article
                  key={srv.id}
                  className="rounded-xl border border-white/10 bg-[#12141A] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-[#9CA3AF]">
                      {srv.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[#9CA3AF]">
                      <Clock size={12} aria-hidden="true" />
                      {srv.duration}
                    </span>
                  </div>
                  <h2 className="mt-2 text-base font-semibold text-white">{srv.title}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF]">
                    {srv.summary}
                  </p>
                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                    <span className="font-mono text-sm font-semibold text-white tabular-nums">
                      от {formatUzs(srv.priceFromUzs)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSelectService(srv.title)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#F04A1D] px-3.5 text-xs font-semibold text-white active:scale-[0.98]"
                    >
                      <span>Записаться</span>
                      <ArrowRight size={13} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {tab === 'booking' ? (
          <section className="rounded-xl border border-white/10 bg-[#12141A] p-5">
            <h2 className="text-lg font-semibold text-white">Запись в сервис</h2>
            <p className="mt-1 text-xs text-[#9CA3AF]">
              Заявка сразу попадёт к мастеру и в наш Telegram-бот.
            </p>

            <form onSubmit={handleBookingSubmit} className="mt-5 space-y-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="tg-name" className="text-xs font-medium text-[#D1D5DB]">
                  Ваше имя
                </label>
                <input
                  id="tg-name"
                  data-testid="tg-booking-name"
                  type="text"
                  value={effectiveCustomerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Например, Тимур"
                  className="h-10 rounded-lg border border-white/15 bg-[#090A0D] px-3 text-sm text-white placeholder:text-[#6B7280] focus:border-[#F04A1D] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="tg-phone" className="text-xs font-medium text-[#D1D5DB]">
                  Телефон (+998)
                </label>
                <input
                  id="tg-phone"
                  data-testid="tg-booking-phone"
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(formatUzPhoneInput(e.target.value))}
                  placeholder="+998 (90) 123-45-67"
                  className="h-10 rounded-lg border border-white/15 bg-[#090A0D] px-3 font-mono text-sm text-white focus:border-[#F04A1D] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="tg-car" className="text-xs font-medium text-[#D1D5DB]">
                  Марка и модель авто
                </label>
                <input
                  id="tg-car"
                  data-testid="tg-booking-car"
                  type="text"
                  value={carModel}
                  onChange={(e) => setCarModel(e.target.value)}
                  placeholder="BYD Song Plus / Chevrolet Cobalt"
                  className="h-10 rounded-lg border border-white/15 bg-[#090A0D] px-3 text-sm text-white placeholder:text-[#6B7280] focus:border-[#F04A1D] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="tg-service" className="text-xs font-medium text-[#D1D5DB]">
                  Услуга
                </label>
                <select
                  id="tg-service"
                  value={serviceTitle}
                  onChange={(e) => setServiceTitle(e.target.value)}
                  className="h-10 rounded-lg border border-white/15 bg-[#090A0D] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
                >
                  {initialContent.services.map((s) => (
                    <option key={s.id} value={s.title}>
                      {s.title} — от {formatUzs(s.priceFromUzs)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="tg-date" className="text-xs font-medium text-[#D1D5DB]">
                  Желаемая дата
                </label>
                <input
                  id="tg-date"
                  data-testid="tg-booking-date"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="h-10 rounded-lg border border-white/15 bg-[#090A0D] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none [color-scheme:dark]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="tg-comment" className="text-xs font-medium text-[#D1D5DB]">
                  Комментарий
                </label>
                <textarea
                  id="tg-comment"
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Укажите симптомы или удобное время"
                  className="rounded-lg border border-white/15 bg-[#090A0D] p-3 text-sm text-white placeholder:text-[#6B7280] focus:border-[#F04A1D] focus:outline-none"
                />
              </div>

              {formError ? (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
                  {formError}
                </div>
              ) : null}

              {formSuccess ? (
                <div
                  data-testid="tg-booking-success"
                  className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200"
                >
                  <CheckCircle size={16} className="mt-0.5 shrink-0" />
                  <span>{formSuccess}</span>
                </div>
              ) : null}

              <button
                type="submit"
                data-testid="tg-booking-submit"
                disabled={submitting}
                className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#F04A1D] text-sm font-semibold text-white active:scale-[0.98] disabled:opacity-50"
              >
                {submitting ? 'Отправка...' : 'Отправить заявку'}
              </button>
            </form>
          </section>
        ) : null}

        {tab === 'chat' ? (
          <section className="flex min-h-[68dvh] flex-col rounded-xl border border-white/10 bg-[#12141A]">
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.length === 0 ? (
                <p className="rounded-lg border border-white/10 bg-[#090A0D] p-3 text-xs text-[#9CA3AF]">
                  Спросите о ремонте, диагностике или стоимости в сумах.
                </p>
              ) : null}

              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                const isEditing = editingId === msg.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        isUser
                          ? 'bg-[#F04A1D] text-white'
                          : 'border border-white/10 bg-[#090A0D] text-[#F5F6F8]'
                      }`}
                    >
                      {isEditing ? (
                        <div className="space-y-2">
                          <textarea
                            rows={2}
                            value={editDraft}
                            onChange={(e) => setEditDraft(e.target.value)}
                            className="w-full min-w-[200px] rounded bg-[#12141A] p-2 text-xs text-white"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="text-[11px] text-[#D1D5DB]"
                            >
                              Отмена
                            </button>
                            <button
                              type="button"
                              onClick={() => void saveEdit(msg.id)}
                              className="inline-flex items-center gap-1 rounded bg-[#12141A] px-2 py-1 text-[11px]"
                            >
                              <Check size={11} />
                              <span>Сохранить</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      )}
                    </div>

                    <div className="mt-1 flex items-center gap-2 px-1 text-[10px] text-[#9CA3AF]">
                      {!isUser ? (
                        <span className="inline-flex items-center gap-1 font-mono">
                          {msg.source === 'kb' || msg.source === 'admin_edited' ? (
                            <Database size={10} className="text-emerald-400" />
                          ) : (
                            <Sparkle size={10} className="text-[#F04A1D]" />
                          )}
                          <span>
                            {msg.source === 'kb'
                              ? 'Из базы сервиса'
                              : msg.source === 'admin_edited'
                              ? 'Уточнено мастером'
                              : 'AI-ассистент'}
                          </span>
                        </span>
                      ) : null}

                      {!isEditing ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label="Редактировать"
                            onClick={() => {
                              setEditingId(msg.id);
                              setEditDraft(msg.content);
                            }}
                            className="p-1 hover:text-white"
                          >
                            <PencilSimple size={11} />
                          </button>
                          <button
                            type="button"
                            aria-label="Удалить"
                            onClick={() => void deleteMessage(msg.id)}
                            className="p-1 hover:text-red-300"
                          >
                            <Trash size={11} />
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })}

              {chatSending ? (
                <div className="rounded-lg border border-white/10 bg-[#090A0D] p-3 font-mono text-[11px] text-[#9CA3AF]">
                  Анализирую запрос...
                </div>
              ) : null}

              {chatError ? (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-200">
                  {chatError}
                </div>
              ) : null}
            </div>

            <form
              onSubmit={handleChatSend}
              className="flex items-center gap-2 border-t border-white/10 p-3"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Задайте вопрос по ремонту..."
                className="h-10 flex-1 rounded-lg border border-white/12 bg-[#090A0D] px-3 text-xs text-white placeholder:text-[#6B7280] focus:border-[#F04A1D] focus:outline-none"
              />
              <button
                type="submit"
                disabled={chatSending || !chatInput.trim()}
                aria-label="Отправить"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#F04A1D] text-white disabled:opacity-50"
              >
                <PaperPlaneTilt size={16} />
              </button>
            </form>
          </section>
        ) : null}
      </main>

      {/* Bottom Mini App Navigation */}
      <nav
        aria-label="Навигация Mini App"
        className="fixed inset-x-0 bottom-0 z-30 mx-auto grid max-w-lg grid-cols-3 border-t border-white/10 bg-[#090A0D]/95 backdrop-blur-md"
      >
        <button
          type="button"
          data-testid="tg-tab-services"
          onClick={() => setTab('services')}
          className={`flex flex-col items-center gap-1 py-3 text-[11px] font-medium ${
            tab === 'services' ? 'text-[#F04A1D]' : 'text-[#9CA3AF]'
          }`}
        >
          <Wrench size={18} />
          <span>Услуги</span>
        </button>

        <button
          type="button"
          data-testid="tg-tab-booking"
          onClick={() => setTab('booking')}
          className={`flex flex-col items-center gap-1 py-3 text-[11px] font-medium ${
            tab === 'booking' ? 'text-[#F04A1D]' : 'text-[#9CA3AF]'
          }`}
        >
          <CalendarCheck size={18} />
          <span>Запись</span>
        </button>

        <button
          type="button"
          data-testid="tg-tab-chat"
          onClick={() => setTab('chat')}
          className={`flex flex-col items-center gap-1 py-3 text-[11px] font-medium ${
            tab === 'chat' ? 'text-[#F04A1D]' : 'text-[#9CA3AF]'
          }`}
        >
          <ChatTeardropDots size={18} />
          <span>Ассистент</span>
        </button>
      </nav>
    </div>
  );
}

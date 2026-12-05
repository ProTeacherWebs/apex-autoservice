'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ChatTeardropDots,
  Check,
  Database,
  PaperPlaneTilt,
  PencilSimple,
  Sparkle,
  Trash,
  X,
} from '@phosphor-icons/react';
import { MOTION_DUR_FAST, MOTION_EASE_OUT_EXPO } from '@/lib/motion';
import type { ChatMessage } from '@/lib/types';

interface FloatingAssistantProps {
  brandName: string;
}

const STORAGE_KEY = 'apex_chat_session_id';

const QUICK_PROMPTS = [
  'Сколько стоит замена масла?',
  'Обслуживаете ли гибриды BYD?',
  'Какая гарантия на работы?',
];

function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return '';
  let existing = window.localStorage.getItem(STORAGE_KEY);
  if (!existing) {
    const idPart =
      typeof window.crypto?.randomUUID === 'function'
        ? window.crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    existing = `sess-${idPart}`;
    window.localStorage.setItem(STORAGE_KEY, existing);
  }
  return existing;
}

function getSourceMeta(source: ChatMessage['source']): {
  label: string;
  isKb: boolean;
} {
  switch (source) {
    case 'kb':
      return { label: 'Из базы сервиса', isKb: true };
    case 'ai':
      return { label: 'AI-ассистент · сохранено в базу', isKb: false };
    case 'admin_edited':
      return { label: 'Уточнено мастером', isKb: true };
    default:
      return { label: '', isKb: false };
  }
}

export function FloatingAssistant({ brandName }: FloatingAssistantProps) {
  const prefersReduced = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    const init = async () => {
      const sid = getOrCreateSessionId();
      if (!sid || !active) return;
      setSessionId(sid);
      setHistoryLoading(true);
      try {
        const res = await fetch(`/api/chat/messages?sessionId=${encodeURIComponent(sid)}`);
        if (!res.ok) return;
        const data = (await res.json()) as { messages?: ChatMessage[] };
        if (active && Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      } catch {
        // Silent fail on initial load; user can still send messages
      } finally {
        if (active) setHistoryLoading(false);
      }
    };

    void init();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      listEndRef.current?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  }, [isOpen, messages.length, sending, prefersReduced]);

  const sendQuestion = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question || sending) return;

    const sid = sessionId || getOrCreateSessionId();
    if (!sid) return;
    if (!sessionId) setSessionId(sid);

    setError(null);
    setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: sid, question }),
      });
      const payload = (await res.json()) as {
        userMessage?: ChatMessage;
        assistantMessage?: ChatMessage;
        error?: string;
      };

      if (!res.ok || !payload.userMessage || !payload.assistantMessage) {
        setError(payload.error || 'Не удалось получить ответ. Попробуйте ещё раз.');
        setInput(question);
        return;
      }

      setMessages((prev) => [
        ...prev,
        payload.userMessage as ChatMessage,
        payload.assistantMessage as ChatMessage,
      ]);
    } catch {
      setError('Сбой соединения с сервером. Проверьте сеть.');
      setInput(question);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const startEdit = (msg: ChatMessage) => {
    setEditingId(msg.id);
    setEditDraft(msg.content);
    setError(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditDraft('');
  };

  const saveEdit = async (id: string) => {
    const trimmed = editDraft.trim();
    if (!trimmed || savingEdit) return;

    setSavingEdit(true);
    setError(null);
    try {
      const res = await fetch(`/api/chat/messages/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, content: trimmed }),
      });
      const payload = (await res.json()) as { message?: ChatMessage; error?: string };
      if (!res.ok || !payload.message) {
        setError(payload.error || 'Не удалось сохранить изменение');
        return;
      }

      setMessages((prev) =>
        prev.map((m) => (m.id === id ? (payload.message as ChatMessage) : m))
      );
      setEditingId(null);
      setEditDraft('');
    } catch {
      setError('Ошибка сети при редактировании сообщения');
    } finally {
      setSavingEdit(false);
    }
  };

  const deleteMessage = async (id: string) => {
    setError(null);
    try {
      const res = await fetch(
        `/api/chat/messages/${encodeURIComponent(id)}?sessionId=${encodeURIComponent(sessionId)}`,
        { method: 'DELETE' }
      );
      if (!res.ok) {
        const payload = (await res.json()) as { error?: string };
        setError(payload.error || 'Не удалось удалить сообщение');
        return;
      }
      setMessages((prev) => prev.filter((m) => m.id !== id));
      if (editingId === id) {
        cancelEdit();
      }
    } catch {
      setError('Ошибка сети при удалении сообщения');
    }
  };

  return (
    <div className="fixed right-5 bottom-5 z-50">
      <AnimatePresence mode="wait">
        {!isOpen ? (
          <motion.button
            key="assistant-trigger"
            type="button"
            data-testid="assistant-toggle"
            aria-label="Открыть AI-ассистента"
            onClick={() => setIsOpen(true)}
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96 }}
            transition={{ duration: MOTION_DUR_FAST, ease: MOTION_EASE_OUT_EXPO }}
            className="flex h-13 items-center gap-3 rounded-xl border border-white/15 bg-[#090A0D]/95 px-4 text-sm font-semibold text-white shadow-[0_16px_44px_rgba(0,0,0,0.6)] backdrop-blur-md transition-[border-color,transform] duration-150 hover:border-[#F04A1D]/70 active:scale-[0.98]"
          >
            <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-[#F04A1D] text-white">
              <ChatTeardropDots size={18} weight="regular" aria-hidden="true" />
              <span
                className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#090A0D] bg-emerald-400"
                aria-hidden="true"
              />
            </span>
            <span className="hidden sm:inline">AI-консультант</span>
          </motion.button>
        ) : (
          <motion.section
            key="assistant-window"
            data-testid="assistant-panel"
            aria-label="Чат с AI-ассистентом автосервиса"
            initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: MOTION_DUR_FAST, ease: MOTION_EASE_OUT_EXPO }}
            style={{ transformOrigin: 'bottom right' }}
            className="flex h-[560px] max-h-[82dvh] w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-xl border border-white/15 bg-[#090A0D] text-[#F5F6F8] shadow-[0_24px_64px_rgba(0,0,0,0.72)] sm:w-[410px]"
          >
            <header className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#12141A] px-4 py-3.5">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F04A1D] text-white">
                  <Sparkle size={17} weight="regular" aria-hidden="true" />
                </span>
                <div>
                  <div className="text-sm font-semibold text-white">
                    {brandName} · Ассистент
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#9CA3AF]">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                    <span>База знаний + Gemini / Groq</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                data-testid="assistant-close"
                aria-label="Закрыть чат"
                onClick={() => setIsOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#090A0D] text-[#9CA3AF] transition-colors hover:border-white/25 hover:text-white"
              >
                <X size={16} weight="regular" aria-hidden="true" />
              </button>
            </header>

            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
              {historyLoading ? (
                <div className="space-y-3" aria-label="Загрузка истории">
                  <div className="h-12 w-3/4 animate-pulse rounded-lg bg-[#12141A]" />
                  <div className="ml-auto h-10 w-2/3 animate-pulse rounded-lg bg-[#12141A]" />
                </div>
              ) : null}

              {!historyLoading && messages.length === 0 ? (
                <div className="space-y-4">
                  <div className="rounded-lg border border-white/10 bg-[#12141A] p-3.5 text-xs leading-relaxed text-[#D1D5DB]">
                    Спросите о стоимости работ в сумах, гарантии, диагностике или ремонте. Проверенные ответы сразу приходят из базы сервиса, а новые вопросы разбирает AI и сохраняет в систему.
                  </div>

                  <div className="space-y-2">
                    <div className="font-mono text-[11px] text-[#9CA3AF]">
                      Быстрые вопросы
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {QUICK_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => void sendQuestion(prompt)}
                          className="rounded-lg border border-white/12 bg-[#12141A] px-3 py-1.5 text-left text-xs text-[#E5E7EB] transition-colors hover:border-[#F04A1D]/60 hover:text-white"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}

              <AnimatePresence initial={false}>
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  const isEditing = editingId === msg.id;
                  const meta = getSourceMeta(msg.source);

                  return (
                    <motion.div
                      key={msg.id}
                      layout="position"
                      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: MOTION_DUR_FAST, ease: MOTION_EASE_OUT_EXPO }}
                      data-testid="chat-message"
                      data-role={msg.role}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                          isUser
                            ? 'bg-[#F04A1D] text-white'
                            : 'border border-white/12 bg-[#12141A] text-[#F5F6F8]'
                        }`}
                      >
                        {isEditing ? (
                          <div className="space-y-2">
                            <textarea
                              data-testid="edit-message-input"
                              rows={3}
                              value={editDraft}
                              onChange={(e) => setEditDraft(e.target.value)}
                              className="w-full min-w-[220px] rounded-lg border border-white/25 bg-[#090A0D] p-2 text-xs text-white focus:border-[#F04A1D] focus:outline-none"
                            />
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={cancelEdit}
                                className="rounded px-2.5 py-1 text-xs text-[#D1D5DB] hover:bg-black/20"
                              >
                                Отмена
                              </button>
                              <button
                                type="button"
                                data-testid="save-message-btn"
                                disabled={savingEdit}
                                onClick={() => void saveEdit(msg.id)}
                                className="inline-flex items-center gap-1 rounded bg-[#090A0D] px-2.5 py-1 text-xs font-medium text-white hover:bg-black"
                              >
                                <Check size={12} weight="bold" aria-hidden="true" />
                                <span>Сохранить</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                        )}
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-2 px-1">
                        {!isUser && meta.label ? (
                          <span
                            data-testid="message-source"
                            className="inline-flex items-center gap-1 font-mono text-[10px] text-[#9CA3AF]"
                          >
                            {meta.isKb ? (
                              <Database size={11} weight="regular" className="text-emerald-400" aria-hidden="true" />
                            ) : (
                              <Sparkle size={11} weight="regular" className="text-[#F04A1D]" aria-hidden="true" />
                            )}
                            <span>{meta.label}</span>
                          </span>
                        ) : null}

                        {msg.edited ? (
                          <span className="font-mono text-[10px] text-[#6B7280]">
                            изменено
                          </span>
                        ) : null}

                        {!isEditing ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              data-testid="edit-message-btn"
                              aria-label="Редактировать сообщение"
                              onClick={() => startEdit(msg)}
                              className="inline-flex h-6 w-6 items-center justify-center rounded text-[#9CA3AF] opacity-75 transition-colors hover:bg-white/10 hover:text-white hover:opacity-100"
                            >
                              <PencilSimple size={13} weight="regular" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              data-testid="delete-message-btn"
                              aria-label="Удалить сообщение"
                              onClick={() => void deleteMessage(msg.id)}
                              className="inline-flex h-6 w-6 items-center justify-center rounded text-[#9CA3AF] opacity-75 transition-colors hover:bg-red-500/20 hover:text-red-300 hover:opacity-100"
                            >
                              <Trash size={13} weight="regular" aria-hidden="true" />
                            </button>
                          </div>
                        ) : null}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {sending ? (
                <div className="max-w-[82%] space-y-2 rounded-xl border border-white/10 bg-[#12141A] p-3.5">
                  <div className="h-2.5 w-3/4 animate-pulse rounded bg-white/15" />
                  <div className="h-2.5 w-1/2 animate-pulse rounded bg-white/10" />
                  <div className="pt-1 font-mono text-[10px] text-[#9CA3AF]">
                    Анализирую базу сервиса...
                  </div>
                </div>
              ) : null}

              {error ? (
                <div
                  role="alert"
                  className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200"
                >
                  {error}
                </div>
              ) : null}

              <div ref={listEndRef} />
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-white/10 bg-[#12141A] p-3"
            >
              <label htmlFor="assistant-chat-input" className="sr-only">
                Ваш вопрос автосервису
              </label>
              <input
                id="assistant-chat-input"
                data-testid="assistant-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Задайте вопрос по ремонту или ценам в сумах"
                className="h-10 flex-1 rounded-lg border border-white/12 bg-[#090A0D] px-3 text-sm text-white placeholder:text-[#6B7280] focus:border-[#F04A1D] focus:outline-none"
              />
              <button
                type="submit"
                data-testid="assistant-send"
                disabled={sending || !input.trim()}
                aria-label="Отправить вопрос"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F04A1D] text-white transition-[background-color,transform] duration-150 hover:bg-[#D93E14] active:scale-[0.98] disabled:opacity-50"
              >
                <PaperPlaneTilt size={17} weight="regular" aria-hidden="true" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

'use client';

import { useCallback, useEffect, useState } from 'react';
import { ArrowsClockwise, Check, PencilSimple, Trash } from '@phosphor-icons/react';
import type { ChatMessage } from '@/lib/types';

export function ChatMessagesTab() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState<'all' | 'user' | 'assistant'>('all');
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [saving, setSaving] = useState(false);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/chat/messages?all=1');
      const payload = (await res.json()) as { messages?: ChatMessage[]; error?: string };
      if (!res.ok) throw new Error(payload.error || 'Failed');
      setMessages(payload.messages ?? []);
    } catch {
      setError('Не удалось загрузить сообщения чатов');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const res = await fetch('/api/chat/messages?all=1');
        const payload = (await res.json()) as { messages?: ChatMessage[]; error?: string };
        if (!res.ok) throw new Error(payload.error || 'Failed');
        if (active) setMessages(payload.messages ?? []);
      } catch {
        if (active) setError('Не удалось загрузить сообщения чатов');
      } finally {
        if (active) setLoading(false);
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (id: string) => {
    if (!editDraft.trim() || saving) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/chat/messages/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: editDraft.trim() }),
      });
      const payload = (await res.json()) as { message?: ChatMessage; error?: string };
      if (!res.ok || !payload.message) {
        setError(payload.error || 'Не удалось обновить сообщение');
        return;
      }
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? (payload.message as ChatMessage) : m))
      );
      setEditingId(null);
      setEditDraft('');
    } catch {
      setError('Сбой соединения при сохранении');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/chat/messages/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        setError('Не удалось удалить сообщение');
        return;
      }
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch {
      setError('Ошибка сети при удалении');
    }
  };

  const filtered = messages.filter((msg) => {
    if (roleFilter !== 'all' && msg.role !== roleFilter) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      msg.content.toLowerCase().includes(q) ||
      msg.sessionId.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">Сообщения чатов с клиентами</h2>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            Просмотр, редактирование и удаление сообщений из всех пользовательских сессий.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadMessages()}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#12141A] px-3.5 text-xs font-medium text-white hover:border-white/30"
        >
          <ArrowsClockwise size={14} />
          <span>Обновить</span>
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Фильтр по тексту или sessionId"
          className="h-10 w-full rounded-lg border border-white/15 bg-[#12141A] px-3.5 text-sm text-white placeholder:text-[#6B7280] focus:border-[#F04A1D] focus:outline-none sm:max-w-md"
        />

        <div className="flex gap-2">
          {(
            [
              { key: 'all', label: 'Все' },
              { key: 'user', label: 'Клиент' },
              { key: 'assistant', label: 'Ассистент' },
            ] as const
          ).map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setRoleFilter(f.key)}
              className={`rounded-lg border px-3.5 py-2 text-xs font-medium ${
                roleFilter === f.key
                  ? 'border-[#F04A1D] bg-[#F04A1D]/20 text-white'
                  : 'border-white/10 bg-[#12141A] text-[#9CA3AF] hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="space-y-3">
          <div className="h-24 animate-pulse rounded-xl bg-[#12141A]" />
          <div className="h-24 animate-pulse rounded-xl bg-[#12141A]" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#12141A] p-8 text-center text-sm text-[#9CA3AF]">
          Сообщений в базе пока нет.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((msg) => {
            const isEditing = editingId === msg.id;
            return (
              <article
                key={msg.id}
                data-testid="admin-chat-message"
                className="rounded-xl border border-white/10 bg-[#12141A] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span
                      className={`rounded px-2 py-0.5 ${
                        msg.role === 'user'
                          ? 'bg-[#F04A1D]/20 text-[#FF7A59]'
                          : 'bg-white/10 text-white'
                      }`}
                    >
                      {msg.role === 'user' ? 'Клиент' : 'Ассистент'}
                    </span>
                    <span className="text-[#9CA3AF]">{msg.source}</span>
                    <span className="text-[#6B7280]">{msg.sessionId.slice(0, 14)}</span>
                    {msg.edited ? <span className="text-amber-300">изменено</span> : null}
                  </div>

                  {!isEditing ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        data-testid="admin-msg-edit-btn"
                        onClick={() => {
                          setEditingId(msg.id);
                          setEditDraft(msg.content);
                        }}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 bg-[#090A0D] px-2.5 text-xs text-[#D1D5DB] hover:border-white/30 hover:text-white"
                      >
                        <PencilSimple size={13} />
                        <span>Редактировать</span>
                      </button>
                      <button
                        type="button"
                        data-testid="admin-msg-delete-btn"
                        onClick={() => void handleDelete(msg.id)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 bg-[#090A0D] px-2.5 text-xs text-[#9CA3AF] hover:border-red-500/40 hover:text-red-300"
                      >
                        <Trash size={13} />
                        <span>Удалить</span>
                      </button>
                    </div>
                  ) : null}
                </div>

                {isEditing ? (
                  <div className="mt-3 space-y-2">
                    <textarea
                      data-testid="admin-msg-edit-input"
                      rows={3}
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      className="w-full rounded-lg border border-white/15 bg-[#090A0D] p-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-[#D1D5DB]"
                      >
                        Отмена
                      </button>
                      <button
                        type="button"
                        data-testid="admin-msg-save-btn"
                        disabled={saving}
                        onClick={() => void handleSave(msg.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#F04A1D] px-3.5 py-1.5 text-xs font-semibold text-white"
                      >
                        <Check size={13} weight="bold" />
                        <span>Сохранить</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-[#E5E7EB]">{msg.content}</p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

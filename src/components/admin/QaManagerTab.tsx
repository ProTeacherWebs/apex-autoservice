'use client';

import { useEffect, useState } from 'react';
import {
  Check,
  Database,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Sparkle,
  Trash,
} from '@phosphor-icons/react';
import type { QaEntry } from '@/lib/types';

export function QaManagerTab() {
  const [entries, setEntries] = useState<QaEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'admin' | 'ai'>('all');
  const [error, setError] = useState<string | null>(null);

  const [newQuestion, setNewQuestion] = useState('');
  const [newKeywords, setNewKeywords] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQuestion, setEditQuestion] = useState('');
  const [editKeywords, setEditKeywords] = useState('');
  const [editAnswer, setEditAnswer] = useState('');
  const [promoteToAdmin, setPromoteToAdmin] = useState(true);
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set('q', search.trim());
        if (sourceFilter !== 'all') params.set('source', sourceFilter);
        const res = await fetch(`/api/qa?${params.toString()}`);
        const payload = (await res.json()) as { entries?: QaEntry[]; error?: string };
        if (!res.ok) throw new Error(payload.error || 'Failed');
        if (active) {
          setEntries(payload.entries ?? []);
          setError(null);
        }
      } catch {
        if (active) setError('Не удалось загрузить базу вопросов-ответов');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [search, sourceFilter]);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newQuestion.trim() || !newAnswer.trim() || creating) return;

    setCreating(true);
    setError(null);
    try {
      const keywords = newKeywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean);

      const res = await fetch('/api/qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: newQuestion.trim(),
          answer: newAnswer.trim(),
          keywords: keywords.length > 0 ? keywords : undefined,
          source: 'admin',
        }),
      });
      const payload = (await res.json()) as { entry?: QaEntry; error?: string };
      if (!res.ok || !payload.entry) {
        setError(payload.error || 'Не удалось добавить вопрос');
        return;
      }

      setEntries((prev) => [payload.entry as QaEntry, ...prev]);
      setNewQuestion('');
      setNewKeywords('');
      setNewAnswer('');
    } catch {
      setError('Сбой соединения при добавлении записи');
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (entry: QaEntry) => {
    setEditingId(entry.id);
    setEditQuestion(entry.question);
    setEditKeywords(entry.keywords.join(', '));
    setEditAnswer(entry.answer);
    setPromoteToAdmin(true);
  };

  const handleSaveEdit = async (id: string) => {
    if (!editQuestion.trim() || !editAnswer.trim() || savingEdit) return;
    setSavingEdit(true);
    setError(null);
    try {
      const keywords = editKeywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean);

      const res = await fetch(`/api/qa/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: editQuestion.trim(),
          answer: editAnswer.trim(),
          keywords,
          source: promoteToAdmin ? 'admin' : 'ai',
        }),
      });
      const payload = (await res.json()) as { entry?: QaEntry; error?: string };
      if (!res.ok || !payload.entry) {
        setError(payload.error || 'Не удалось обновить запись');
        return;
      }

      setEntries((prev) =>
        prev.map((item) => (item.id === id ? (payload.entry as QaEntry) : item))
      );
      setEditingId(null);
    } catch {
      setError('Ошибка сети при обновлении');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/qa/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        setError('Не удалось удалить запись');
        return;
      }
      setEntries((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setError('Сбой соединения при удалении');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h2 className="text-xl font-semibold text-white">База знаний AI-ассистента</h2>
        <p className="mt-1 text-xs text-[#9CA3AF]">
          При совпадении вопроса клиента ассистент выдаёт ответ из этой таблицы. Новые вопросы, обработанные через AI, автоматически добавляются сюда.
        </p>
      </div>

      {/* Add new Q&A */}
      <form
        onSubmit={handleCreate}
        className="rounded-xl border border-white/10 bg-[#12141A] p-5"
      >
        <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
          <Plus size={16} weight="bold" className="text-[#F04A1D]" />
          <span>Добавить вопрос и ответ</span>
        </h3>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-[#D1D5DB]">Вопрос клиента</label>
            <input
              data-testid="new-qa-question"
              type="text"
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="Например: Сколько стоит сход-развал в Ташкенте?"
              className="h-10 rounded-lg border border-white/15 bg-[#090A0D] px-3 text-sm text-white placeholder:text-[#6B7280] focus:border-[#F04A1D] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-[#D1D5DB]">Ключевые слова (через запятую)</label>
            <input
              data-testid="new-qa-keywords"
              type="text"
              value={newKeywords}
              onChange={(e) => setNewKeywords(e.target.value)}
              placeholder="развал, схождение, геометрия"
              className="h-10 rounded-lg border border-white/15 bg-[#090A0D] px-3 text-sm text-white placeholder:text-[#6B7280] focus:border-[#F04A1D] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5 md:col-span-2">
            <label className="text-xs text-[#D1D5DB]">Ответ ассистента (цены в сумах)</label>
            <textarea
              data-testid="new-qa-answer"
              rows={2}
              value={newAnswer}
              onChange={(e) => setNewAnswer(e.target.value)}
              placeholder="3D развал-схождение стоит от 280 000 сум и занимает 40 минут."
              className="rounded-lg border border-white/15 bg-[#090A0D] p-3 text-sm text-white placeholder:text-[#6B7280] focus:border-[#F04A1D] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            data-testid="add-qa-btn"
            disabled={creating || !newQuestion.trim() || !newAnswer.trim()}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#F04A1D] px-5 text-sm font-semibold text-white hover:bg-[#D93E14] disabled:opacity-50"
          >
            {creating ? 'Сохранение...' : 'Добавить в базу'}
          </button>
        </div>
      </form>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <MagnifyingGlass
            size={16}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#9CA3AF]"
          />
          <input
            data-testid="qa-search-input"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по вопросам и ответам"
            className="h-10 w-full rounded-lg border border-white/15 bg-[#12141A] pr-3 pl-9 text-sm text-white placeholder:text-[#6B7280] focus:border-[#F04A1D] focus:outline-none"
          />
        </div>

        <div className="flex gap-2">
          {(
            [
              { key: 'all', label: 'Все' },
              { key: 'admin', label: 'Админ' },
              { key: 'ai', label: 'От AI' },
            ] as const
          ).map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setSourceFilter(f.key)}
              className={`rounded-lg border px-3.5 py-2 text-xs font-medium ${
                sourceFilter === f.key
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
          <div className="h-28 animate-pulse rounded-xl bg-[#12141A]" />
          <div className="h-28 animate-pulse rounded-xl bg-[#12141A]" />
        </div>
      ) : entries.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#12141A] p-8 text-center text-sm text-[#9CA3AF]">
          Записей по текущему фильтру не найдено.
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => {
            const isEditing = editingId === entry.id;
            return (
              <article
                key={entry.id}
                data-testid="qa-entry-card"
                className="rounded-xl border border-white/10 bg-[#12141A] p-5"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-[#9CA3AF]">Вопрос</label>
                      <input
                        data-testid="qa-edit-question"
                        type="text"
                        value={editQuestion}
                        onChange={(e) => setEditQuestion(e.target.value)}
                        className="h-10 rounded-lg border border-white/15 bg-[#090A0D] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-[#9CA3AF]">Ключевые слова</label>
                      <input
                        type="text"
                        value={editKeywords}
                        onChange={(e) => setEditKeywords(e.target.value)}
                        className="h-10 rounded-lg border border-white/15 bg-[#090A0D] px-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-[#9CA3AF]">Ответ</label>
                      <textarea
                        data-testid="qa-edit-answer"
                        rows={3}
                        value={editAnswer}
                        onChange={(e) => setEditAnswer(e.target.value)}
                        className="rounded-lg border border-white/15 bg-[#090A0D] p-3 text-sm text-white focus:border-[#F04A1D] focus:outline-none"
                      />
                    </div>
                    <label className="flex items-center gap-2 text-xs text-[#D1D5DB]">
                      <input
                        type="checkbox"
                        checked={promoteToAdmin}
                        onChange={(e) => setPromoteToAdmin(e.target.checked)}
                      />
                      <span>Пометить как проверенный ответ администратора</span>
                    </label>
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
                        data-testid="qa-save-btn"
                        disabled={savingEdit}
                        onClick={() => void handleSaveEdit(entry.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#F04A1D] px-3.5 py-1.5 text-xs font-semibold text-white"
                      >
                        <Check size={13} weight="bold" />
                        <span>Сохранить</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[11px] ${
                            entry.source === 'admin'
                              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                              : 'border-[#F04A1D]/30 bg-[#F04A1D]/15 text-[#FF7A59]'
                          }`}
                        >
                          {entry.source === 'admin' ? (
                            <Database size={12} />
                          ) : (
                            <Sparkle size={12} />
                          )}
                          <span>
                            {entry.source === 'admin' ? 'База админа' : 'Сохранено от AI'}
                          </span>
                        </span>

                        <span className="font-mono text-[11px] text-[#9CA3AF] tabular-nums">
                          Использований: {entry.hits}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          data-testid="qa-edit-btn"
                          onClick={() => startEdit(entry)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 bg-[#090A0D] px-2.5 text-xs text-[#D1D5DB] hover:border-white/30 hover:text-white"
                        >
                          <PencilSimple size={13} />
                          <span>Редактировать</span>
                        </button>
                        <button
                          type="button"
                          data-testid="qa-delete-btn"
                          onClick={() => void handleDelete(entry.id)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 bg-[#090A0D] px-2.5 text-xs text-[#9CA3AF] hover:border-red-500/40 hover:text-red-300"
                        >
                          <Trash size={13} />
                          <span>Удалить</span>
                        </button>
                      </div>
                    </div>

                    <h3 className="mt-3 text-base font-semibold text-white">{entry.question}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#D1D5DB]">{entry.answer}</p>

                    {entry.keywords.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {entry.keywords.map((kw) => (
                          <span
                            key={kw}
                            className="rounded border border-white/10 bg-[#090A0D] px-2 py-0.5 font-mono text-[11px] text-[#9CA3AF]"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

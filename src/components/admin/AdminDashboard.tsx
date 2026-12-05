'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowSquareOut,
  CalendarCheck,
  ChatCircleText,
  Database,
  FileText,
  SignOut,
  Sparkle,
  TelegramLogo,
  Wrench,
} from '@phosphor-icons/react';
import type { StorageInfo } from './AdminPageClient';
import { ContentEditorTab } from './ContentEditorTab';
import { QaManagerTab } from './QaManagerTab';
import { ChatMessagesTab } from './ChatMessagesTab';
import { BookingsTab } from './BookingsTab';

interface AdminDashboardProps {
  storage: StorageInfo;
  onLogout: () => void;
}

type TabKey = 'content' | 'qa' | 'messages' | 'bookings';

const TABS: Array<{ key: TabKey; label: string; testId: string }> = [
  { key: 'content', label: 'Контент сайта', testId: 'tab-content' },
  { key: 'qa', label: 'База знаний AI', testId: 'tab-qa' },
  { key: 'messages', label: 'Сообщения чатов', testId: 'tab-messages' },
  { key: 'bookings', label: 'Заявки и обратная связь', testId: 'tab-bookings' },
];

function getAiLabel(provider: StorageInfo['aiProvider']): string {
  if (provider === 'gemini') return 'Gemini 3.1 Flash Lite';
  if (provider === 'groq') return 'Groq Llama';
  return 'Резервный режим AI';
}

export function AdminDashboard({ storage, onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('content');

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    onLogout();
  };

  return (
    <div className="min-h-screen bg-[#090A0D] text-[#F5F6F8]">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#090A0D]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#12141A] text-[#F04A1D]">
              <Wrench size={18} weight="regular" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-sm font-semibold text-white">APEX · Панель управления</h1>
              <p className="text-xs text-[#9CA3AF]">Цены в UZS · Контакты +998</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#12141A] px-2.5 py-1.5 font-mono text-[11px] text-[#E5E7EB]">
              <Database
                size={13}
                weight="regular"
                className={storage.driver === 'neon' ? 'text-emerald-400' : 'text-amber-400'}
                aria-hidden="true"
              />
              <span>
                {storage.driver === 'neon' ? 'Neon Postgres' : 'Локальное хранилище'}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#12141A] px-2.5 py-1.5 font-mono text-[11px] text-[#E5E7EB]">
              <Sparkle size={13} weight="regular" className="text-[#F04A1D]" aria-hidden="true" />
              <span>{getAiLabel(storage.aiProvider)}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#12141A] px-2.5 py-1.5 font-mono text-[11px] text-[#E5E7EB]">
              <TelegramLogo
                size={13}
                weight="regular"
                className={storage.telegramConfigured ? 'text-emerald-400' : 'text-[#6B7280]'}
                aria-hidden="true"
              />
              <span>
                {storage.telegramConfigured ? 'Telegram подключён' : 'Telegram не задан'}
              </span>
            </span>

            <Link
              href="/"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-[#12141A] px-3 text-xs font-medium text-[#E5E7EB] transition-colors hover:border-white/30 hover:text-white"
            >
              <span>Открыть сайт</span>
              <ArrowSquareOut size={14} weight="regular" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-[#12141A] px-3 text-xs font-medium text-[#9CA3AF] transition-colors hover:border-red-500/40 hover:text-red-200"
            >
              <SignOut size={14} weight="regular" aria-hidden="true" />
              <span>Выход</span>
            </button>
          </div>
        </div>

        <nav
          aria-label="Разделы управления"
          className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-5 pb-3 sm:px-8"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                data-testid={tab.testId}
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                  isActive
                    ? 'border-[#F04A1D] bg-[#F04A1D] text-white'
                    : 'border-white/10 bg-[#12141A] text-[#9CA3AF] hover:border-white/25 hover:text-white'
                }`}
              >
                {tab.key === 'content' ? <FileText size={14} weight="regular" /> : null}
                {tab.key === 'qa' ? <Database size={14} weight="regular" /> : null}
                {tab.key === 'messages' ? <ChatCircleText size={14} weight="regular" /> : null}
                {tab.key === 'bookings' ? <CalendarCheck size={14} weight="regular" /> : null}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        {activeTab === 'content' ? <ContentEditorTab /> : null}
        {activeTab === 'qa' ? <QaManagerTab /> : null}
        {activeTab === 'messages' ? <ChatMessagesTab /> : null}
        {activeTab === 'bookings' ? <BookingsTab /> : null}
      </main>
    </div>
  );
}

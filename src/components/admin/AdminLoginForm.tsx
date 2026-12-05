'use client';

import { useState } from 'react';
import { Lock, WarningCircle } from '@phosphor-icons/react';

interface AdminLoginFormProps {
  usingDefaultPassword: boolean;
  onSuccess: () => void;
}

export function AdminLoginForm({
  usingDefaultPassword,
  onSuccess,
}: AdminLoginFormProps) {
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!password.trim() || submitting) return;

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const payload = (await res.json()) as { authenticated?: boolean; error?: string };
      if (!res.ok || !payload.authenticated) {
        setError(payload.error || 'Неверный пароль');
        return;
      }
      onSuccess();
    } catch {
      setError('Ошибка соединения с сервером');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#090A0D] px-5 py-12 text-[#F5F6F8]">
      <div className="w-full max-w-md rounded-xl border border-white/12 bg-[#12141A] p-7 shadow-2xl">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#090A0D] text-[#F04A1D]">
            <Lock size={20} weight="regular" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-lg font-semibold text-white">APEX MOTORWORKS</h1>
            <p className="text-xs text-[#9CA3AF]">Закрытая панель управления</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="admin-password"
              className="text-sm font-medium text-[#E5E7EB]"
            >
              Пароль администратора
            </label>
            <input
              id="admin-password"
              data-testid="admin-password-input"
              type="password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите пароль"
              className="h-11 rounded-lg border border-white/15 bg-[#090A0D] px-3.5 text-sm text-white placeholder:text-[#6B7280] focus:border-[#F04A1D] focus:outline-none"
            />
          </div>

          {usingDefaultPassword ? (
            <p className="rounded-lg border border-white/10 bg-[#090A0D] px-3 py-2 font-mono text-xs text-[#9CA3AF]">
              По умолчанию в локальной конфигурации: admin123
            </p>
          ) : null}

          {error ? (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-200"
            >
              <WarningCircle size={16} weight="regular" aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          <button
            type="submit"
            data-testid="admin-login-btn"
            disabled={submitting || !password.trim()}
            className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#F04A1D] px-5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#D93E14] active:scale-[0.98] disabled:opacity-50"
          >
            {submitting ? 'Проверка...' : 'Войти в панель'}
          </button>
        </form>
      </div>
    </main>
  );
}

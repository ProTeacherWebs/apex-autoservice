'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import Script from 'next/script';
import type { TelegramWebAppUser } from '@/lib/telegram/webapp-types';

interface TelegramContextValue {
  isTelegram: boolean;
  user: TelegramWebAppUser | null;
  verified: boolean;
  triggerHaptic: (type?: 'light' | 'success' | 'error') => void;
}

const TelegramContext = createContext<TelegramContextValue>({
  isTelegram: false,
  user: null,
  verified: false,
  triggerHaptic: () => undefined,
});

export function useTelegramWebApp() {
  return useContext(TelegramContext);
}

export function TelegramProvider({ children }: { children: ReactNode }) {
  const [isTelegram, setIsTelegram] = useState(false);
  const [user, setUser] = useState<TelegramWebAppUser | null>(null);
  const [verified, setVerified] = useState(false);

  const initTelegram = useCallback(async () => {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;

    tg.ready();
    tg.expand();
    tg.setHeaderColor?.('#090A0D');
    tg.setBackgroundColor?.('#090A0D');

    const hasInitData = Boolean(tg.initData?.trim());
    setIsTelegram(hasInitData || Boolean(tg.initDataUnsafe?.user));

    if (tg.initDataUnsafe?.user) {
      setUser(tg.initDataUnsafe.user);
    }

    if (hasInitData) {
      try {
        const res = await fetch('/api/telegram/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ initData: tg.initData }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            valid?: boolean;
            user?: TelegramWebAppUser | null;
          };
          if (data.valid) {
            setVerified(true);
            if (data.user) setUser(data.user);
          }
        }
      } catch {
        // Non-blocking verification check
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    const check = async () => {
      if (active && window.Telegram?.WebApp) {
        await initTelegram();
      }
    };
    void check();
    return () => {
      active = false;
    };
  }, [initTelegram]);

  const triggerHaptic = useCallback((type: 'light' | 'success' | 'error' = 'light') => {
    const haptic = window.Telegram?.WebApp?.HapticFeedback;
    if (!haptic) return;
    if (type === 'success' || type === 'error') {
      haptic.notificationOccurred(type);
    } else {
      haptic.impactOccurred('light');
    }
  }, []);

  return (
    <TelegramContext.Provider value={{ isTelegram, user, verified, triggerHaptic }}>
      <Script
        src="https://telegram.org/js/telegram-web-app.js"
        strategy="afterInteractive"
        onLoad={() => void initTelegram()}
      />
      {children}
    </TelegramContext.Provider>
  );
}

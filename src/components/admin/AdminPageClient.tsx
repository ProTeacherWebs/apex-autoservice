'use client';

import { useState } from 'react';
import { AdminLoginForm } from './AdminLoginForm';
import { AdminDashboard } from './AdminDashboard';

export interface StorageInfo {
  driver: 'neon' | 'local';
  aiProvider: 'gemini' | 'groq' | 'fallback';
  telegramConfigured: boolean;
}

interface AdminPageClientProps {
  initialAuthenticated: boolean;
  storage: StorageInfo;
  usingDefaultPassword: boolean;
}

export function AdminPageClient({
  initialAuthenticated,
  storage,
  usingDefaultPassword,
}: AdminPageClientProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);

  if (!authenticated) {
    return (
      <AdminLoginForm
        usingDefaultPassword={usingDefaultPassword}
        onSuccess={() => setAuthenticated(true)}
      />
    );
  }

  return (
    <AdminDashboard
      storage={storage}
      onLogout={() => setAuthenticated(false)}
    />
  );
}

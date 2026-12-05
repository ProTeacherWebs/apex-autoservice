import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 45_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:3005',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npm.cmd run start -- -p 3005',
    url: 'http://127.0.0.1:3005',
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      STORAGE_MODE: 'local',
      ADMIN_PASSWORD: 'e2e-admin-password',
      ADMIN_SESSION_SECRET: 'e2e-test-session-secret-0123456789abcdef',
      AI_PROVIDER: 'gemini',
      GEMINI_API_KEY: '',
      GROQ_API_KEY: '',
      TELEGRAM_BOT_TOKEN: '',
      TELEGRAM_ADMIN_CHAT_ID: '',
    },
  },
});

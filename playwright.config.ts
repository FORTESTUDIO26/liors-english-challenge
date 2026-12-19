import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  fullyParallel: true,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}/liors-english-challenge/`,
    trace: 'off',
    locale: 'he-IL',
    timezoneId: 'Asia/Jerusalem',
  },
  webServer: {
    command: 'npm run preview',
    url: `http://localhost:${PORT}/liors-english-challenge/`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, hasTouch: true } },
  ],
});

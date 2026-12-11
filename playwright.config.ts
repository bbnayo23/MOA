import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  use: { ...devices['Pixel 7'], baseURL: 'http://localhost:5180' },
  webServer: { command: 'pnpm vite --port 5180 --strictPort', url: 'http://localhost:5180', reuseExistingServer: true },
});

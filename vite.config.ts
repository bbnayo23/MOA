import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react(), vanillaExtractPlugin()],
  // unit tests for the game rules (E2E lives in e2e/, run by Playwright)
  test: { include: ['src/**/*.test.ts'] },
});

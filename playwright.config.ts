import 'dotenv/config';
import { defineConfig, devices } from '@playwright/test';

process.env.PLAYWRIGHT_NO_COPY_PROMPT = '1';
const port = Number(process.env.E2E_PORT ?? 3150);
const baseURL = process.env.BASE_URL ?? `http://localhost:${port}`;
const smoke = process.env.MENUMINT_SMOKE === '1';
const viewport = { width: 1440, height: 900 };
const browsers = [
  { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport } },
  { name: 'webkit', use: { ...devices['Desktop Safari'], viewport, deviceScaleFactor: 1 } },
  ...(process.env.CI ? [{ name: 'firefox', use: { ...devices['Desktop Firefox'], viewport } }] : []),
];

export default defineConfig({
  testDir: './e2e',
  testMatch: smoke ? '**/smoke.spec.ts' : '**/menumint.spec.ts',
  timeout: process.platform === 'win32' ? 180_000 : 90_000,
  expect: { timeout: process.platform === 'win32' ? 30_000 : 12_000 },
  workers: process.platform === 'win32' ? 1 : 2,
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['junit', { outputFile: 'test-results/junit.xml' }]],
  use: { baseURL, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: smoke ? browsers.slice(0, 1) : browsers,
  webServer: process.env.BASE_URL ? undefined : {
    command: (process.env.E2E_PREBUILT === '1' ? '' : 'npm run build && ') + `npm run start -- --hostname localhost --port ${port}`,
    url: `${baseURL}/api/health`,
    env: { APP_URL: baseURL, NODE_OPTIONS: process.env.NODE_OPTIONS ?? (process.platform === 'win32' ? '--use-system-ca' : '') },
    reuseExistingServer: false,
    timeout: 360_000,
  },
});

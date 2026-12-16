import { defineConfig, devices } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

/** Pruebas E2E: levantan la API y la web con precios de prueba y un archivo de planes temporal. */
const prices = resolve(import.meta.dirname, 'e2e/fixtures/precios-prueba.json');
const plans = join(mkdtempSync(join(tmpdir(), 'mealmate-e2e-')), 'plans.json');

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  // La API guarda los planes en un solo archivo: las pruebas corren una tras otra.
  workers: 1,
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
    launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
  },
  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'movil', use: { ...devices['Pixel 7'] } },
  ],
  webServer: [
    {
      command: 'npm run dev -w @mealmate/api',
      cwd: resolve(import.meta.dirname, '../..'),
      url: 'http://localhost:3000/api/v1/health',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: { PRICES_FILE: prices, PLANS_FILE: plans },
    },
    {
      command: 'npm run dev -w @mealmate/web',
      cwd: resolve(import.meta.dirname, '../..'),
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});

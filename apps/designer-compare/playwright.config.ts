import path from 'node:path';
import { defineConfig } from '@playwright/test';

// DESIGNER_URL lets a second dev server (e.g. the coder's work tree) be tested while 5175 serves another copy.
const designerUrl = process.env.DESIGNER_URL ?? 'http://127.0.0.1:5175';
// TASK 125: Firefox lives in a shared browsers folder (firefox-1572); keep the repo-local
// default for chromium so existing runs are untouched.
const ffBrowsers = '/home/ubuntu/HDD/spreadjs-designer/.playwright-browsers';
if (process.env.PW_FIREFOX === '1' && !process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = ffBrowsers;
process.env.PLAYWRIGHT_BROWSERS_PATH ??= path.resolve('../../.playwright-browsers');
export default defineConfig({
  testDir: './test',
  outputDir: '../../test-results/designer/artifacts',
  fullyParallel: false,
  workers: 1,
  timeout: 45_000,
  use: { baseURL: designerUrl, viewport: { width: 1440, height: 800 }, deviceScaleFactor: 1 },
  webServer: { command: 'npm run dev', url: designerUrl, reuseExistingServer: !process.env.CI },
  projects: [
    // Every existing spec is a Chromium gate and must keep running on Chromium only.
    { name: 'chromium', use: { browserName: 'chromium' }, testIgnore: '**/*.firefox.spec.ts' },
    // TASK 125: the Windows-Firefox parity specs (test/firefox-*.spec naming below). The clipboard
    // specs read the system clipboard with navigator.clipboard.read() — Chromium needs permissions,
    // Firefox needs these engine prefs (Playwright cannot grant clipboard permissions in Firefox).
    {
      name: 'firefox',
      use: {
        browserName: 'firefox',
        launchOptions: {
          firefoxUserPrefs: {
            'dom.events.asyncClipboard.dataTransfer': true,
            'dom.events.asyncClipboard.clipboardItem': true,
            'dom.events.asyncClipboard.readText': true,
            'dom.events.testing.asyncClipboard': true,
          },
        },
      },
      testMatch: '**/*.firefox.spec.ts',
    },
  ],
});

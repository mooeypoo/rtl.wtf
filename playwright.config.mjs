import { defineConfig, devices } from '@playwright/test'

// Chromium runs everything. Firefox and WebKit (Safari's engine) run what differs between browsers.
// WebKit needs extra system packages, so locally it's opt-in: ALL_BROWSERS=1 npm run test:browser
const everywhere = /(browsers|playground)\.spec\.js/
const all = process.env.CI || process.env.ALL_BROWSERS

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  workers: process.env.CI ? 2 : 4,
  reporter: 'list',
  use: { reducedMotion: 'reduce' },
  webServer: { command: 'node scripts/serve.mjs', url: 'http://localhost:4402', reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', testMatch: everywhere, use: { ...devices['Desktop Firefox'] } },
    ...(all ? [{ name: 'webkit', testMatch: everywhere, use: { ...devices['Desktop Safari'] } }] : []),
  ],
})

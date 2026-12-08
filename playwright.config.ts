import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  // Wrangler dev + local D1: one worker avoids session/sqlite races on GitHub Actions.
  fullyParallel: !process.env.CI,
  workers: process.env.CI ? 1 : undefined,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:8787',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command:
      'pnpm --filter @bh/web build && cd apps/web && pnpm exec wrangler d1 migrations apply better-hops-db --local && pnpm exec wrangler dev --local',
    url: 'http://localhost:8787/login',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
})
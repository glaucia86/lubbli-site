import { defineConfig } from '@playwright/test'

const baseURL = `http://127.0.0.1:${process.env.PORT ?? 4173}/lubbli-site/`
const chromium = {
  channel: 'chromium',
  launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
}

export default defineConfig({
  testDir: './tests',
  workers: 1,
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  expect: { timeout: 10_000 },
  use: {
    baseURL,
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...chromium, viewport: { width: 1440, height: 900 } } },
    {
      name: 'mobile',
      use: { ...chromium, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
    {
      name: 'webkit',
      testMatch: '**/mobile-layout.spec.ts',
      use: { browserName: 'webkit', isMobile: true, hasTouch: true },
    },
    {
      name: 'firefox',
      testMatch: '**/mobile-layout.spec.ts',
      use: { browserName: 'firefox', hasTouch: true },
    },
  ],
  webServer: {
    command: 'node scripts/preview.mjs',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
})

import { defineConfig } from '@playwright/test'

const baseURL = `http://127.0.0.1:${process.env.PORT ?? 4173}/`
const chromium = {
  channel: 'chromium',
  launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
}

// Cross-engine coverage for the responsive journey and the adult area.
const crossBrowser = [
  'mobile-layout',
  'learning-path',
  'vocabulary',
  'parent-hub',
  'plans',
  'family-guide',
  'world',
  'story',
].map((file) => `**/${file}.spec.ts`)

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
      testMatch: crossBrowser,
      use: { browserName: 'webkit', isMobile: true, hasTouch: true },
    },
    {
      name: 'firefox',
      testMatch: crossBrowser,
      use: { browserName: 'firefox', hasTouch: true },
    },
  ],
  webServer: {
    command: 'node scripts/preview.mjs',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
})

import { expect, test } from '@playwright/test'
import { gzipSync } from 'node:zlib'

// The local preview doesn't compress. Count text files as the published site sends them.
const text = /\.(js|css|svg)$|\/$/

for (const [path, budget] of [
  ['pt-br/', 400],
  ['pt-br/jogar/', 370],
] as const) {
  test(`${path} arrives within ${budget} KB and keeps its place on a phone`, async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'One browser is enough to weigh the same files.')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.addInitScript(() => {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries())
          if (!Reflect.get(entry, 'hadRecentInput'))
            document.documentElement.dataset.shift = String(
              Number(document.documentElement.dataset.shift ?? 0) + Number(Reflect.get(entry, 'value')),
            )
      }).observe({ type: 'layout-shift', buffered: true })
    })
    const files: Promise<[string, number]>[] = []
    let loaded = false
    page.on('response', (response) => {
      if (loaded) return
      const { pathname } = new URL(response.url())
      files.push(
        response
          .body()
          .then((body) => [pathname, text.test(pathname) ? gzipSync(body).length : body.length]),
      )
    })
    await page.goto(path, { waitUntil: 'load' })
    loaded = true
    const sizes = await Promise.all(files)
    const total = Math.round(sizes.reduce((sum, [, size]) => sum + size, 0) / 1024)
    const heaviest = sizes.sort((a, b) => b[1] - a[1]).slice(0, 5)
    expect(total, JSON.stringify(heaviest)).toBeLessThanOrEqual(budget)
    await page.waitForTimeout(1500)
    const shift = Number((await page.locator('html').getAttribute('data-shift')) ?? 0)
    expect(shift).toBeLessThanOrEqual(0.02)
  })
}

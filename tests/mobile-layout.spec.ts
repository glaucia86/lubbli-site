import { expect, test, type Page } from '@playwright/test'

test.use({ reducedMotion: 'reduce' })

async function checkOpening(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height })
  const dock = page.locator('.mobile-dock')
  await expect(dock).toBeInViewport({ ratio: 0.99 })
  const bar = (await dock.boundingBox())!
  const shortcuts = dock.locator('a')
  await expect(shortcuts).toHaveCount(5)
  for (const link of await shortcuts.all()) {
    const box = (await link.boundingBox())!
    expect(box.width).toBeGreaterThanOrEqual(44)
    expect(box.height).toBeGreaterThanOrEqual(44)
    await expect(link).toBeInViewport({ ratio: 0.99 })
  }
  for (const button of ['#play-map', '#see-ar', '.hero-status, .hero-stores'].map((s) =>
    page.locator(s),
  )) {
    await expect(button).toBeInViewport({ ratio: 0.99 })
    const box = (await button.boundingBox())!
    expect(box.y + box.height).toBeLessThanOrEqual(bar.y + 1)
  }
  await expect(page.locator('.headline h1')).toBeInViewport({ ratio: 0.99 })
  const text = (await page.locator('.headline p').boundingBox())!
  const bubble = (await page.locator('.hero .bubble').boundingBox())!
  expect(bubble.y >= text.y + text.height || bubble.x >= text.x + text.width).toBe(true)
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  ).toBeLessThanOrEqual(1)
}

test('the opening wave keeps a centered, usable link to the app preview', async ({ page }) => {
  await page.goto('pt-br/')
  await page.evaluate(() => document.fonts.ready)
  const arrow = page.locator('.hero .more')
  await expect(arrow).toHaveAccessibleName('Como funciona')
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [820, 1180],
    [1180, 820],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height })
    await expect(page.locator('.hero .wave')).toBeVisible()
    await expect(arrow).toBeInViewport({ ratio: 0.99 })
    const box = (await arrow.boundingBox())!
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
    expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThanOrEqual(1)
    const target = (await page.locator('#play-map').boundingBox())!
    if (width < height) expect(box.y + box.height).toBeLessThan(target.y)
    await arrow.click({ trial: true })
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await arrow.press('Enter')
  await expect(page).toHaveURL(/#how$/)
  await expect(page.locator('#how')).toBeInViewport()
})

test('curved section edges stay clear of content on phones, tablets and desktop', async ({ page }) => {
  await page.goto('pt-br/')
  await page.evaluate(() => document.fonts.ready)
  for (const [width, height] of [
    [390, 844],
    [820, 1180],
    [1180, 820],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height })
    const geometry = await page.evaluate(() => {
      const sea = document.querySelector('.sea')!
      const demo = document.getElementById('demo')!
      const parents = document.getElementById('family')!
      const edge = getComputedStyle(parents, '::after')
      const bands = [demo, parents, document.querySelector('.horizon')!]
      const joins = [demo, parents].map((band) => {
        const previous = band.previousElementSibling!
        const rise = parseFloat(getComputedStyle(band).borderTopLeftRadius.split(' ').at(-1)!)
        const top = band.getBoundingClientRect().top
        const bottom = previous.getBoundingClientRect().bottom
        const last = previous.querySelector('#open-map, .theater')!
        const contentEnd =
          last.getBoundingClientRect().bottom - parseFloat(getComputedStyle(last).paddingBottom)
        return bottom - top >= rise - 1 && top - contentEnd > 7
      })
      const wave = document.querySelector('.hero .wave path')!
      return {
        opening:
          parseFloat(getComputedStyle(sea).borderTopLeftRadius) > 0 ||
          getComputedStyle(sea).backgroundImage.includes(getComputedStyle(wave).fill),
        curved: bands.every((band) => {
          const style = getComputedStyle(band)
          return parseFloat(style.borderTopLeftRadius) > 0 && parseFloat(style.borderTopRightRadius) > 0
        }),
        joins,
        footerEdge:
          edge.pointerEvents === 'none' &&
          parseFloat(edge.height) > 0 &&
          parents.getBoundingClientRect().bottom -
            parents.querySelector('.parents-links')!.getBoundingClientRect().bottom >=
            parseFloat(edge.height),
        overflow: document.documentElement.scrollWidth - innerWidth,
      }
    })
    expect(geometry.opening).toBe(true)
    expect(geometry.curved).toBe(true)
    expect(geometry.joins).toEqual([true, true])
    expect(geometry.footerEdge).toBe(true)
    expect(geometry.overflow).toBeLessThanOrEqual(1)
  }
})

test('a computer at 200% and 400% zoom shows the whole opening', async ({ page, isMobile }) => {
  test.skip(isMobile)
  for (const lang of ['pt-br/', 'en/', 'es/']) {
    await page.goto(lang)
    await page.evaluate(() => document.fonts.ready)
    for (const [width, height] of [
      [720, 450],
      [640, 360],
      [320, 256],
    ]) {
      await page.setViewportSize({ width, height })
      const cut = await page.evaluate(() => {
        const hero = document.querySelector('.hero')!.getBoundingClientRect()
        return [...document.querySelectorAll('.headline, .entry > *')]
          .filter((el) => el.getBoundingClientRect().bottom > hero.bottom + 1)
          .map((el) => el.className)
      })
      expect(cut, `${lang} ${width}×${height}`).toEqual([])
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      ).toBeLessThanOrEqual(1)
    }
  }
})

test('the opening keeps its place before the bottom bar arrives', async ({ page, isMobile }) => {
  test.skip(!isMobile)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('en/')
  await page.evaluate(() => document.fonts.ready)
  // The bar is the last element in the HTML, so a slow connection paints the opening without it.
  const positions = await page.evaluate(() => {
    const top = () =>
      ['.hero-table', '#play-map', '.more'].map((selector) =>
        Math.round(document.querySelector(selector)!.getBoundingClientRect().top),
      )
    const after = top()
    const bar = document.querySelector('.mobile-dock')!
    const parent = bar.parentNode!
    const next = bar.nextSibling
    bar.remove()
    const before = top()
    parent.insertBefore(bar, next)
    return { before, after }
  })
  expect(positions.before).toEqual(positions.after)
})

test('phone controls stay readable when browser bars or the reported pointer change', async ({
  page,
}) => {
  await page.goto('en/')
  await page.evaluate(() => document.fonts.ready)
  for (const [w, h] of [
    [320, 568],
    [384, 694],
    [980, 1768],
    [980, 1600],
  ]) {
    await checkOpening(page, w, h)
    expect((await page.locator('#play-map').boundingBox())!.width).toBeGreaterThan(0.8 * w)
  }
  await page.locator('.mobile-dock [href="#how"]').click()
  await expect(page.locator('.mobile-dock [href="#how"]')).toHaveAttribute('aria-current', 'location')
  const title = (await page.locator('.map-intro').boundingBox())!
  const map = (await page.locator('#how .egg-cover').boundingBox())!
  expect(map.y).toBeGreaterThanOrEqual(title.y + title.height - 1)
})

test('tablets keep the AR link, navigation and the playable preview when rotated', async ({
  page,
  hasTouch,
}) => {
  await page.goto('pt-br/')
  await page.evaluate(() => document.fonts.ready)
  if (!hasTouch) {
    for (const [width, height] of [
      [1440, 900],
      [1080, 1920],
    ]) {
      await page.setViewportSize({ width, height })
      await expect(page.locator('.mobile-dock')).toBeHidden()
      await expect(page.locator('#see-ar')).toBeInViewport({ ratio: 1 })
    }
    return
  }
  for (const [w, h] of [
    [800, 1280],
    [1280, 800],
    [820, 1180],
    [1180, 820],
    [1024, 768],
    [960, 600],
  ]) {
    await checkOpening(page, w, h)
    const stage = (await page.locator('#hi').boundingBox())!
    const title = (await page.locator('.headline p').boundingBox())!
    if (w > h) expect(stage.x).toBeGreaterThanOrEqual(title.x + title.width - 1)
    else expect(stage.y).toBeGreaterThanOrEqual(title.y + title.height - 1)
  }
  await page.locator('.mobile-dock [href="#how"]').tap()
  await expect(page.locator('.mobile-dock [href="#how"]')).toHaveAttribute('aria-current', 'location')
  await expect(page.locator('#open-map')).toBeVisible()
  await page.locator('.mobile-dock [href="#top"]').tap()
  await page.locator('#play-map').tap()
  await expect(page).toHaveURL('pt-br/jogar/')
})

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
  const stores = page.locator('.hero-stores a')
  await expect(stores).toHaveCount(2)
  for (const button of [page.locator('#play-puddle'), ...(await stores.all())]) {
    await expect(button).toBeInViewport({ ratio: 0.99 })
    const box = (await button.boundingBox())!
    expect(box.y + box.height).toBeLessThanOrEqual(bar.y + 1)
  }
  await expect(page.locator('.headline h1')).toBeInViewport({ ratio: 0.99 })
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  ).toBeLessThanOrEqual(1)
}

test('phone controls stay readable when browser bars or the reported pointer change', async ({
  page,
}) => {
  await page.goto('./')
  await page.evaluate(() => document.fonts.ready)
  for (const [w, h] of [
    [384, 694],
    [980, 1768],
    [980, 1600],
  ]) {
    await checkOpening(page, w, h)
    expect((await page.locator('#play-puddle').boundingBox())!.width).toBeGreaterThan(0.8 * w)
  }
  await page.locator('.mobile-dock [href="#how"]').click()
  await expect(page.locator('.mobile-dock [href="#how"]')).toHaveAttribute('aria-current', 'location')
  const title = (await page.locator('.tour-title').boundingBox())!
  const phone = (await page.locator('.handset').boundingBox())!
  expect(phone.y).toBeGreaterThanOrEqual(title.y + title.height - 1)
})

test('tablets keep store links, navigation and the playable preview when rotated', async ({
  page,
  hasTouch,
}) => {
  await page.goto('pt-br.html')
  await page.evaluate(() => document.fonts.ready)
  if (!hasTouch) {
    for (const [width, height] of [
      [1440, 900],
      [1080, 1920],
    ]) {
      await page.setViewportSize({ width, height })
      await expect(page.locator('.mobile-dock')).toBeHidden()
      await expect(page.locator('.hero-links')).toBeVisible()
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
    const stage = (await page.locator('.action-frame').boundingBox())!
    const title = (await page.locator('.headline').boundingBox())!
    if (w > h) expect(stage.x).toBeGreaterThanOrEqual(title.x + title.width - 1)
    else expect(stage.y).toBeGreaterThanOrEqual(title.y + title.height - 1)
  }
  await page.locator('.mobile-dock [href="#how"]').tap()
  const phone = page.locator('#sample-screen')
  await expect(page.locator('.mobile-dock [href="#how"]')).toHaveAttribute('aria-current', 'location')
  const egg = (await phone.locator('.nest strong').boundingBox())!
  expect(egg.y + egg.height).toBeLessThanOrEqual((await page.locator('.mobile-dock').boundingBox())!.y)
  await phone.locator('.nest').tap()
  await phone.getByRole('button', { name: 'Mimi' }).tap()
  await expect(phone.locator('.tutor')).toContainText('Jump!')
  await page.locator('.mobile-dock [href="#top"]').tap()
  await page.locator('#play-puddle').tap()
  await expect(page.locator('.play-dialog')).toBeVisible()
  await expect(page.locator('.mobile-dock')).toBeHidden()
})

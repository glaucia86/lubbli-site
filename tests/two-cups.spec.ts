import { test, expect } from '@playwright/test'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { copies } from '../content'

test('families take turns serving drinks and can play with just the keyboard', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  if (isMobile) await page.setViewportSize({ width: 320, height: 640 })
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  const clips: string[] = []
  page.on('response', (response) => {
    const url = new URL(response.url())
    if (url.pathname.endsWith('.wav') && response.ok())
      clips.push(url.pathname.split('/').pop() + url.search)
  })
  async function expectClip(name: string) {
    const version = createHash('sha256')
      .update(readFileSync('public/assets/' + name + '.wav'))
      .digest('hex')
      .slice(0, 12)
    await expect.poll(() => clips.at(-1)).toBe(name + '.wav?v=' + version)
  }
  await page.goto('pt-br/#lessons')
  // The reduced-motion preference takes effect once React has attached the controls.
  await expect(page.locator('#motion')).toHaveAttribute('aria-label', copies['pt-BR'].resumeScene)
  const cupsLesson = page.locator('.lesson-picker button').last()
  await expect(cupsLesson).toContainText('Água ou suco?')
  await cupsLesson.press('Enter')
  await expect(cupsLesson).toHaveAttribute('aria-pressed', 'true')
  await page.locator('#island-lesson a').press('Enter')
  await expect(page).toHaveURL(/#family$/)
  const preview = page.locator('.picnic')
  await expect(preview).toHaveAccessibleName('Água ou suco?')
  async function checkFamilySpacing() {
    const gap = await page.locator('#family .wrap').evaluate((grid) => {
      const bottom = Math.max(
        ...Array.from(grid.children, (child) => child.getBoundingClientRect().bottom),
      )
      return grid.getBoundingClientRect().bottom - bottom
    })
    expect(gap).toBeGreaterThanOrEqual(0)
    expect(gap).toBeLessThanOrEqual(64)
  }
  const phrase = preview.locator('.picnic-speech')
  const next = preview.locator('.picnic-next')
  const water = preview.locator('.picnic-choice').filter({ hasText: 'Water' })
  const juice = preview.locator('.picnic-choice').filter({ hasText: 'Juice' })
  await expect(phrase).toHaveText('Water, please.')
  await checkFamilySpacing()
  await juice.press('Enter')
  await expect(preview.getByRole('status')).toContainText('bolhinhas')
  expect(clips).toEqual([])
  await phrase.press('Enter')
  await expectClip('water-please')
  await water.press('Enter')
  await expect(phrase).toBeFocused()
  await expect(phrase).toHaveText('Water! Thank you!')
  await phrase.press('Enter')
  await expectClip('water-thanks')
  await next.press('Enter')
  await expect(phrase).toHaveText('What would you like?')
  await phrase.press('Enter')
  await expectClip('which-drink')
  await juice.press('Enter')
  await expect(phrase).toHaveText('Juice, please.')
  await phrase.press('Enter')
  await expectClip('juice-please')
  await expect(preview.locator('.picnic-phrase')).toContainText('Can I have some juice, please?')
  await preview.locator('.picnic-phrase').press('Enter')
  await expectClip('ask-juice')
  await next.press('Enter')
  await expect(phrase).toHaveText('Juice, please.')
  await juice.click()
  await expect(phrase).toHaveText('Juice! Thank you!')
  await phrase.click()
  await expectClip('juice-thanks')
  await next.click()
  await water.click()
  await expect(preview.locator('.picnic-phrase')).toContainText('Can I have some water, please?')
  await preview.locator('.picnic-phrase').click()
  await expectClip('ask-water')
  await checkFamilySpacing()
  await next.click()
  await expect(preview.locator('.picnic-choice').first()).toHaveText('Juice')
  await expect(page.locator('#about')).toContainText(copies['pt-BR'].quote)
  await page.locator('.picnic-tips summary').click()
  await expect(page.locator('.notebook')).toBeVisible()
  await checkFamilySpacing()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

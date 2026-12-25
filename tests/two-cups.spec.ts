import { test, expect } from '@playwright/test'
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
    const name = new URL(response.url()).pathname.split('/').pop()
    if (name?.endsWith('.wav') && response.ok()) clips.push(name)
  })
  await page.goto('pt-br.html#lessons')
  await page.locator('.lesson-picker button').last().press('Enter')
  await page.locator('#island-lesson a').press('Enter')
  await expect(page).toHaveURL(/#family$/)
  const preview = page.locator('.picnic')
  const phrase = preview.locator('.picnic-speech')
  const next = preview.locator('.picnic-next')
  const water = preview.locator('.picnic-choice').filter({ hasText: 'Water' })
  const juice = preview.locator('.picnic-choice').filter({ hasText: 'Juice' })
  await expect(phrase).toHaveText('Water, please.')
  await juice.press('Enter')
  await expect(preview.getByRole('status')).toContainText('bolhinhas')
  expect(clips).toEqual([])
  await phrase.press('Enter')
  await expect.poll(() => clips).toContain('water-please.wav')
  await water.press('Enter')
  await expect(phrase).toBeFocused()
  await expect(phrase).toHaveText('Water! Thank you!')
  await next.press('Enter')
  await expect(phrase).toHaveText('What would you like?')
  await juice.press('Enter')
  await expect(phrase).toHaveText('Juice, please.')
  await preview.locator('.picnic-phrase').press('Enter')
  await expect.poll(() => clips).toContain('ask-juice.wav')
  await next.press('Enter')
  await expect(phrase).toHaveText('Juice, please.')
  await juice.click()
  await expect(phrase).toHaveText('Juice! Thank you!')
  await next.click()
  await water.click()
  await expect(preview.locator('.picnic-phrase')).toContainText('Can I have some water, please?')
  await next.click()
  await expect(preview.locator('.picnic-choice').first()).toHaveText('Juice')
  await expect(page.locator('#about')).toContainText(copies['pt-BR'].quote)
  await page.locator('.picnic-tips summary').click()
  await expect(page.locator('.notebook')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

import { expect, type Page } from '@playwright/test'

// Plays the six games on the map. Use reduced motion and no WebGL to keep it short.
export async function earnAll(page: Page) {
  const stop = page.locator('.world-stop')
  const games = [
    async () => {
      for (let tap = 0; tap < 3; tap++) await page.locator('.egg-tap').press('Enter')
      await page.locator('.egg-names button').first().press('Enter')
    },
    async () => {
      await page.locator('.picnic-choice').first().press('Enter')
      await page.locator('.picnic-next').press('Enter')
      await page.locator('.picnic-choice').first().press('Enter')
    },
    async () => {
      await page.locator('[data-fruit=apple]').press('Enter')
      await page.locator('[data-fruit=banana]').press('Enter')
      await page.locator('.fruit-give').press('Enter')
    },
    async () => {
      const jump = page.locator('#stage [data-cmd=jump]')
      await expect(jump).toBeEnabled({ timeout: 15_000 })
      await jump.press('Enter')
    },
    async () => {
      const dance = page.locator('#stage [data-cmd=dance]')
      await expect(dance).toBeEnabled({ timeout: 15_000 })
      await dance.press('Enter')
    },
    async () => {
      await page.locator('[data-word=in]').press('Enter')
      await page.locator('[data-word=on]').press('Enter')
    },
  ]
  for (const [i, play] of games.entries()) {
    await stop.nth(i).press('Enter')
    await play()
    await page.locator('#to-map').press('Enter')
    await expect(page.locator('.world-stars')).toHaveText(i + 1 + '/6')
  }
}

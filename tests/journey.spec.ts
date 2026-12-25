import { expect, test } from '@playwright/test'

test('map and camera-free table share the selected mission and its sticker', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    const requests: string[] = []
    Object.defineProperty(window, 'permissionsRequested', { value: requests })
    navigator.mediaDevices.getUserMedia = async () => {
      requests.push('camera')
      throw new Error('Unexpected camera access')
    }
    Object.defineProperty(navigator, 'xr', {
      value: {
        isSessionSupported: async () => true,
        requestSession: async () => {
          requests.push('AR')
          throw new Error('Unexpected AR request')
        },
      },
    })
  })
  await page.goto('./#journey')
  const map = page.locator('#journey')
  await map.locator('.place').nth(2).press('Enter')
  await map.getByRole('button', { name: 'AR preview' }).press('Enter')
  await expect(map.locator('canvas')).toBeVisible()
  await expect(map.locator('.journey-caption')).toHaveText('Dance!')
  await map.getByRole('button', { name: 'Jump!' }).press('Enter')
  await expect(map.locator('.journey-caption')).toHaveText('Jump!')
  await expect(map.locator('#moment')).toContainText('2/3')
  await expect(map.locator('.mission a')).toHaveAttribute('href', '#demo')
  await map.getByRole('button', { name: 'Map', exact: true }).click()
  await expect(map.locator('.place').first()).toHaveAttribute('aria-pressed', 'true')
  await expect(map.locator('canvas')).toHaveCount(0)
  expect(await page.evaluate(() => Reflect.get(window, 'permissionsRequested'))).toEqual([])
})

test('small-screen illustrated preview distinguishes future missions', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('pt-br.html#journey')
  const map = page.locator('#journey')
  await map.locator('.place').nth(1).click()
  await map.getByRole('button', { name: 'Prévia em RA' }).click()
  await expect(map.locator('.journey-picture')).toBeVisible()
  await expect(map.locator('.mission')).toContainText('em desenvolvimento')
  await map.getByRole('button', { name: 'Dance!' }).click()
  await expect(map.locator('.journey-caption')).toHaveText('Dance!')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await map.locator('.mission a').click()
  await expect(page).toHaveURL(/#demo$/)
})

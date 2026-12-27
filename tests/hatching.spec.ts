import { expect, test } from '@playwright/test'
import { hatchPose, hatchTime, type HatchStage } from '../scene/hatch-pose'

test('each tap leaves the egg in the pose where the next one starts', () => {
  for (const stage of [1, 2] as HatchStage[]) {
    const end = hatchPose(stage, hatchTime[stage])
    const next = hatchPose((stage + 1) as HatchStage, 0)
    for (const key of ['crack', 'peek', 'burst', 'leap'] as const)
      expect(next[key]).toBeCloseTo(end[key], 2)
  }
  expect(hatchPose(0, hatchTime[0]).crack).toBe(0)
  const born = hatchPose(3, hatchTime[3])
  expect([born.burst, born.born, born.hat]).toEqual([1, 1, 1])
  expect(born.leap).toBeCloseTo(0)
})

test('the egg waits for the child, hatches on the third tap and ignores extra taps', async ({
  page,
}) => {
  await page.goto('en/#how')
  const phone = page.locator('#sample-screen')
  await expect(page.locator('.hatch-stage')).toHaveAttribute('data-ready', 'true')
  await page.waitForTimeout(5000)
  await expect(phone).toHaveAttribute('data-scene', '0')
  await expect(phone.locator('.nest')).toHaveAttribute('data-hatch', '0')
  await page.locator('.tour-options button').first().click()
  await expect(phone.locator('.nest')).toHaveAttribute('data-hatch', '1')
  const box = (await phone.boundingBox())!
  // Keep tapping where the names will appear.
  for (let i = 0; i < 24; i++) {
    await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.88)
    await page.waitForTimeout(60)
  }
  await expect(phone).toHaveAttribute('data-scene', '1')
  await expect(phone.getByRole('button', { name: 'Mimi' })).toBeEnabled()
  await expect(phone).toHaveAttribute('data-scene', '1')
})

test('the tour hatches the egg in silence and a pause holds the hatching', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = function () {
      document.documentElement.dataset.played = this.src
      return Promise.resolve()
    }
  })
  await page.goto('es/#how')
  const phone = page.locator('#sample-screen')
  const toggle = phone.locator('.tour-toggle')
  await expect(page.locator('.hatch-stage')).toHaveAttribute('data-ready', 'true')
  await toggle.click()
  await expect(phone.locator('.nest')).toHaveAttribute('data-hatch', '3')
  await toggle.click()
  await page.waitForTimeout(3500)
  await expect(phone).toHaveAttribute('data-scene', '0')
  await toggle.click()
  await expect(phone).toHaveAttribute('data-scene', '1')
  await expect(page.locator('html')).not.toHaveAttribute('data-played', /./)
})

test('stills tell the same story without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('pt-br/#how')
  const phone = page.locator('#sample-screen')
  const still = page.locator('.hatch-sky img').last()
  for (const i of [0, 1, 2]) {
    await expect(still).toHaveAttribute('src', `/assets/egg-${i}.webp`)
    await phone.locator('.nest').click()
  }
  await expect(phone).toHaveAttribute('data-scene', '1')
  await expect(still).toHaveAttribute('src', '/assets/egg-3.webp')
})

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
  await page.goto('en/play/#hello')
  const phone = page.locator('.mission-dialog')
  await expect(page.locator('.hatch-stage')).toHaveAttribute('data-ready', 'true')
  await page.waitForTimeout(5000)
  await expect(phone.locator('.egg-names')).toHaveCount(0)
  await expect(phone.locator('.egg-mission')).toHaveAttribute('data-hatch', '0')
  await phone.locator('.egg-tap').click()
  await expect(phone.locator('.egg-mission')).toHaveAttribute('data-hatch', '1')
  const box = (await phone.boundingBox())!
  // Keep tapping where the names will appear.
  for (let i = 0; i < 24; i++) {
    await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.88)
    await page.waitForTimeout(60)
  }
  await expect(phone.locator('.egg-names')).toBeVisible()
  await expect(phone.getByRole('button', { name: 'Mimi' })).toBeEnabled()
  await expect(phone.locator('.egg-names')).toBeVisible()
})

test('each tap has its own shell sound and “Hello!” waits for the baby', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = function () {
      const { dataset } = document.documentElement
      const file = this.src
        .split('/')
        .pop()!
        .replace(/.wav.*/, '')
      dataset.played = [dataset.played, file + (this.muted ? ' (muted)' : '')].filter(Boolean).join(' ')
      return Promise.resolve()
    }
  })
  await page.goto('pt-br/jogar/#hello')
  const phone = page.locator('.mission-dialog')
  const played = page.locator('html')
  await expect(phone).toBeInViewport()
  await expect(played).not.toHaveAttribute('data-played', /./)
  for (const heard of ['egg-crack', 'egg-crack egg-peek', 'egg-crack egg-peek egg-hatch']) {
    await phone.locator('.egg-tap').click()
    await expect(played).toHaveAttribute('data-played', heard)
  }
  await expect(phone.locator('.egg-names')).toBeVisible()
  await expect(played).toHaveAttribute('data-played', 'egg-crack egg-peek egg-hatch')
  // The game's mute choice also silences the egg.
  await page.evaluate(() => localStorage.setItem('lubbli-site:muted', '1'))
  await page.reload()
  await page.locator('.world-stop').first().click()
  await phone.locator('.egg-tap').click()
  await expect(played).toHaveAttribute('data-played', 'egg-crack (muted)')
})

test('stills tell the same story without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('pt-br/jogar/#hello')
  const phone = page.locator('.mission-dialog')
  const still = page.locator('.hatch-sky img').last()
  for (const i of [0, 1, 2]) {
    await expect(still).toHaveAttribute('src', `/assets/egg-${i}.webp`)
    await phone.locator('.egg-tap').click()
  }
  await expect(phone.locator('.egg-names')).toBeVisible()
  await expect(still).toHaveAttribute('src', '/assets/egg-3.webp')
})

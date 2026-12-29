import { expect, test } from '@playwright/test'
import { hatchPose, hatchTime, hump, type HatchStage } from '../scene/hatch-pose'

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

test('a curve with no width stays flat instead of losing the character', () => {
  for (const moment of [-1, 0, 1]) expect(hump(moment, 0, 0)).toBe(0)
  expect(hump(0.5, 0, 1)).toBeCloseTo(1)
})

test('the egg waits for the child, hatches on the third tap and ignores extra taps', async ({
  page,
}) => {
  await page.goto('en/play/#hello')
  const story = page.locator('.story')
  await expect(story).toHaveAttribute('data-mode', 'live', { timeout: 30_000 })
  await page.waitForTimeout(5000)
  await expect(story).toHaveAttribute('data-beat', 'egg')
  await expect(page.locator('#story-egg')).toHaveText('Tap the egg')
  // The egg itself answers, and more taps can't choose a name by accident.
  const box = (await story.locator('canvas').boundingBox())!
  for (let i = 0; i < 24; i++) {
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await page.waitForTimeout(40)
  }
  await expect(story).toHaveAttribute('data-beat', 'name', { timeout: 30_000 })
  await expect(story.getByRole('button', { name: 'Mimi' })).toBeEnabled()
})

test('each tap has its own shell sound, and a muted game stays silent', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = function () {
      const { dataset } = document.documentElement
      const file = this.src.split('/').pop()!.split('.')[0]
      dataset.played = [dataset.played, file + (this.muted ? ' (muted)' : '')].filter(Boolean).join(' ')
      return Promise.resolve()
    }
  })
  await page.goto('pt-br/jogar/#hello')
  const played = page.locator('html')
  const egg = page.locator('#story-egg')
  await expect(egg).toBeInViewport()
  await expect(played).not.toHaveAttribute('data-played', /./)
  for (const heard of ['egg-crack', 'egg-crack egg-peek', 'egg-crack egg-peek egg-hatch']) {
    await egg.click()
    await expect(played).toHaveAttribute('data-played', heard)
  }
  await expect(page.locator('.story-name')).toHaveCount(3, { timeout: 30_000 })
  await expect(played).toHaveAttribute('data-played', 'egg-crack egg-peek egg-hatch')
  // The choice to mute a game also silences the egg.
  await page.evaluate(() => localStorage.setItem('lubbli-site:muted', '1'))
  await page.reload()
  await egg.click()
  await expect(played).toHaveAttribute('data-played', 'egg-crack (muted)')
})

test('stills tell the same story without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('pt-br/jogar/#hello')
  const still = page.locator('.story-stage > img')
  for (const i of [0, 1, 2]) {
    await expect(still).toHaveAttribute('src', `/assets/story-egg-${i}.webp`)
    await page.locator('#story-egg').click()
  }
  await expect(page.locator('.story-name')).toHaveCount(3)
  await expect(still).toHaveAttribute('src', '/assets/story-born.webp')
})

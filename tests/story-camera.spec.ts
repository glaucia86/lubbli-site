import { expect, test } from '@playwright/test'
import { storyCopy } from '../components/story-copy'
import { copies } from '../content'
import { fakeRoom } from './fake-room'

test('the camera continues the same story on the table and gives it back to the screen', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await fakeRoom(page)
  const room = (change: object = {}) =>
    page.evaluate((change) => {
      const { asked, ended } = Object.assign(Reflect.get(window, 'room'), change)
      return { asked, ended }
    }, change)
  await page.goto('pt-br/jogar/#water')
  const story = page.locator('.story')
  const status = story.locator('.story-tray [role=status]')
  const t = storyCopy['pt-BR']
  await expect(story).toHaveAttribute('data-mode', 'calm')
  await story.locator('[data-thing=juice]').click()
  await expect(status).toHaveText(t.hint.water)
  await page.locator('#on-table').press('Enter')
  await expect(story).toHaveAttribute('data-place', 'table')
  expect(await room()).toEqual({ asked: 0, ended: 0 })

  await room({ table: false })
  await page.locator('#start-ar').press('Enter')
  await expect(status).toHaveText(copies['pt-BR'].arScan)
  await expect(page.locator('#place-story')).toHaveCount(0)
  await room({ table: true })
  await page.locator('#place-story').click()
  await expect(story).toHaveAttribute('data-room', 'placed')
  await expect(status).toHaveText(t.hint.water)

  // The turn waits while the phone can't see the table.
  await room({ seen: false })
  await expect(status).toHaveText(t.lost)
  await expect(story.locator('[data-thing=water]')).toBeHidden()
  await room({ seen: true })
  await expect(status).toHaveText(t.hint.water)
  await story.locator('[data-thing=water]').click()
  await expect(story).toHaveAttribute('data-beat', 'choose')

  await page.locator('#exit-ar').click()
  await expect(story).toHaveAttribute('data-place', 'table')
  await expect(page.locator('#start-ar')).toBeFocused()
  await expect(story).toHaveAttribute('data-beat', 'choose')
  expect(await room()).toEqual({ asked: 1, ended: 1 })
  await page.locator('#on-screen').click()
  await story.locator('[data-thing=juice]').click()
  await expect(story).toHaveAttribute('data-beat', 'serve')
})

test('a finger on the cup in the room serves it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await fakeRoom(page)
  await page.goto('en/play/#water')
  await page.locator('#on-table').click()
  await page.locator('#start-ar').click()
  await page.locator('#place-story').click()
  const story = page.locator('.story')
  await expect(story).toHaveAttribute('data-room', 'placed')
  // Aim at the middle of each cup: 4 cm of table for each unit of the scene.
  const touch = (x: number, y: number, z: number) =>
    page.evaluate(
      ([x, y, z]) => {
        const { session, frame } = Reflect.get(window, 'room')
        const [tx, ty, tz] = [x * 0.04, -0.6 + (y + 1.14) * 0.04, -1 + z * 0.04]
        const long = Math.hypot(tx, ty, tz)
        const back = [-tx / long, -ty / long, -tz / long]
        const matrix = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, ...back, 0, 0, 0, 0, 1])
        const event = Object.assign(new Event('select'), {
          frame,
          inputSource: { targetRaySpace: { ray: { matrix } } },
        })
        session.dispatchEvent(event)
      },
      [x, y, z],
    )
  await touch(3.6, 0, 0.9)
  await expect(story).toHaveAttribute('data-beat', 'order')
  await touch(1.12, 0.85, 2.05)
  await expect(story.locator('.story-tray [role=status]')).toHaveText(storyCopy.en.hint.water)
  await touch(-1.72, 0.85, 1.95)
  await expect(story).toHaveAttribute('data-beat', 'choose')
})

test('a tap while looking for the table leaves the egg alone', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await fakeRoom(page)
  await page.goto('en/play/#table')
  await page.locator('#start-ar').click()
  await expect(page.locator('#place-story')).toBeVisible()
  const tap = () =>
    page.evaluate(() => {
      const { session, frame } = Reflect.get(window, 'room')
      session.dispatchEvent(
        Object.assign(new Event('select'), { frame, inputSource: { targetRaySpace: {} } }),
      )
    })
  await tap()
  await page.locator('#place-story').click()
  await expect(page.locator('.story')).toHaveAttribute('data-room', 'placed')
  await expect(page.locator('#story-egg')).toHaveText('Tap the egg')
  await tap()
  await expect(page.locator('#story-egg')).toHaveText('Tap again')
})

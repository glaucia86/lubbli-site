import { expect, test } from '@playwright/test'
import { chapters } from '../components/lessons'
import { copies } from '../content'

test('the proposed cycle spans twelve adventures and separates the pilot from the full party', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  if (isMobile) await page.setViewportSize({ width: 320, height: 670 })
  await page.goto('pt-br/familias/#lessons')
  const path = page.locator('#lessons')
  const catalog = path.locator('.lesson-toggle')
  await expect(catalog).toHaveAttribute('aria-expanded', 'true')
  await catalog.press('Enter')
  await expect(path.locator('.chapter-picker')).toBeHidden()
  await catalog.press('Enter')
  const parts = path.locator('.chapter-picker button')
  const picker = path.locator('.lesson-picker button')
  await expect(parts).toHaveText([
    'O primeiro ninho',
    'O piquenique',
    'A criança lidera',
    'O jardim e a festa',
  ])
  for (const [n, chapter] of chapters.entries()) {
    await parts.nth(n).press('Enter')
    await expect(picker).toHaveCount(3)
    for (const [i, lesson] of chapter.lessons.entries()) {
      await picker.nth(i).press('Enter')
      await expect(picker.nth(i)).toHaveAttribute('aria-pressed', 'true')
      await expect(path.locator('.lesson-number')).toHaveText(
        'Aventura ' + String(3 * n + i + 1).padStart(2, '0'),
      )
      await expect(path.locator('dd')).toHaveText([...lesson.examples])
      await expect(path.locator('article p')).toHaveText(lesson.scene[1])
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        .toBe(true)
    }
  }
  await path.locator('summary').click()
  await expect(path.locator('details p')).toContainText('01, 02, 03 e 07')
  await parts.first().click()
  await picker.last().click()
  await expect(path.locator('dd')).toHaveText([
    'Water!',
    'Water, please.',
    'Can I have some water, please?',
  ])
  await parts.nth(1).click()
  await picker.first().click()
  await path.locator('#island-lesson a').press('Enter')
  await expect(page).toHaveURL('pt-br/jogar/')
  await expect(page.locator('.fruit-game')).toHaveAttribute('data-stage', 'listen')
})

test('the eleven introductions cover 22 distinct targets before the party review', () => {
  const lessons = chapters.flatMap((chapter) => [...chapter.lessons])
  const terms = lessons.slice(0, 11).flatMap((lesson) => lesson.terms.split(' · '))
  expect(terms).toEqual([
    'hello',
    'come here',
    'leaf',
    'flower',
    'water',
    'juice',
    'apple',
    'banana',
    'more',
    'all done',
    'give me',
    'here you are',
    'jump',
    'dance',
    'go',
    'stop',
    'my turn',
    'your turn',
    'red',
    'blue',
    'in',
    'on',
  ])
  expect(terms).toEqual(expect.arrayContaining(lessons[11].terms.split(' · ')))
})

for (const [url, locale, inside, above] of [
  ['en/families/#lessons', 'en', 'inside the box', 'on the lid'],
  ['pt-br/familias/#lessons', 'pt-BR', 'dentro da caixa', 'em cima da tampa'],
  ['es/familias/#lessons', 'es', 'dentro de la caja', 'sobre la tapa'],
] as const) {
  test(
    'the hiding place keeps the leaf in place without sensors · ' + locale,
    async ({ page, isMobile, browserName }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      if (isMobile) await page.setViewportSize({ width: 320, height: 684 })
      if (locale === 'es')
        await page.addInitScript(() => {
          HTMLCanvasElement.prototype.getContext = () => null
        })
      await page.addInitScript(() => {
        for (const [object, key] of [
          [navigator.mediaDevices, 'getUserMedia'],
          [navigator.xr, 'requestSession'],
        ] as const) {
          if (object)
            Object.defineProperty(object, key, {
              value: () => {
                document.documentElement.dataset.sensor = key
                throw new Error('Unexpected sensor request')
              },
            })
        }
      })
      await page.goto(url)
      const activity = page.locator('#hiding-place')
      await expect(activity).toHaveCount(0)
      // The course opens once the page has read its address. A hidden button can't take the key.
      await expect(page.locator('.lesson-sample')).toBeVisible()
      // Let the page draw once. No one presses Enter before the first frame.
      await page.evaluate(
        () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
      )
      await page.locator('.lesson-sample').press('Enter')
      await expect(page.locator('.lesson-picker button').nth(1)).toHaveAttribute('aria-pressed', 'true')
      await expect(page.locator('.lesson-picker button').nth(1)).toBeFocused()
      await expect(activity.getByRole('status')).toContainText(inside)
      await expect(activity.locator('#hiding-sentence')).toBeHidden()
      if (locale === 'es') await expect(activity.locator('.hiding-picture')).toBeVisible()
      if (locale === 'pt-BR' && browserName === 'chromium')
        await expect(activity.locator('canvas')).toHaveCSS('opacity', '1')
      const on = activity.getByRole('button', { name: 'on', exact: true })
      if (isMobile) await on.tap()
      else await on.press('Space')
      await expect(on).toHaveAttribute('aria-pressed', 'true')
      await activity.locator('[data-scene="table"]').press('Enter')
      await expect(activity).toHaveAttribute('data-setting', 'table')
      await expect(activity).toHaveAttribute('data-position', 'on')
      await expect(activity.getByRole('status')).toContainText(above)
      await activity.locator('.hiding-clue').click()
      await expect(activity.locator('#hiding-sentence')).toHaveText('Put it on the box.')
      await activity.getByRole('button', { name: 'in', exact: true }).press('Enter')
      await expect(activity.locator('#hiding-sentence')).toHaveText('Put it in the box.')
      await activity.locator('[data-scene="island"]').click()
      await expect(activity).toHaveAttribute('data-position', 'in')
      const skills = activity.locator('.hiding-skills button')
      await expect(skills).toHaveCount(6)
      await skills.last().press('Enter')
      await expect(skills.last()).toHaveAttribute('aria-pressed', 'true')
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await expect(page.locator('html')).not.toHaveAttribute('data-sensor', /.+/)
      await page.locator('.lesson-picker button').last().press('Enter')
      await expect(activity).toHaveCount(0)
      await expect(page.locator('.lesson-review')).toBeVisible()
    },
  )
}

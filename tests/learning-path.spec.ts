import { expect, test } from '@playwright/test'
import { chapters } from '../components/lessons'

test('the proposed cycle spans twelve adventures and separates the pilot from the full party', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  if (isMobile) await page.setViewportSize({ width: 320, height: 670 })
  await page.goto('pt-br.html#lessons')
  const path = page.locator('#lessons')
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
  await expect(page.locator('#words')).toContainText('atividades extras do site')
})

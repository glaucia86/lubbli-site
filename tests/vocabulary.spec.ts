import { test, expect } from '@playwright/test'
import { topics } from '../components/topic-copy'

test('six illustrated topics lead to English phrases and a game in the selected language', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  if (isMobile) await page.setViewportSize({ width: 320, height: 670 })
  const words = Object.values(topics).flatMap((t) => t.words.map((w) => w[0]))
  expect(new Set(words).size).toBe(36)
  for (const [lang, route, i] of [
    ['en', '', 0],
    ['pt-BR', 'pt-br.html', 1],
    ['es', 'es.html', 2],
  ] as const) {
    await page.goto('./' + route + '#words')
    const area = page.locator('#words')
    const groups = area.locator('.topic-list')
    await expect(groups.getByRole('button')).toHaveCount(6)
    for (const topic of Object.values(topics)) {
      await groups.getByRole('button', { name: topic.label[i], exact: true }).press('Enter')
      await expect(area.locator('.word-tip')).toContainText(topic.prompt[i])
      await expect(area.locator('.word-buttons button')).toHaveText(topic.words.map((w) => w[0]))
      const word = topic.words.at(-1)!
      await area.locator('.word-buttons').getByRole('button', { name: word[0] }).click()
      await expect(area.locator('mark')).toHaveText(new RegExp(word[0], 'i'))
      await expect(area.locator('.example-line')).toContainText(word[3 + i])
    }
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      .toBe(true)
    await area.locator('a.forward').click()
    await expect(page).toHaveURL('familias.html?lang=' + lang)
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    const game = page.locator('.topic-game')
    await expect(game.locator('.word-prompt')).toContainText('dog')
    await game.getByRole('button', { name: topics.family.label[i], exact: true }).click()
    await expect(game.locator('[data-solved=false] .toy').first()).toBeVisible()
    await game.getByRole('button', { name: topics.animals.label[i], exact: true }).press('Enter')
    await expect(game.locator('[data-solved=true]')).toContainText(topics.animals.label[i])
    await game.locator('.word-feedback button').click()
    await expect(game.locator('.word-prompt')).toContainText('mom')
    await expect(game.locator('[aria-pressed=true]')).toHaveCount(0)
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      .toBe(true)
  }
})

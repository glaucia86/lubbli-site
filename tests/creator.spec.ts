import { test, expect } from '@playwright/test'
import { copies } from '../content'

test('the creator’s story connects games, engineering and play on a device in each language', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  if (isMobile) await page.setViewportSize({ width: 320, height: 670 })
  for (const [lang, prefix] of [
    ['en', ''],
    ['pt-BR', 'pt-br/'],
    ['es', 'es/'],
  ] as const) {
    const t = copies[lang]
    await page.goto(prefix + 'about.html')
    await expect(page.locator('.creator-start')).toContainText('Carmen Sandiego')
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', t.story.meta)
    await expect(page.locator('.creator-engineering')).toContainText('Microsoft')
    await expect(page.locator('.creator-engineering')).toContainText('WebXR')
    await expect(page.locator('.note-quote')).toContainText(t.quote)
    await expect(page.locator('body')).not.toContainText(/\bLubbli\b/, { useInnerText: true })
    await page.locator('.story-open').press('Enter')
    await expect(page).toHaveURL(/#storybook$/)
    const [prev, next] = [
      page.locator('.book-turn button').first(),
      page.locator('.book-turn button').last(),
    ]
    await expect(prev).toBeDisabled()
    for (const [heading, body, alt] of t.story.pages) {
      await expect(page.locator('#book-text h3')).toHaveText(heading)
      await expect(page.locator('#book-text')).toContainText(body)
      await expect(page.locator('.book-art img')).toHaveAttribute('alt', alt)
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        .toBe(true)
      await next.press('Enter')
    }
    await expect(prev).toBeDisabled()
    await next.press('Enter')
    await prev.press('Enter')
    await expect(page.locator('#book-text h3')).toHaveText(t.story.pages[0][0])
    await expect(page.locator('.story-actions .forward')).toHaveAttribute(
      'href',
      '/lubbli-site/familias.html?lang=' + lang,
    )
  }
})

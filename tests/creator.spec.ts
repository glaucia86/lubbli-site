import { test, expect } from '@playwright/test'
import { copies, home, locales, storyUrl } from '../content'

test('the About page puts the app first and introduces its creator briefly in each language', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  if (isMobile) await page.setViewportSize({ width: 320, height: 670 })
  for (const lang of locales) {
    const t = copies[lang]
    await page.goto(storyUrl(lang))
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', t.story.meta)
    await expect(page.locator('h1 .wordmark')).toBeVisible()
    await expect(page.locator('.creator-start .btn')).toHaveAttribute('href', home(lang) + '#play')
    const method = page.getByRole('region', { name: t.story.method })
    await expect(method.getByRole('listitem')).toHaveCount(3)
    await expect(method).toContainText('Cambridge English')
    const creator = page.getByRole('region', { name: t.story.creator })
    await expect(creator).toContainText('Glaucia Lemos')
    await expect(creator).toContainText('Microsoft')
    await expect(creator.getByRole('link', { name: t.story.linkedin })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/glaucialemos/',
    )
    await expect(creator.getByRole('link', { name: t.story.profile })).toHaveAttribute(
      'href',
      `https://glaucialemos.dev/${lang.slice(0, 2)}/projetos`,
    )
    await expect(page.locator('a[href*="linkedin.com"]')).toHaveCount(1)
    await expect(page.locator('main')).not.toContainText(/Applied AI|MCP|RAG|LangChain/)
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
  }
})

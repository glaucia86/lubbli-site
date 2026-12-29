import { test, expect } from '@playwright/test'
import { activityUrl, copies, locales, storyUrl } from '../content'

test('the creator’s story connects language learning and applied AI in each language', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  if (isMobile) await page.setViewportSize({ width: 320, height: 670 })
  for (const lang of locales) {
    const t = copies[lang]
    await page.goto(storyUrl(lang))
    await expect(page.locator('.creator-start')).toContainText('Carmen Sandiego')
    await expect(page.locator('.creator-start')).toContainText(/gamifi/i)
    await expect(page.locator('.creator-start')).toContainText(t.appDescription, { ignoreCase: true })
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', t.story.meta)
    await page.getByRole('link', { name: t.story.projects }).press('Enter')
    await expect(page).toHaveURL(/#engineering$/)
    const profile = page.getByRole('region', { name: 'Applied AI Engineer' })
    await expect(profile.locator('h2')).toBeInViewport()
    await expect(profile.getByRole('link', { name: t.activity.contact })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/glaucialemos/',
    )
    await expect(profile.getByRole('link', { name: t.story.profile })).toHaveAttribute(
      'href',
      `https://glaucialemos.dev/${lang.slice(0, 2)}/projetos`,
    )
    await expect(page.locator('footer a[href*="linkedin.com"]')).toHaveCount(0)
    await expect(profile).not.toContainText('Principal Software Engineer')
    await expect(profile).toContainText('Microsoft')
    await expect(profile).toContainText(t.story.leadership)
    await expect(profile).toContainText('Model Context Protocol (MCP)')
    await expect(profile.getByTitle(/WebXR/)).toHaveAttribute(
      'href',
      'https://github.com/glaucia86/lubbli-site',
    )
    await expect(profile.getByRole('link', { name: /Sabor da Maria/ })).toHaveAttribute(
      'href',
      'https://github.com/glaucia86/sabor-da-maria-hermes-agent',
    )
    await expect(profile.getByRole('link', { name: t.story.search })).toHaveAttribute(
      'href',
      'https://github.com/glaucia86/rag-search-ingestion-langchainjs-gemini',
    )
    await expect(profile).toContainText('Salim Laimeche')
    await expect(profile.getByTitle(/Building Agentic AI Apps/)).toHaveAttribute(
      'href',
      /^https:\/\/www\.packtpub\.com\/.*9781806700936$/,
    )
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
    await expect(page.locator('.story-actions .forward')).toHaveAttribute('href', activityUrl(lang))
  }
})

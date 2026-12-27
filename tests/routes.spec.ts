import { expect, test } from '@playwright/test'

test.use({ reducedMotion: 'reduce' })

for (const [locale, start, family, story, privacy] of [
  ['en', 'en/', 'families/', 'about/', 'privacy/'],
  ['pt-BR', 'pt-br/', 'familias/', 'sobre/', 'privacidade/'],
  ['es', 'es/', 'familias/', 'sobre/', 'privacidad/'],
]) {
  test('bookmarks still open the right language and section in ' + locale, async ({ page }) => {
    const old = locale === 'en' ? '' : start
    const oldHome = old ? old.slice(0, -1) + '.html' : 'index.html'
    const pages = [
      [oldHome, start, '#family'],
      [old + 'about.html', start + story, '#storybook'],
      [old + 'privacy.html', start + privacy, '#email'],
      ['familias.html?lang=' + locale, start + family, '#family-heading'],
    ]
    for (const [bookmark, path, hash] of pages) {
      await page.goto(bookmark + hash, { waitUntil: 'commit' })
      await expect(page).toHaveURL(path + hash)
      await expect(page.locator('html')).toHaveAttribute('lang', locale)
      await expect(page.locator(hash)).toBeVisible()
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        'https://lubbli.com/' + path,
      )
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
        'content',
        'https://lubbli.com/' + path,
      )
      await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(4)
    }
    await expect(page.locator('#family-heading')).toBeInViewport()
    await expect(page.locator('.fruit-game')).toHaveAttribute('data-stage', 'listen')
  })
}

test('links retain other parameters and fragments when changing languages', async ({ page }) => {
  await page.goto('./?lang=pt-BR#words')
  await expect(page).toHaveURL('pt-br/familias/#family-heading')
  await expect(page.locator('#family-heading')).toBeInViewport()
  await page.goto('./?lang=pt-BR#journey')
  await expect(page).toHaveURL('pt-br/#journey')
  await page.goto('familias.html?lang=pt-BR&preview=brevo#launch', { waitUntil: 'commit' })
  await expect(page).toHaveURL('pt-br/familias/?preview=brevo#launch')
  await expect(page.locator('.release-draft')).toBeVisible()
  await page.locator('#family-lang').press('Enter')
  await page.locator('#languages button[lang="es"]').press('Enter')
  await expect(page).toHaveURL('es/familias/?preview=brevo#launch')
  await expect(page.locator('html')).toHaveAttribute('lang', 'es')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'es')
  await expect(page.locator('.release-draft')).toBeVisible()
})

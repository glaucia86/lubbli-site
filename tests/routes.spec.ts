import { expect, test } from '@playwright/test'
import { activityUrl, campaignUrl, copies, home, locales, playUrl, storyUrl } from '../content'
import { launchCopy } from '../components/launch-copy'

test.use({ reducedMotion: 'reduce' })

test('the app introduction matches the family guide, campaign, footer and shared links', async ({
  request,
}) => {
  for (const locale of locales) {
    const phrase = copies[locale].appDescription
    for (const path of [home, campaignUrl, activityUrl, storyUrl]) {
      const html = await (await request.get(path(locale))).text()
      const description = html.match(/<meta property="og:description" content="([^"]+)"/)?.[1]
      expect(description?.toLowerCase()).toContain(phrase.toLowerCase())
      if (path !== storyUrl)
        expect(html.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1].replace(/<[^>]+>/g, '')).toBe(phrase)
      if (path !== campaignUrl) expect(html.match(/<footer.*?<\/footer>/)?.[0]).toContain(phrase)
    }
    expect(launchCopy[locale].shareText).toContain(phrase)
    expect(launchCopy[locale].shareLive).toContain(phrase)
  }
})

for (const [locale, start, family, story, privacy] of [
  ['en', 'en/', 'families/', 'about/', 'privacy/'],
  ['pt-BR', 'pt-br/', 'familias/', 'sobre/', 'privacidade/'],
  ['es', 'es/', 'familias/', 'sobre/', 'privacidad/'],
]) {
  test('bookmarks still open the right language and section in ' + locale, async ({ page }) => {
    const old = locale === 'en' ? '' : start
    const oldHome = old ? old.slice(0, -1) + '.html' : 'en/index.html'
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

test('the root and old links without a language open in Portuguese', async ({ page, request }) => {
  // Messaging apps read this HTML without running scripts.
  const html = await (await request.get('./')).text()
  expect(html).toContain('<html lang="pt-BR"')
  expect(html).toContain('<title>Lubbli · Um app para crianças aprenderem inglês</title>')
  expect(html).toContain('https://lubbli.com/assets/share-pt-br.jpg')
  expect(html).toMatch(/<link rel="canonical" href="https:\/\/lubbli\.com\/pt-br\/"/)
  for (const [old, now] of [
    ['index.html#family', 'pt-br/#family'],
    ['familias.html#family-heading', 'pt-br/familias/#family-heading'],
  ]) {
    await page.goto(old, { waitUntil: 'commit' })
    await expect(page).toHaveURL(now)
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  }
})

test('links retain other parameters and fragments when changing languages', async ({ page }) => {
  await page.goto('./?lang=pt-BR#words')
  await expect(page).toHaveURL('pt-br/familias/#family-heading')
  await expect(page.locator('#family-heading')).toBeInViewport()
  await page.goto('./?lang=pt-BR#journey')
  await expect(page).toHaveURL('pt-br/jogar/')
  await page.goto('es/#lessons')
  await expect(page).toHaveURL('es/familias/#lessons')
  await expect(page.locator('.chapter-picker')).toBeVisible()
  await page.goto('en/#play')
  await expect(page.locator('#stage')).toHaveAttribute('data-mode', 'puddle')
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

test('course and plan links open the same place in every language', async ({ page }) => {
  for (const locale of locales) {
    await page.goto(home(locale) + '#journey')
    await expect(page).toHaveURL(playUrl(locale))
    await expect(page.locator('.world-title .tag')).toHaveText(copies[locale].world.preview)
    await page.goto(home(locale) + '#lessons')
    await expect(page).toHaveURL(activityUrl(locale) + '#lessons')
    await expect(page.locator('.chapter-picker')).toBeVisible()
  }
  const plans = page.locator('#plans')
  await page.goto('pt-br/familias/#plans')
  await expect(plans.locator('button[aria-controls="android-brasil"]')).toHaveAttribute(
    'aria-expanded',
    'false',
  )
  await page.goto('pt-br/familias/?from=link#android-brasil')
  for (const locale of locales) {
    await page.locator('#family-lang').press('Enter')
    await page.locator(`#languages button[lang="${locale}"]`).press('Enter')
    await expect(page).toHaveURL(activityUrl(locale) + '?from=link#android-brasil')
    await expect(plans.locator('button[aria-controls="android-brasil"]')).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    await expect(plans.getByRole('article')).toHaveCount(3)
  }
})

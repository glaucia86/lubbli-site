import { expect, test } from '@playwright/test'
import { approvedForms, publishedStores } from '../components/launch-config'
import { familyCopy } from '../app/(english)/familias/family-copy'
import { launchCopy } from '../components/launch-copy'

const locales = ['en', 'pt-BR', 'es'] as const

test('a missing or untrusted URL never enables a signup or a fake store badge', () => {
  const base = 'https://example.sibforms.com/serve/' + 'a'.repeat(44)
  const forms = { en: base, es: base + 'b', 'pt-BR': base + 'c' }
  expect(approvedForms(forms)).toEqual(forms)
  for (const url of [
    undefined,
    '',
    forms.es,
    'https://brevo.example/',
    base.replace('https:', 'http:'),
    base.replace('.com/', '.com.example/'),
    base + '?key=abc',
  ]) {
    expect(approvedForms({ ...forms, en: url })).toBeNull()
  }
  const android = 'https://play.google.com/store/apps/details?id=example.lubbli'
  const iphone = 'https://apps.apple.com/br/app/lubbli/id123456789'
  expect(publishedStores({ android, iphone: android })).toEqual({ android, iphone: undefined })
  expect(publishedStores({ android: iphone, iphone })).toEqual({ android: undefined, iphone })
  expect(publishedStores({ android: android.replace('.com/', '.com.example/'), iphone: '#' })).toEqual({
    android: undefined,
    iphone: undefined,
  })
})

test('direct links keep the game printable and language changes preserve the return destination', async ({
  baseURL,
  page,
}) => {
  const external: string[] = []
  const site = new URL(baseURL!).origin
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (url.origin === site) return route.continue()
    external.push(url.hostname)
    return route.abort()
  })
  await page.goto('./familias.html?lang=pt-BR')
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await page.locator('#listen').click()
  await expect(page.locator('#listen')).toContainText(familyCopy['pt-BR'].replay)
  await expect(page.locator('audio')).toHaveAttribute('src', /\/jump\.wav$/)

  for (const lang of locales) {
    const copy = familyCopy[lang]
    await page.locator('#family-lang').selectOption(lang)
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(page).toHaveURL('familias.html?lang=' + lang)
    await expect(page.locator('#back')).toHaveAttribute('href', /#family$/)
    await expect(page.locator('.family-instructions li')).toHaveCount(3)
    await expect(page.locator('.family-instructions')).toContainText('Jump!')
    for (const [label, heading] of copy.moments) {
      const button = page.getByRole('button', { name: label, exact: true })
      await button.click()
      await expect(button).toHaveAttribute('aria-pressed', 'true')
      await expect(page.locator('#family-moment h3')).toHaveText(heading)
    }
    await expect(page.locator('.family-access article')).toHaveCount(2)
    await expect(page.locator('.family-access')).toContainText(copy.paid)
    await expect(page.locator('.release-badges li')).toHaveCount(2)
    await expect(page.locator('.release-badges button')).toHaveCount(0)
    await expect(page.locator('iframe')).toHaveCount(0)
    await page.emulateMedia({ media: 'print' })
    await expect(page.locator('.family-instructions')).toBeVisible()
    for (const selector of ['#launch', '#listen', '#print', '.family-access', '#contact']) {
      await expect(page.locator(selector)).toBeHidden()
    }
    await page.emulateMedia({ media: 'screen' })
  }
  expect(external).toEqual([])
})

test('launch links preserve context and only an explicit adult action can load a Brevo form', async ({
  page,
}) => {
  const calls: string[] = []
  await page.route('https://*.sibforms.com/**', (route) => {
    calls.push(route.request().url())
    return route.fulfill({ contentType: 'text/html', body: '<p>Local fixture</p>' })
  })
  await page.goto('./familias.html?lang=es#launch')
  await expect(page.locator('#back')).toHaveAttribute('href', '/lubbli-site/es.html#launch')
  await page.locator('#family-lang').selectOption('pt-BR')
  await expect(page.locator('#back')).toHaveAttribute('href', '/lubbli-site/pt-br.html#launch')
  await expect(page).toHaveURL('familias.html?lang=pt-BR#launch')
  await expect(page.locator('iframe')).toHaveCount(0)
  expect(calls).toHaveLength(0)
  const toggle = page.locator('[aria-controls="release-notify"]')
  if (await toggle.count()) {
    await toggle.click()
    const select = page.locator('#release-notify select')
    await expect(select).toHaveValue('pt-BR')
    for (const lang of ['pt-BR', 'en', 'es'] as const) {
      await select.selectOption(lang)
      await expect(page.locator('#release-notify iframe')).toHaveAttribute(
        'title',
        launchCopy[lang].formTitle,
      )
      await expect(page.frameLocator('#release-notify iframe').getByText('Local fixture')).toBeVisible()
    }
    expect(new Set(calls).size).toBe(3)
    await toggle.click()
    await expect(page.locator('iframe')).toHaveCount(0)
  } else {
    await expect(page.locator('.release-pending')).toHaveText(launchCopy['pt-BR'].pending)
    await expect(page.locator('input,form,iframe')).toHaveCount(0)
    await page.locator('.release-alerts summary').click()
    await expect(page.locator('.release-alerts details')).toContainText(launchCopy['pt-BR'].retention)
    await expect(page.locator('#contact')).toBeVisible()
    expect(calls).toHaveLength(0)
  }
  await page.setViewportSize({ width: 320, height: 640 })
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    .toBe(true)
})

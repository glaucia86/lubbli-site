import { expect, test } from '@playwright/test'
import { approvedForms, publishedStores } from '../components/launch-config'
import { familyCopy } from '../app/[lang]/[section]/family-copy'
import { launchCopy } from '../components/launch-copy'
import { planCopy } from '../components/plan-copy'
import { activityUrl, copies, home, locales, playUrl } from '../content'

test('a missing or untrusted URL never enables a signup or a fake store badge', () => {
  const base = 'https://example.sibforms.com/serve/' + 'a'.repeat(44)
  const forms = { en: base, es: base + 'b', 'pt-BR': base + 'c' }
  expect(approvedForms(forms)).toEqual(forms)
  const embedded = { ...forms, en: base.replace('/serve/', '/v2/serve/') + '==' }
  expect(approvedForms(embedded)).toEqual({ ...forms, en: base + '==' })
  for (const url of [
    undefined,
    '',
    forms.es,
    forms.es.replace('/serve/', '/v2/serve/'),
    'https://brevo.example/',
    base.replace('https:', 'http:'),
    base.replace('.com/', '.com.example/'),
    base.replace('/serve/', '/v3/serve/'),
    embedded.en + '#ref',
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
  await page.goto('pt-br/familias/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await page.locator('#listen').click()
  await expect(page.locator('#listen')).toContainText(familyCopy['pt-BR'].replay)
  await expect(page.locator('audio')).toHaveAttribute('src', /\/jump\.wav\?v=[a-f0-9]{12}$/)

  for (const lang of locales) {
    const copy = familyCopy[lang]
    await page.locator('#family-lang').click()
    await page.locator(`#languages button[lang="${lang}"]`).click()
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(page).toHaveURL(activityUrl(lang))
    await expect(page.locator('#back')).toHaveAttribute('href', home(lang) + '#family')
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
      'href',
      'https://lubbli.com' + activityUrl(lang),
    )
    await expect(page.locator('.family-instructions li')).toHaveCount(3)
    await expect(page.locator('.family-instructions')).toContainText('Jump!')
    for (const [label, heading] of copy.moments) {
      const button = page.getByRole('button', { name: label, exact: true })
      await button.click()
      await expect(button).toHaveAttribute('aria-pressed', 'true')
      await expect(page.locator('#family-moment h3')).toHaveText(heading)
    }
    await expect(page.locator('#plans button[aria-controls="android-brasil"]')).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    await expect(page.locator('#plans')).not.toContainText('R$')
    await expect(page.locator('.release-badges li')).toHaveCount(2)
    await expect(page.locator('.release-badges button')).toHaveCount(0)
    await expect(page.locator('iframe')).toHaveCount(0)
    await expect(page.locator('#release-letter-title')).toHaveText(launchCopy[lang].letter)
    await expect(page.locator('.release-alerts summary')).toHaveText(launchCopy[lang].privacy)
    await page.emulateMedia({ media: 'print' })
    await expect(page.locator('.family-instructions')).toBeVisible()
    for (const selector of [
      '#launch',
      '#listen',
      '#print',
      '#plans',
      '#family-guide',
      '#lessons',
      '#faq',
      '#parent-hub',
      '#contact',
      'footer',
      '.family-games',
    ]) {
      await expect(page.locator(selector)).toBeHidden()
    }
    await page.emulateMedia({ media: 'screen' })
  }
  expect(external).toEqual([])
})

test('selected word carries through listening, family examples and the printable activity', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('en/families/')
  const footer = page.getByRole('contentinfo')
  await expect(footer).toBeVisible()
  await expect(footer.locator('a[href$="/cancelar/"], a[href$="/cancel/"]')).toBeVisible()
  await expect(footer.locator('a[href="mailto:hello@lubbli.com"]')).toBeVisible()
  await expect(footer.locator('a[href="#launch"]')).toBeVisible()
  for (const [id, word, lang, story] of [
    ['dance', 'Dance!', 'pt-BR', 'pt-br/sobre/'],
    ['spin', 'Spin!', 'es', 'es/sobre/'],
    ['jump', 'Jump!', 'en', 'en/about/'],
  ] as const) {
    const button = page.getByRole('button', { name: word, exact: true })
    await button.press('Enter')
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('audio')).toHaveAttribute(
      'src',
      new RegExp('/assets/' + id + '\\.wav\\?v=[a-f0-9]{12}$'),
    )
    await page.locator('#family-lang').click()
    await page.locator(`#languages button[lang="${lang}"]`).click()
    await page.locator('#listen').click()
    await expect(page.locator('#listen')).toContainText(familyCopy[lang].replay)
    await expect(footer.getByRole('link', { name: 'Glaucia Lemos', exact: true })).toHaveAttribute(
      'href',
      '/' + story,
    )
    await expect(page.locator('.family-instructions')).toContainText(familyCopy[lang][id].steps[0][1])
    for (const [label] of familyCopy[lang].moments) {
      await page.getByRole('button', { name: label, exact: true }).click()
      await expect(page.locator('.family-dialogue')).toContainText(word)
      await expect(page.locator('#family-moment')).not.toContainText(/\{(word|move)\}/)
    }
    await page.emulateMedia({ media: 'print' })
    await expect(page.locator('.family-instructions')).toContainText(word)
    await expect(page.locator('figcaption strong')).toHaveText(word)
    await expect(footer).toBeHidden()
    await page.emulateMedia({ media: 'screen' })
    await footer.locator('.back-up').click()
    await expect(page.locator('#top')).toBeInViewport()
  }
})

test('launch links preserve context and opening the signup makes no Brevo requests', async ({
  page,
}) => {
  const calls: string[] = []
  await page.route('https://*.sibforms.com/**', (route) => {
    calls.push(route.request().url())
    expect(route.request().method()).toBe('POST')
    return route.fulfill({
      headers: { 'Access-Control-Allow-Origin': '*' },
      json: { success: calls.length > 1 },
    })
  })
  await page.goto('es/familias/#launch')
  await expect(page.locator('#back')).toHaveAttribute('href', '/es/#launch')
  await page.locator('#family-lang').click()
  await page.locator('#languages button[lang="pt-BR"]').click()
  await expect(page.locator('#back')).toHaveAttribute('href', '/pt-br/#launch')
  await expect(page).toHaveURL('pt-br/familias/#launch')
  const letter = page.locator('.release-alerts')
  const privacy = letter.locator('summary')
  await expect(letter.locator('.release-privacy[href*="privacidade"]')).toHaveAttribute(
    'href',
    '/pt-br/privacidade/#email',
  )
  await expect(letter.locator('a[href="/pt-br/cancelar/"]')).toBeVisible()
  const steps = letter.locator('ol')
  const copy = launchCopy['pt-BR']
  await expect(steps).toBeHidden()
  await privacy.press('Enter')
  await expect(steps).toBeVisible()
  await expect(steps.locator('h4')).toHaveText(copy.steps)
  await expect(steps.locator('p')).toHaveText([copy.policy, copy.confirm, copy.retention])
  await privacy.press('Enter')
  await expect(steps).toBeHidden()
  await expect(page.locator('iframe')).toHaveCount(0)
  expect(calls).toHaveLength(0)
  const toggle = page.locator('[aria-controls="release-notify"]')
  if (await toggle.count()) {
    await expect(letter).toContainText(copy.invitation)
    await toggle.click()
    await expect(steps).toBeHidden()
    const languages = page.locator('#release-notify .release-language')
    await expect(toggle).toBeInViewport({ ratio: 0.99 })
    await expect(languages).toBeInViewport({ ratio: 0.99 })
    await expect(languages.locator('[aria-pressed="true"]')).toHaveAttribute('lang', 'pt-BR')
    for (const lang of ['pt-BR', 'en', 'es'] as const) {
      await languages.locator(`button[lang="${lang}"]`).click()
      const t = launchCopy[lang]
      const panel = page.locator('#release-notify')
      const country = panel.getByRole('combobox', { name: t.country })
      await expect(country.locator('option')).toHaveCount(253)
      await expect(country.locator('option:checked')).toHaveText(t.chooseCountry)
      await country.selectOption('us')
      await expect(country.locator('option:checked')).toHaveText(
        lang === 'en' ? 'United States' : 'Estados Unidos',
      )
      if (process.env.NEXT_PUBLIC_BREVO_REVIEW === '1') {
        await expect(panel.locator('form')).toHaveCount(0)
        await expect(panel.getByRole('button', { name: t.send })).toBeDisabled()
      } else {
        const form = panel.locator('form')
        await expect(form).toHaveAttribute('action', /^https:\/\/[a-z0-9-]+\.sibforms\.com\/serve\//)
        await form.getByLabel(t.email).fill('alex@example.com')
        await form.getByRole('radio', { name: 'Android' }).check()
        await form.getByRole('checkbox').check()
        expect(
          await form.evaluate((el) => Object.fromEntries(new FormData(el as HTMLFormElement))),
        ).toEqual({
          EMAIL: 'alex@example.com',
          _COUNTRY: 'us',
          OPT_IN: '1',
          LUBBLI_PLATAFORMA: '1',
          locale: lang === 'pt-BR' ? 'pt' : lang,
          html_type: 'simple',
          email_address_check: '',
        })
        const send = form.getByRole('button', { name: t.send })
        if (lang === 'pt-BR') {
          expect(calls).toHaveLength(0)
          await send.click()
          await expect(form.getByRole('alert')).toHaveText(t.failed)
          await expect(form.getByLabel(t.email)).toHaveValue('alex@example.com')
        }
        await send.click()
        await expect(panel.getByRole('status')).toHaveText(t.sent)
        await expect(panel.locator('form')).toHaveCount(0)
      }
    }
    expect(calls).toHaveLength(process.env.NEXT_PUBLIC_BREVO_REVIEW === '1' ? 0 : 4)
    await toggle.click()
    await expect(page.locator('iframe')).toHaveCount(0)
  } else {
    await expect(page.locator('.release-pending')).toHaveText(launchCopy['pt-BR'].pending)
    await expect(letter.locator('a.btn')).toHaveAttribute(
      'href',
      /(?:^#play-at-home$|^https:\/\/play\.google\.com\/store\/apps\/details)/,
    )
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

test('local launch preview accepts sample input but cannot submit it or load Brevo', async ({
  page,
  baseURL,
}) => {
  const unexpected: string[] = []
  const site = new URL(baseURL!).origin
  await page.route('**/*', (route) => {
    const request = route.request()
    const url = new URL(request.url())
    if (url.origin === site && request.method() === 'GET' && !url.href.includes('example.com'))
      return route.continue()
    unexpected.push(url.hostname)
    return route.abort()
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('pt-br/familias/?preview=brevo#launch')
  const panel = page.locator('#release-notify')
  const draft = panel.locator('.release-draft')
  await expect(draft).toHaveAttribute('lang', 'pt-BR')
  await expect(page.locator('form,iframe,[aria-controls="release-notify"]')).toHaveCount(0)
  await expect(draft.getByRole('radio', { checked: true })).toHaveCount(0)
  for (const lang of locales) {
    const t = launchCopy[lang]
    await panel.locator(`.release-language button[lang="${lang}"]`).click()
    await expect(draft).toHaveAttribute('lang', lang)
    await expect(draft).toContainText(t.preview)
    await expect(draft).toContainText(t.retention)
    const email = draft.getByLabel(t.email)
    await expect(email).toHaveValue('')
    await email.fill('alex@example.com')
    await email.press('Enter')
    const select = draft.getByRole('combobox', { name: t.country })
    await expect(select).toHaveValue('')
    await expect(select.locator('option:checked')).toHaveText(t.chooseCountry)
    await select.selectOption('br')
    await expect(select.locator('option:checked')).toHaveText(lang === 'en' ? 'Brazil' : 'Brasil')
    await draft.getByRole('radio', { name: 'Android' }).check()
    await draft.getByRole('radio', { name: 'iPhone' }).check()
    await expect(draft.getByRole('radio', { name: 'Android' })).not.toBeChecked()
    const consent = draft.getByRole('checkbox', { name: t.consent })
    await expect(consent).not.toBeChecked()
    await consent.check()
    await expect(draft.getByRole('button', { name: t.send })).toBeDisabled()
    await expect(page).toHaveURL('pt-br/familias/?preview=brevo#launch')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  await page.reload()
  await expect(page.locator('.release-draft input[type="email"]')).toHaveValue('')
  await expect(page.locator('form,iframe')).toHaveCount(0)
  expect(unexpected).toEqual([])
})

test('no translation keeps the old profile limit, the undefined free start or a longer course', () => {
  const text = JSON.stringify([copies, planCopy, launchCopy, familyCopy])
  for (const outdated of [
    /per installation|por instala(ção|ción)/i,
    /selection of 3D|seleção inicial|selección inicial/i,
    /both paid plans (include|cover)|dois planos pagos incluem|dos planes de pago incluyen/i,
    /\b(B1|B2|C1)\b/,
    /\b(64|160) (lessons|lições|lecciones)|24 (months|meses)/i,
    /more islands|mais ilhas|más islas/i,
  ])
    expect(text).not.toMatch(outdated)
})

for (const [locale, preview, pilot, free] of [
  ['en', /browser.*no account.*won’t save/, /supervised.*separate from/, /plan to offer.*free/],
  [
    'pt-BR',
    /navegador.*sem conta.*não salva/,
    /supervisionado.*separado/,
    /planejamos oferecer.*de graça/,
  ],
  ['es', /navegador.*sin cuenta.*no guarda/, /supervisada.*separada/, /previsto ofrecer.*gratis/],
] as const) {
  test(
    'the preview, the pilot and the free start stay three different things · ' + locale,
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(home(locale))
      await expect(page.locator('.map-intro p')).toHaveText(preview)
      await expect(page.locator('#open-map')).toHaveAttribute('href', playUrl(locale))
      await page.goto(activityUrl(locale) + '#lessons')
      await page.locator('#lessons summary').press('Enter')
      const details = page.locator('#lessons details')
      await expect(details).toContainText(pilot)
      await expect(details.locator('a, button, input')).toHaveCount(0)
      const intro = page.locator('.plans-intro')
      await expect(intro.locator('p')).toHaveText(free)
      await expect(intro).not.toContainText(/07|pilot/i)
    },
  )
}

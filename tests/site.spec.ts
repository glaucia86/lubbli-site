import { expect, test as base, type Page } from '@playwright/test'

const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('response', (response) => {
      if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`)
    })
    page.on('request', (request) => {
      const url = new URL(request.url())
      if (url.protocol.startsWith('http') && url.origin !== new URL(baseURL!).origin) {
        errors.push(`Unexpected external request: ${url.href}`)
      }
    })
    await use(page)
    expect(errors).toEqual([])
  },
})

async function expectPageFits(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
    )
    .toBe(true)
}

test('the three languages survive navigation to the printable family activity and back', async ({
  page,
}) => {
  await page.goto('./')
  await expect(page).toHaveTitle('English with Lubbli')

  for (const [lang, file, title, homeTitle] of [
    ['pt-BR', 'pt-br.html', 'Uma brincadeira em família', 'Inglês com Lubbli'],
    ['es', 'es.html', 'Un juego en familia', 'Inglés con Lubbli'],
    ['en', '', 'A game for your family', 'English with Lubbli'],
  ]) {
    await page.locator('#lang').selectOption(lang)
    await expect(page).toHaveTitle(homeTitle)
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    if (file) await expect(page).toHaveURL((url) => url.pathname === '/lubbli-site/' + file)
    await expectPageFits(page)
    const logo = page.locator('h1 img[alt="Lubbli"]')
    await expect(logo).toBeVisible()
    await expect(logo).toHaveAttribute('src', '/lubbli-site/assets/lubbli.svg')
    await expect(page.locator('body')).not.toContainText(/\bLubbli\b/, { useInnerText: true })
    await page.locator('#join').click()
    await expect(page).toHaveURL('familias.html?lang=' + lang)
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(page.locator('h1')).toHaveText(title)
    await expect(page).toHaveTitle('Lubbli · ' + title)
    await expect(page.locator('.family .wordmark')).toHaveAttribute('alt', 'Lubbli')
    await expect(page.locator('#contact')).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/glaucialemos/',
    )
    await expect(page.locator('input, form')).toHaveCount(0)
    await expectPageFits(page)

    await page.evaluate(() => {
      window.print = () => {
        document.title = 'Print requested'
      }
    })
    await page.locator('#print').click()
    await expect(page).toHaveTitle('Print requested')
    await page.locator('#back').click()
    await expect(page).toHaveURL(/#launch$/)
    await expect(page.locator('#lang')).toHaveValue(lang)
  }
})

test('the 3D demo respects reduced motion and works by keyboard without requesting media', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      document.documentElement.dataset.capture = 'requested'
      throw new Error('The regular demo must not request camera or microphone access')
    }
  })
  await page.goto('./')
  const motion = page.locator('#motion')
  await expect(motion).toHaveAccessibleName('Play the scene')
  await motion.press('Enter')
  await expect(motion).toHaveAccessibleName('Pause the scene')
  await expect(page.locator('#cinema')).toBeVisible()
  await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'false')

  const start = page.getByRole('button', { name: 'Try the 3D demo' })
  await start.press('Enter')
  const stage = page.locator('#stage')
  await expect(stage.locator('canvas')).toBeVisible()
  for (const word of ['Jump', 'Spin', 'Dance']) {
    await stage.locator(`[data-cmd="${word.toLowerCase()}"]`).press('Enter')
    await expect(stage.locator('output')).toHaveText(word + '!')
  }
  await page.keyboard.press('Escape')
  await expect(stage).toBeHidden()
  await expect(start).toBeFocused()
  await expect(page.locator('html')).not.toHaveAttribute('data-capture', 'requested')
})

test('the menu, app preview, adventure map and privacy disclosure are interactive', async ({
  page,
  isMobile,
}) => {
  await page.goto('./')
  if (isMobile) {
    const menu = page.getByRole('button', { name: 'Menu', exact: true })
    await menu.tap()
    await expect(page.locator('#nav a').first()).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(menu).toBeFocused()
  }
  await page.locator('[data-view="star"]').click()
  await expect(page.locator('#starshot')).toBeVisible()
  await expect(page.locator('#arshot')).toBeHidden()
  await page.getByRole('button', { name: 'Bridge' }).click()
  await expect(page.locator('#moment strong')).toHaveText('Jump!')
  await page.locator('#launch a[href="#site-privacy"]').click()
  await expect(page.locator('#site-privacy p')).toBeVisible()
  await expectPageFits(page)
})

test('without WebGL the illustrated fallback keeps the words playable', async ({ page }) => {
  await page.addInitScript(() => {
    const canvas = HTMLCanvasElement.prototype
    canvas.getContext = new Proxy(canvas.getContext, {
      apply(target, element, args) {
        return args[0].includes('webgl') ? null : Reflect.apply(target, element, args)
      },
    })
  })
  await page.goto('./')
  await expect(page.locator('#art')).toBeVisible()
  await expect(page.locator('#motion')).toBeHidden()
  await page.getByRole('button', { name: 'Try the 3D demo' }).click()
  await expect(page.locator('#static img')).toBeVisible()
  await page.locator('#stage [data-cmd="jump"]').click()
  await expect(page.locator('#stage output')).toHaveText('Jump!')
  await page.locator('#close').click()
  await expect(page.locator('#stage')).toBeHidden()
})

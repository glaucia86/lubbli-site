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

test('localized activity and creator URLs work without losing the parent’s place', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  for (const [lang, file, title, story] of [
    ['pt-BR', 'pt-br.html', 'Inglês com Lubbli', 'pt-br/about.html'],
    ['es', 'es.html', 'Inglés con Lubbli', 'es/about.html'],
    ['en', '', 'English with Lubbli', 'about.html'],
  ]) {
    await page.locator('#lang').click()
    await page.locator(`#languages button[lang="${lang}"]`).click()
    await expect(page).toHaveTitle(title)
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://glaucia86.github.io/lubbli-site/' + file,
    )
    await expect(page.locator('h1 img[alt="Lubbli"]')).toHaveAttribute(
      'src',
      '/lubbli-site/assets/lubbli.svg',
    )
    await expect(page.locator('body')).not.toContainText(/\bLubbli\b/, { useInnerText: true })
    await expectPageFits(page)
    await page.locator('#join').click()
    await expect(page).toHaveURL('familias.html?lang=' + lang + '#launch')
    await expect(page.locator('.family .wordmark').first()).toBeVisible()
    await page.locator('#back').click()
    await expect(page).toHaveURL(/#launch$/)
    await expect(page.locator('#languages button[aria-pressed="true"]')).toHaveAttribute('lang', lang)
    await page.locator('#about .forward').click()
    await expect(page).toHaveURL((url) => url.pathname === '/lubbli-site/' + story)
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
      'href',
      'https://glaucia86.github.io/lubbli-site/' + story,
    )
    await expect(page.locator('h1 .wordmark')).toBeVisible()
    await expect(page).toHaveTitle(/Glaucia Lemos/)
    await expectPageFits(page)
    await page.locator('.creator .btn').click()
    await expect(page).toHaveURL((url) => url.hash === '#top' && url.pathname === '/lubbli-site/' + file)
  }
  await page.goto('about.html')
  await page.locator('#lang').click()
  await page.getByRole('button', { name: 'Português', exact: true }).click()
  await expect(page).toHaveURL(/pt-br\/about.html$/)
})

test('language, songs and mobile navigation open one panel at a time', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('./')
  const lang = page.locator('#lang')
  const options = page.locator('#languages')
  const other = page.locator(isMobile ? '.hamb' : '#song-list')
  const panel = page.locator(isMobile ? '#nav' : '#tracks')
  await lang.press('Enter')
  await expect(lang).toHaveAttribute('aria-expanded', 'true')
  await expect(options).toBeInViewport({ ratio: 1 })
  const icons = options.locator('button .icon:first-child')
  const leftEdges = await icons.evaluateAll((nodes) =>
    nodes.map((node) => Math.round(node.getBoundingClientRect().left)),
  )
  expect(new Set(leftEdges).size).toBe(1)
  await expect(options.getByRole('button', { name: 'English', pressed: true })).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(options.getByRole('button', { name: 'Español' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(lang).toBeFocused()
  await expect(options).toBeHidden()
  await other.click()
  await expect(panel).toBeVisible()
  await lang.click()
  await expect(panel).toBeHidden()
  await expect(options).toBeVisible()
  await page.locator('.nav .brand').click()
  await expect(lang).toHaveAttribute('aria-expanded', 'false')
  await expectPageFits(page)
})

test('Hello Grove loops after the extended section and softens until Tess finishes', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.src.endsWith('/hello-grove.mp3')) {
        this.id = 'test-music'
        document.body.append(this)
      }
      return play.call(this)
    }
  })
  await page.goto('./')
  await page.locator(isMobile ? '.hamb' : '#song-list').click()
  await page.getByRole('button', { name: 'Hello Grove' }).click()
  const music = page.locator('#test-music')
  await expect(music).toHaveJSProperty('loop', true)
  await expect(music).toHaveJSProperty('paused', false)
  await expect.poll(() => music.evaluate((el: HTMLAudioElement) => el.readyState)).toBeGreaterThan(2)
  const duration = await music.evaluate((el: HTMLAudioElement) => el.duration)
  expect(duration).toBeGreaterThan(110)
  expect(duration).toBeLessThanOrEqual(120)
  // Play the entire file. The static preview server doesn't support range requests.
  await music.evaluate((el: HTMLAudioElement) => {
    el.playbackRate = 10
  })
  const position = () => music.evaluate((el: HTMLAudioElement) => el.currentTime)
  await expect.poll(position, { intervals: [200], timeout: 25_000 }).toBeGreaterThan(duration - 15)
  await expect.poll(position, { intervals: [200] }).toBeLessThan(12)
  await music.evaluate((el: HTMLAudioElement) => {
    el.playbackRate = 1
  })
  const restarted = await position()
  await expect.poll(position).toBeGreaterThan(restarted + 0.2)
  await page.locator('.picnic-speech').click()
  await expect(music).toHaveJSProperty('volume', 0.04)
  await expect(music).toHaveJSProperty('volume', 0.2)
  if (isMobile) {
    await page.locator('.hamb').click()
    await page.getByRole('button', { name: 'Hello Grove' }).click()
  } else {
    await page.locator('#sound').click()
  }
  await expect(music).toHaveJSProperty('paused', true)
})

test('island exploration, family activity, menu and privacy work with a keyboard', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  if (isMobile) {
    await page.locator('.hamb').click()
    await expectPageFits(page)
    await expect(page.locator('#nav')).toBeInViewport({ ratio: 1 })
    await expect(page.locator('#nav a').first()).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.locator('.hamb')).toBeFocused()
  }
  await page.locator('.hero-links [href="#journey"]').click()
  await expect(page.locator('#moment')).toContainText('0/3')
  for (const i of [1, 2, 0, 0]) {
    await page.locator('.place').nth(i).press('Enter')
    await expect(page.locator('.place').nth(i)).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.mission h3')).toHaveText(
      ['Puddle crossing', 'Two cups', 'Dance clearing'][i],
    )
  }
  await expect(page.locator('#moment')).toContainText('3/3')
  await page.locator('.control-preview button').last().press('Enter')
  await expect(page.locator('#control-tip')).toContainText('quiet break')
  await page.locator('.privacy-btn').click()
  await expect(page.locator('#site-privacy')).toHaveAttribute('open', '')
  await page.locator('footer .back-up').press('Enter')
  await expect(page).toHaveURL(/#top$/)
})

test('a direct family link needs no 3D engine or sign-in', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('index.html#family', { waitUntil: 'networkidle' })
  await expect(page.locator('#family-activity')).toBeInViewport()
  await expect(page.locator('#cinema')).toBeHidden()
  await page.locator('#family-activity').click()
  await expect(page).toHaveURL('familias.html?lang=en')
  await expect(page.locator('#print')).toBeVisible()
  await page.locator('#back').click()
  await expect(page).toHaveURL(/#family$/)
})

test('opening fits compact, landscape, phone and tablet widths, even without WebGL', async ({
  page,
}) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('pt-br.html')
  for (const [width, height] of [
    [320, 568],
    [740, 360],
    [412, 915],
    [768, 1024],
    [1024, 768],
    [1366, 768],
  ]) {
    await page.setViewportSize({ width, height })
    await expectPageFits(page)
    await expect(page.locator('#play-puddle')).toBeInViewport({ ratio: 1 })
    await expect(page.locator('#art')).toBeVisible()
    await expect(page.locator('#cinema')).toBeHidden()
    await expect(page.locator('.nav')).toBeInViewport()
    const overlap = await page.evaluate(() => {
      const [nav, heading, cta] = ['.nav', '.headline', '#play-puddle'].map((s) =>
        document.querySelector(s)!.getBoundingClientRect(),
      )
      return heading.top < nav.bottom - 8 || heading.bottom > cta.top
    })
    expect(overlap, 'opening ' + width).toBeFalsy()
  }
})
test('parents can try the app on the phone, teach a word and take it home', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('pt-br.html#how')
  const phone = page.locator('#sample-screen')
  await expect(phone).toHaveAttribute('data-scene', '0')
  await phone.locator('.nest').click()
  await phone.getByRole('button', { name: 'Mimi' }).click()
  await expect(phone.locator('.tutor')).toContainText('Jump!')
  await phone.locator('.tutor button').click()
  await expect(phone).toHaveAttribute('data-scene', '3')
  await expect(phone.locator('.memory')).toContainText('Mimi')
  await expect(phone.locator('a')).toHaveAttribute('href', '/lubbli-site/familias.html?lang=pt-BR')
  await phone.locator('.tour-toggle').click()
  await expect(phone).toHaveAttribute('data-scene', '0')
  await phone.locator('.tour-toggle').click()
  await expect(phone).toHaveAttribute('data-auto', 'false')
  await expectPageFits(page)
})

import { expect, test as base, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { activityUrl, copies, home, locales, pageInfo, shareImage } from '../content'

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

// Make the allowed case deterministic. The blocked case below rejects only the music request.
test.use({
  launchOptions: async ({ launchOptions }, use) => {
    await use({
      ...launchOptions,
      args: [...(launchOptions.args ?? []), '--autoplay-policy=no-user-gesture-required'],
    })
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
  await page.goto('en/')
  for (const [lang, file, title, story] of [
    ['pt-BR', 'pt-br/', copies['pt-BR'].pageTitle, 'pt-br/sobre/'],
    ['es', 'es/', copies.es.pageTitle, 'es/sobre/'],
    ['en', 'en/', copies.en.pageTitle, 'en/about/'],
  ] as const) {
    await page.locator('#lang').click()
    await page.locator(`#languages button[lang="${lang}"]`).click()
    await expect(page).toHaveTitle(title)
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://lubbli.com/' + file,
    )
    await expect(page.locator('h1 img[alt="Lubbli"]')).toHaveAttribute('src', '/assets/lubbli.svg')
    await expect(page.locator('body')).not.toContainText(/\bLubbli\b/, { useInnerText: true })
    await expectPageFits(page)
    await expect(page.locator('.release-email h3')).toContainText(/e-?mail|correo/i)
    await expect(page.locator('#launch input, #launch iframe')).toHaveCount(0)
    await page.locator('#join').click()
    await expect(page).toHaveURL(activityUrl(lang) + '#launch')
    await expect(page.locator('.family .wordmark').first()).toBeVisible()
    await page.locator('#back').click()
    await expect(page).toHaveURL(file + '#launch')
    await expect(page.locator('#languages button[aria-pressed="true"]')).toHaveAttribute('lang', lang)
    await page.locator('#about .forward').click()
    await expect(page).toHaveURL((url) => url.pathname === '/' + story)
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
      'href',
      'https://lubbli.com/' + story,
    )
    await expect(page.locator('h1 .wordmark')).toBeVisible()
    await expect(page).toHaveTitle(copies[lang].about + ' · ' + copies[lang].creditsLine)
    await expectPageFits(page)
    await page.locator('.creator .btn').click()
    await expect(page.locator('#stage')).toBeVisible()
    await page.goBack()
    await expect(page.locator('#stage')).toBeHidden()
    await expect(page).toHaveURL(file)
  }
  await page.goto('en/about/')
  await page.locator('#lang').click()
  await page.getByRole('button', { name: 'Português', exact: true }).click()
  await expect(page).toHaveURL('pt-br/sobre/')
})

test('language, songs and mobile navigation open one panel at a time', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('en/')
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
  await expect(options.getByRole('button', { name: 'Português' })).toBeFocused()
  await expect(options.getByRole('button').first()).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(options.getByRole('button', { name: 'Español' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(lang).toBeFocused()
  await expect(options).toBeHidden()
  await other.click()
  await expect(panel).toBeVisible()
  const songs = panel.locator(isMobile ? '.menu-track' : 'button')
  await expect(songs.first()).toBeVisible()
  await expect(songs.first()).toHaveText('Hello Grove')
  await lang.click()
  await expect(panel).toBeHidden()
  await expect(options).toBeVisible()
  await page.locator('.nav .brand').click()
  await expect(lang).toHaveAttribute('aria-expanded', 'false')
  await expectPageFits(page)
})

test('families can read the privacy notice in three languages without loading third parties', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('pt-br/')
  const footerLink = page.locator('footer .privacy-link')
  await expect(footerLink).toHaveText('Privacidade e LGPD')
  await footerLink.click()
  await expect(page).toHaveURL('pt-br/privacidade/')
  await page.locator('.privacy-body nav [href="#camera"]').click()
  for (const [lang, file, title] of [
    ['pt-BR', 'pt-br/privacidade/', 'Privacidade e LGPD'],
    ['es', 'es/privacidad/', 'Privacidad y LGPD'],
    ['en', 'en/privacy/', 'Privacy and the LGPD'],
  ]) {
    if (lang !== 'pt-BR') {
      await page.locator('#lang').click()
      await page.locator('#languages button[lang="' + lang + '"]').click()
    }
    await expect(page).toHaveURL(file + '#camera')
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(page.locator('h1')).toHaveText(title)
    await expect(page.locator('#camera')).toBeInViewport()
    await expect(page.locator('#email')).toContainText('Brevo')
    await expect(page.locator('#email a[href="mailto:hello@lubbli.com"]')).toBeVisible()
    await expect(page.locator('#email strong')).not.toHaveText(/fechadas|closed|cerradas/i)
    await expect(page.locator('#rights')).toContainText('ANPD')
    await expect(page.locator('#hosting')).toContainText('IP')
    await expect(page.locator('form, iframe, input')).toHaveCount(0)
    await expectPageFits(page)
  }
})

test('the adventure, AR link and app status fit above a touch navigation bar', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('pt-br/')
  const dock = page.locator('.mobile-dock')
  const ar = page.locator('#see-ar')
  // The build decides between the status, the signup invitation and a verified store.
  const status = page.locator('.hero-status, .hero-stores a').first()
  const target = (await status.getAttribute('href'))!
  await expect(status).toContainText(target.startsWith('http') ? /Play|App Store/ : /em desenvolvimento/)
  for (const [width, height] of [
    [320, 568],
    [412, 915],
  ]) {
    await page.setViewportSize({ width, height })
    await expectPageFits(page)
    await expect(dock).toBeInViewport({ ratio: 1 })
    for (const target of [page.locator('#play-puddle'), ar, status]) {
      await expect(target).toBeInViewport({ ratio: 1 })
      const box = (await target.boundingBox())!
      expect(box.y + box.height).toBeLessThanOrEqual((await dock.boundingBox())!.y)
    }
  }
  if (!target.startsWith('http')) {
    await status.tap()
    await expect(page.locator('#launch')).toBeInViewport()
  }
  await page.goto('pt-br/')
  await ar.tap()
  await expect(page.locator('#webar')).toBeInViewport()
  for (const id of ['how', 'journey', 'demo', 'family', 'top']) {
    const link = dock.locator('[href="#' + id + '"]')
    await link.tap()
    await expect(link).toHaveAttribute('aria-current', 'location')
    await expect(page.locator('#' + id)).toBeInViewport()
  }
  await page.locator('#play-puddle').tap()
  await expect(dock).toBeHidden()
})

test('a tall touch screen with a wide layout viewport keeps phone controls and a stacked preview', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 980, height: 1768 })
  await page.goto('en/')
  const dock = page.locator('.mobile-dock')
  const preview = page.locator('.handset')
  const title = page.locator('.tour-title')
  const play = page.locator('#play-puddle')
  const links = page.locator('#see-ar, .hero-status, .hero-stores')
  await expect(dock).toBeInViewport({ ratio: 1 })
  await expectPageFits(page)
  const bar = (await dock.boundingBox())!
  expect(bar.height).toBeGreaterThan(0.15 * bar.width)
  expect((await play.boundingBox())!.width).toBeGreaterThan(0.8 * bar.width)
  expect((await page.locator('.hamb').boundingBox())!.width).toBeGreaterThan(0.1 * bar.width)
  await expect(links).toHaveCount(2)
  for (const link of await links.all()) {
    await expect(link).toBeInViewport({ ratio: 1 })
    const box = (await link.boundingBox())!
    expect(box.y + box.height).toBeLessThanOrEqual(bar.y)
  }
  const app = dock.locator('[href="#how"]')
  await app.tap()
  await expect(app).toHaveAttribute('aria-current', 'location')
  const heading = (await title.boundingBox())!
  const phone = (await preview.boundingBox())!
  expect(phone.y).toBeGreaterThanOrEqual(heading.y + heading.height)
  expect(phone.y + phone.height).toBeLessThanOrEqual(bar.y)
  await dock.locator('[href="#top"]').tap()
  // A portrait 16:10 tablet has room for the side-by-side tour.
  await page.setViewportSize({ width: 800, height: 1280 })
  await expect(dock).toBeInViewport({ ratio: 1 })
  await expect(links.first()).toBeInViewport({ ratio: 1 })
  await expectPageFits(page)
  const tabletTitle = (await title.boundingBox())!
  expect((await preview.boundingBox())!.x).toBeGreaterThan(tabletTitle.x + tabletTitle.width)
  await page.setViewportSize({ width: 980, height: 1768 })
  await expect(dock).toBeInViewport({ ratio: 1 })
  await play.tap()
  await expect(dock).toBeHidden()
  await expect(page.locator('.play-dialog')).toBeInViewport({ ratio: 0.99 })
})

test('the Portuguese opening plays the current Tess recording at a content-versioned URL', async ({
  page,
}) => {
  await page.goto('pt-br/#top')
  const wav = readFileSync('public/assets/jump.wav')
  const version = createHash('sha256').update(wav).digest('hex').slice(0, 12)
  const voice = page.waitForResponse('**/assets/jump.wav?v=' + version)
  await page.locator('#hi').click()
  const response = await voice
  expect(response.ok()).toBe(true)
  expect((await response.body()).equals(wav)).toBe(true)
})

async function observeHelloGrove(page: Page, blockAutoplay = false) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript((blocked) => {
    window.addEventListener('pointerdown', () => (blocked = false), { once: true, capture: true })
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.src && new URL(this.src).pathname.endsWith('/hello-grove.mp3')) {
        this.id = 'test-music'
        if (!this.isConnected) document.body.append(this)
        if (blocked) return Promise.reject(new DOMException('Interaction required', 'NotAllowedError'))
      }
      return play.call(this)
    }
  }, blockAutoplay)
  return page.locator('#test-music')
}

test('Hello Grove waits for the music button and remembers that choice across pages', async ({
  page,
  isMobile,
}) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 })
  const music = await observeHelloGrove(page)
  const toggle = page.locator('#sound')
  let pausedAt = 0
  for (const path of ['pt-br/', 'pt-br/familias/', 'en/about/', 'pt-br/privacidade/']) {
    await page.goto(path)
    await expect(toggle).toBeInViewport({ ratio: 1 })
    await expectPageFits(page)
    if (path === 'pt-br/familias/') {
      await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
      await page.locator('#listen').click()
    }
    if (path === 'pt-br/' || path === 'pt-br/familias/') {
      await expect(toggle).toHaveAttribute('aria-pressed', 'false')
      await expect(music).toHaveCount(0)
      await toggle.click()
    }
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await expect(music).toHaveJSProperty('paused', false)
    const time = () => music.evaluate((el: HTMLAudioElement) => el.currentTime)
    if (path === 'pt-br/') {
      await expect.poll(time).toBeGreaterThan(1)
      await toggle.click()
      await expect(music).toHaveJSProperty('paused', true)
      pausedAt = await time()
    } else {
      expect(await time()).toBeGreaterThanOrEqual(pausedAt - 0.15)
    }
  }
})

test('music chosen on an earlier visit waits for a gesture and stays off after a manual pause', async ({
  page,
}) => {
  const music = await observeHelloGrove(page, true)
  const toggle = page.locator('#sound')
  await page.goto('en/')
  await page.evaluate(() => localStorage.setItem('lubbli-site:music-on', '1'))
  await page.reload()
  await expect(music).toHaveJSProperty('paused', true)
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await page.locator('#hi').click()
  await expect(music).toHaveJSProperty('paused', false)
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await toggle.click()
  await expect(music).toHaveJSProperty('paused', true)
  await page.locator('#hi').click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await expect(music).toHaveJSProperty('paused', true)
})

test('Hello Grove loops after the extended section and softens while the dinosaur speaks', async ({
  page,
  isMobile,
}) => {
  const music = await observeHelloGrove(page)
  await page.goto('en/')
  await page.locator('#sound').click()
  await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'true')
  await expect(music).toHaveJSProperty('loop', true)
  await expect(music).toHaveJSProperty('paused', false)
  await expect.poll(() => music.evaluate((el: HTMLAudioElement) => el.readyState)).toBeGreaterThan(2)
  const duration = await music.evaluate((el: HTMLAudioElement) => el.duration)
  expect(duration).toBeGreaterThan(110)
  expect(duration).toBeLessThanOrEqual(120)
  // Play the entire file at speed to exercise the actual loop boundary.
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

test('nothing plays or downloads music before the button, and an adventure pauses it', async ({
  page,
}) => {
  const songs: string[] = []
  page.on('request', (request) => {
    if (/\/(hello-grove\.mp3|loop\.wav)/.test(request.url())) songs.push(request.url())
  })
  const music = await observeHelloGrove(page)
  const toggle = page.locator('#sound')
  await page.goto('en/')
  await page.locator('.headline h1').click()
  await page.keyboard.press('Tab')
  await page.locator('#hi').click()
  await expect(music).toHaveCount(0)
  expect(songs).toEqual([])
  await toggle.click()
  await expect(music).toHaveJSProperty('volume', 0.2)
  const scene = page.locator('#stage')
  await page.locator('#play-puddle').click()
  await expect(music).toHaveJSProperty('paused', true)
  await expect(scene.locator('[data-cmd=jump]')).toBeEnabled()
  await expect(music).toHaveJSProperty('paused', true)
  await page.goBack()
  await expect(scene).toBeHidden()
  await expect(music).toHaveJSProperty('paused', false)
  await expect(music).toHaveJSProperty('volume', 0.2)
  await page.locator('#play-puddle').click()
  await scene.locator('.play-volume').click()
  await page.reload()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await page.locator('#play-puddle').click()
  await expect(scene.locator('.play-volume')).toHaveAttribute('aria-pressed', 'false')
})

test('shared links show the table scene and search engines find every localized page', async ({
  page,
  request,
}) => {
  const sitemap = await (await request.get('sitemap.xml')).text()
  for (const locale of locales) {
    const { title, description } = pageInfo(locale, 'home')
    await page.goto(home(locale))
    const meta = (name: string) => page.locator(`meta[property="og:${name}"]`)
    await expect(meta('title')).toHaveAttribute('content', title)
    await expect(meta('description')).toHaveAttribute('content', description)
    await expect(meta('image')).toHaveAttribute('content', 'https://lubbli.com' + shareImage(locale))
    await expect(meta('image:alt')).toHaveAttribute('content', copies[locale].scene)
    expect((await request.get(shareImage(locale))).ok()).toBe(true)
    for (const section of ['home', 'family', 'story', 'privacy'] as const) {
      expect(sitemap).toContain(`<loc>https://lubbli.com${pageInfo(locale, section).path(locale)}</loc>`)
    }
  }
  expect(await (await request.get('robots.txt')).text()).toContain('https://lubbli.com/sitemap.xml')
})

test('island exploration, family activity, menu and privacy work with a keyboard', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('en/')
  if (isMobile) {
    await page.locator('.hamb').click()
    await expectPageFits(page)
    await expect(page.locator('#nav')).toBeInViewport({ ratio: 1 })
    await expect(page.locator('#nav a').first()).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.locator('.hamb')).toBeFocused()
  }
  const shortcuts = page.locator(isMobile ? '.mobile-dock' : 'footer')
  await shortcuts.locator('[href="#journey"]').click()
  await expect(page.locator('#moment')).toContainText('0/3')
  for (const i of [1, 2, 0, 0]) {
    await page.locator('.place').nth(i).press('Enter')
    await expect(page.locator('.place').nth(i)).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.mission h3')).toHaveText(
      ['Puddle crossing', 'Water or juice?', 'Dance clearing'][i],
    )
  }
  await expect(page.locator('#moment')).toContainText('3/3')
  const catalog = page.locator('.lesson-toggle')
  await expect(catalog).toHaveAttribute('aria-expanded', 'false')
  await page.locator('footer a[href="#lessons"]').press('Enter')
  await expect(catalog).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('.chapter-picker')).toBeVisible()
  await page.locator('.privacy-btn').click()
  await expect(page.locator('#site-privacy')).toHaveAttribute('open', '')
  await page.locator('footer .back-up').press('Enter')
  await expect(page).toHaveURL(/#top$/)
})

test('a direct family link needs no 3D engine or sign-in', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('en/#family', { waitUntil: 'networkidle' })
  await expect(page.locator('#family-activity')).toBeInViewport()
  await expect(page.locator('#cinema')).toBeHidden()
  await page.locator('#family-activity').click()
  await expect(page).toHaveURL('en/families/')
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
  await page.goto('pt-br/')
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
  await page.goto('pt-br/#how')
  const phone = page.locator('#sample-screen')
  await expect(phone).toHaveAttribute('data-scene', '0')
  const egg = phone.locator('.nest')
  for (const label of ['Toque no ovo', 'Toque de novo', 'Só mais um!']) {
    await expect(egg).toContainText(label)
    await egg.press('Enter')
  }
  await expect(phone.getByRole('status')).toHaveText('O filhote nasceu!')
  await expect(phone).toHaveAttribute('data-scene', '1')
  await expect(phone.getByRole('button', { name: 'Pip' })).toBeFocused()
  await phone.getByRole('button', { name: 'Mimi' }).click()
  await expect(phone.locator('.tutor')).toContainText('Jump!')
  await phone.locator('.tutor button').click()
  await expect(phone).toHaveAttribute('data-scene', '3')
  await expect(phone.locator('.memory')).toContainText('Mimi')
  await expect(phone.locator('a')).toHaveAttribute('href', '/pt-br/familias/')
  await phone.locator('.tour-toggle').click()
  await expect(phone).toHaveAttribute('data-scene', '0')
  await phone.locator('.tour-toggle').click()
  await expect(phone).toHaveAttribute('data-auto', 'false')
  await expectPageFits(page)
})

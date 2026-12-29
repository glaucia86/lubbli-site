import { expect, test, type Page } from '@playwright/test'
import * as T from 'three'
import { copies, home, playUrl } from '../content'
import { project, stops, views, type Layout } from '../scene/island-map'

const words = ['Hello!', 'Water!', 'Apple!', 'Jump!', 'Dance!', 'In / On']

async function withoutWebGL(page: Page) {
  await page.addInitScript(() => {
    const canvas = HTMLCanvasElement.prototype
    canvas.getContext = new Proxy(canvas.getContext, {
      apply: (target, element, args) =>
        args[0].includes('webgl') ? null : Reflect.apply(target, element, args),
    })
  })
}

async function backToMap(page: Page, stars: number) {
  await page.locator('#to-map').press('Enter')
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  await expect(page.locator('.world-stars')).toHaveText(stars + '/6')
}

test('six games earn six stars by keyboard, with no tracking, offers or sensors', async ({
  page,
  browserName,
}) => {
  test.setTimeout(120_000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await withoutWebGL(page)
  await page.addInitScript(() => {
    if (navigator.mediaDevices)
      navigator.mediaDevices.getUserMedia = async () => {
        document.documentElement.dataset.sensor = 'camera'
        throw new Error('Unexpected camera access')
      }
    const sessions: string[] = []
    Object.defineProperty(window, 'arSessions', { value: sessions })
    Object.defineProperty(navigator, 'xr', {
      value: {
        isSessionSupported: async (mode: string) => mode === 'immersive-ar',
        requestSession: async (mode: string) => {
          sessions.push(mode)
          throw new DOMException('Permission denied', 'NotAllowedError')
        },
      },
    })
  })
  const outside: string[] = []
  page.on('request', (request) => {
    if (!/^(http:\/\/127\.0\.0\.1:|data:|blob:)/.test(request.url())) outside.push(request.url())
  })
  await page.goto('en/play/')
  await expect(page.locator('.world-map')).toHaveAttribute('data-mode', 'still')
  const stop = page.locator('.world-stop')
  await expect(stop).toHaveText(words)

  await stop.nth(0).press('Enter')
  const egg = page.locator('.egg-tap')
  for (let tap = 0; tap < 3; tap++) await egg.press('Enter')
  await expect(page.locator('.egg-names button').first()).toBeFocused()
  await page.locator('.egg-names button').nth(1).press('Enter')
  await expect(page.locator('#to-map')).toBeFocused()
  await backToMap(page, 1)
  await expect(stop.nth(0)).toBeFocused()
  await expect(stop.nth(0)).toHaveAccessibleName(/star earned/)
  await expect(page.locator('.world-title p')).toHaveText('Where should Mimi go next?')

  await stop.nth(1).press('Enter')
  await page.locator('.picnic-choice').nth(1).press('Enter')
  await expect(page.locator('.picnic')).toHaveAttribute('data-turn', 'serve')
  await page.locator('.picnic-choice').nth(0).press('Enter')
  await page.locator('.picnic-next').press('Enter')
  await page.locator('.picnic-choice').nth(1).press('Enter')
  await backToMap(page, 2)

  await stop.nth(2).press('Enter')
  await page.locator('[data-fruit=apple]').press('Enter')
  await page.locator('[data-fruit=banana]').press('Enter')
  await page.locator('.fruit-give').press('Enter')
  await expect(page.locator('.fruit-hub')).toHaveCount(0)
  await backToMap(page, 3)

  await stop.nth(3).press('Enter')
  // A disabled button can't take the focus, which would leave Enter on the way back.
  const jump = page.locator('#stage [data-cmd=jump]')
  await expect(jump).toBeEnabled({ timeout: 15_000 })
  await jump.press('Enter')
  await expect(page.locator('#stage')).toHaveAttribute('data-step', 'finish')
  await expect(page.locator('#stage a')).toHaveCount(0)
  await backToMap(page, 4)

  await stop.nth(4).press('Enter')
  await expect(page.locator('#to-map')).toHaveCount(0)
  const dance = page.locator('#stage [data-cmd=dance]')
  await expect(dance).toBeEnabled({ timeout: 15_000 })
  await dance.press('Enter')
  await backToMap(page, 5)

  await stop.nth(5).press('Enter')
  await page.locator('[data-word=on]').press('Enter')
  await expect(page.locator('.hide-request')).toContainText('Put it in the box.')
  await page.locator('[data-word=in]').press('Enter')
  await expect(page.locator('.hide-request')).toContainText('Put it on the box.')
  await page.locator('[data-word=on]').press('Enter')
  const camera = page.locator('#map-camera')
  await expect(camera).toHaveCount(0)
  await backToMap(page, 6)

  expect(outside).toEqual([])
  await expect(page.locator('html')).not.toHaveAttribute('data-sensor', /.+/)
  await expect(page.locator('body')).not.toContainText(/R\$|email/i)
  await expect(page.locator('input, form')).toHaveCount(0)

  // The last star invites a grown-up. Only that tap asks for the camera, and a refusal keeps the map.
  const sessions = () => page.evaluate(() => Reflect.get(window, 'arSessions'))
  expect(await sessions()).toEqual([])
  if (browserName !== 'chromium') return
  await expect(page.locator('.world-title p')).toHaveText(copies.en.world.table)
  await camera.press('Enter')
  await expect(page.locator('.world-title p')).toHaveText(copies.en.arError)
  expect(await sessions()).toEqual(['immersive-ar'])
  await stop.nth(1).press('Enter')
  await expect(page.locator('.picnic')).toBeVisible()
})

test('a phone that can’t keep up gets the picture and keeps every game', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Headless WebGL is only guaranteed in Chromium.')
  // Report five frames per second without slowing the test down.
  await page.addInitScript(() => {
    let time = 0
    window.requestAnimationFrame = (draw) => window.setTimeout(() => draw((time += 200)), 4)
    window.cancelAnimationFrame = (id) => window.clearTimeout(id)
  })
  await page.goto('pt-br/jogar/')
  const map = page.locator('.world-map')
  await expect(map).toHaveAttribute('data-mode', 'live', { timeout: 30_000 })
  await expect(map).toHaveAttribute('data-mode', 'still', { timeout: 30_000 })
  await expect(map.locator('picture img')).toBeVisible()
  await expect(map.locator('.world-baby')).toBeVisible()
  await expect(map.locator('canvas')).toBeHidden()
  await page.locator('.world-stop').nth(1).click()
  await expect(page.locator('.picnic')).toBeVisible()
})

test('the dinosaur walks to the chosen place in 3D and Back returns to the same stop', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Headless WebGL is only guaranteed in Chromium.')
  await page.goto('pt-br/jogar/')
  const map = page.locator('.world-map')
  await expect(map).toHaveAttribute('data-mode', 'live', { timeout: 30_000 })
  await expect(map.locator('canvas')).toBeVisible()
  const water = page.locator('.world-stop').nth(1)
  await water.click()
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  await expect(page.locator('.picnic')).toBeVisible({ timeout: 15_000 })
  await page.goBack()
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  await expect(page).toHaveURL('pt-br/jogar/')
  await expect(water).toBeFocused()
  // A second tap on the same place opens it at once.
  await water.click()
  await expect(page.locator('.picnic')).toBeVisible({ timeout: 1500 })
})

test('every stop stays in view with room for a finger in both orientations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const locale of ['pt-BR', 'en', 'es'] as const) {
    await page.goto(playUrl(locale).slice(1))
    await page.evaluate(() => document.fonts.ready)
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [768, 1024],
      [740, 360],
      [844, 390],
      [1180, 820],
      [1440, 900],
    ]) {
      await page.setViewportSize({ width, height })
      const boxes = []
      for (const stop of await page.locator('.world-stop').all()) {
        await expect(stop).toBeInViewport({ ratio: 0.99 })
        const box = (await stop.boundingBox())!
        expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
        boxes.push((await stop.locator('span').boundingBox())!)
      }
      for (const [i, a] of boxes.entries())
        for (const b of boxes.slice(i + 1))
          expect(
            a.x + a.width <= b.x ||
              b.x + b.width <= a.x ||
              a.y + a.height <= b.y ||
              b.y + b.height <= a.y,
            `${locale} ${width}x${height}`,
          ).toBe(true)
      const title = (await page.locator('.world-title p').boundingBox())!
      await expect(page.locator('.world-soon')).toBeInViewport({ ratio: 0.99 })
      const soon = (await page.locator('.world-soon').boundingBox())!
      expect(
        soon.y >= title.y + title.height || soon.x >= title.x + title.width,
        `notice ${locale} ${width}x${height}`,
      ).toBe(true)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
    }
  }
})

for (const [locale, label, saves, story] of [
  ['en', /Playable.*browser/, /won’t save your progress/, /story continues.*planning/],
  ['pt-BR', /Prévia jogável.*navegador/, /não salva o progresso/, /história continua.*planejamento/],
  ['es', /Vista previa jugable.*navegador/, /no guarda el progreso/, /historia continúa.*planificación/],
] as const) {
  test(
    'the map says it is a browser preview and stays put after the first stars · ' + locale,
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.setViewportSize({ width: 390, height: 844 })
      await page.goto(home(locale))
      const intro = page.locator('.map-intro p')
      await expect(intro).toHaveText(saves)
      // The map itself shows how many games there are, so the text has no number to keep in step.
      await expect(intro).not.toContainText(/\d|six|seis/i)
      await expect(page.locator('#how .world-stop')).toHaveCount(words.length)

      await page.goto(playUrl(locale))
      await page.evaluate(() => document.fonts.ready)
      await expect(page.locator('.world-title .tag')).toHaveText(label)
      await expect(page.locator('.world-title p')).toHaveText(saves)
      await expect(page.locator('.world-soon')).toHaveText(story)
      const map = page.locator('.world-map')
      const before = await map.boundingBox()
      await page.locator('.world-stop').nth(0).click()
      for (let tap = 0; tap < 3; tap++) await page.locator('.egg-tap').press('Enter')
      await page.locator('.egg-names button').first().press('Enter')
      await backToMap(page, 1)
      await expect(page.locator('.world-title p')).not.toHaveText(saves)
      expect(await map.boundingBox()).toEqual(before)
    },
  )
}

test('changing languages keeps the stars and the shareable address', async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('en/#how')
  await page.locator('#open-map').click()
  await expect(page).toHaveURL('en/play/')
  await page.locator('.world-stop').nth(5).click()
  await page.locator('[data-word=in]').click()
  await page.locator('[data-word=on]').click()
  await backToMap(page, 1)
  await page.locator('#lang').press('Enter')
  await page.locator('#languages button[lang="es"]').press('Enter')
  await expect(page).toHaveURL('es/jugar/')
  await expect(page).toHaveTitle(copies.es.world.title)
  await expect(page.locator('.world-stars')).toHaveText('1/6')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://lubbli.com/es/jugar/',
  )
  const sitemap = await (await request.get('sitemap.xml')).text()
  for (const path of ['en/play/', 'pt-br/jogar/', 'es/jugar/'])
    expect(sitemap).toContain('<loc>https://lubbli.com/' + path + '</loc>')
})

test('the page and the 3D camera agree on where each stop stands', () => {
  for (const layout of ['wide', 'tall'] as Layout[]) {
    const { aspect, fov, pitch, distance, target } = views[layout]
    const camera = new T.PerspectiveCamera(fov, aspect, 1, 120)
    camera.position.set(
      target[0],
      target[1] + distance * Math.sin(pitch),
      target[2] + distance * Math.cos(pitch),
    )
    camera.lookAt(target[0], target[1], target[2])
    camera.updateMatrixWorld()
    for (const stop of stops[layout]) {
      const point = new T.Vector3(...stop).project(camera)
      const { left, top } = project(layout, stop)
      expect(left).toBeCloseTo(50 + point.x * 50, 3)
      expect(top).toBeCloseTo(50 - point.y * 50, 3)
    }
  }
})

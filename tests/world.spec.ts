import { expect, test } from '@playwright/test'
import { storyCopy } from '../components/story-copy'
import { copies, home, playUrl } from '../content'

const games = ['apple', 'jump', 'dance', 'in-on'] as const

test('the other games wait below the story and play by keyboard, with no tracking, offers or sensors', async ({
  page,
}) => {
  test.setTimeout(120_000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    if (navigator.mediaDevices)
      navigator.mediaDevices.getUserMedia = async () => {
        document.documentElement.dataset.sensor = 'camera'
        throw new Error('Unexpected camera access')
      }
  })
  const outside: string[] = []
  page.on('request', (request) => {
    if (!/^(http:\/\/127\.0\.0\.1:|data:|blob:)/.test(request.url())) outside.push(request.url())
  })
  await page.goto('en/play/')
  const game = (id: (typeof games)[number]) => page.locator(`[data-game="${id}"]`)
  await expect(page.locator('.world-more [data-game]')).toHaveCount(games.length)
  const back = async (id: (typeof games)[number]) => {
    await page.locator('#to-map').press('Enter')
    await expect(page.locator('dialog[open]')).toHaveCount(0)
    await expect(game(id)).toBeFocused()
    await expect(game(id)).toHaveAccessibleName(/star earned/)
  }

  await game('apple').press('Enter')
  await page.locator('[data-fruit=apple]').press('Enter')
  await page.locator('[data-fruit=banana]').press('Enter')
  await page.locator('.fruit-give').press('Enter')
  await expect(page.locator('.fruit-hub')).toHaveCount(0)
  await back('apple')

  await game('jump').press('Enter')
  const jump = page.locator('#stage [data-cmd=jump]')
  await expect(jump).toBeEnabled({ timeout: 15_000 })
  await jump.press('Enter')
  await expect(page.locator('#stage')).toHaveAttribute('data-step', 'finish')
  await expect(page.locator('#stage a')).toHaveCount(0)
  await back('jump')

  await game('dance').press('Enter')
  const dance = page.locator('#stage [data-cmd=dance]')
  await expect(dance).toBeEnabled({ timeout: 15_000 })
  await dance.press('Enter')
  await back('dance')

  await game('in-on').press('Enter')
  await expect(page.locator('.hide-request')).toContainText('Put it in the box.')
  await page.locator('[data-word=in]').press('Enter')
  await expect(page.locator('.hide-request')).toContainText('Put it on the box.')
  await page.locator('[data-word=on]').press('Enter')
  await back('in-on')

  expect(outside).toEqual([])
  await expect(page.locator('html')).not.toHaveAttribute('data-sensor', /.+/)
  await expect(page.locator('body')).not.toContainText(/R\$|email/i)
  await expect(page.locator('input, form')).toHaveCount(0)
  // The story above kept its place while the other games were open.
  await expect(page.locator('.story')).toHaveAttribute('data-beat', 'egg')
})

test('the story, its choices and the switch stay in view with room for a finger', async ({
  page,
  browserName,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const locale of ['pt-BR', 'en', 'es'] as const) {
    await page.goto(playUrl(locale) + '#water')
    await page.evaluate(() => document.fonts.ready)
    // Headless Firefox may have no WebGL. The pictures then leave out the switch to the table.
    await expect(page.locator('.story')).toHaveAttribute('data-mode', /calm|still/)
    if (browserName === 'chromium') await expect(page.locator('#on-table')).toBeVisible()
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
      const size = `${locale} ${width}x${height}`
      for (const button of await page.locator('.story button').all()) {
        await expect(button, size).toBeInViewport({ ratio: 0.99 })
        const box = (await button.boundingBox())!
        expect(Math.min(box.width, box.height), size).toBeGreaterThanOrEqual(44)
      }
      const clashes = await page.evaluate(() => {
        const names = [
          '.story-prints',
          '.story-place',
          '.story-speech',
          '.story-tray > p',
          '.world-title h1',
        ].filter((name) => document.querySelector(name))
        const boxes = names.map((name) => document.querySelector(name)!.getBoundingClientRect())
        return names.flatMap((name, i) =>
          boxes
            .slice(i + 1)
            .filter(
              (b) =>
                boxes[i].left < b.right &&
                b.left < boxes[i].right &&
                boxes[i].top < b.bottom &&
                b.top < boxes[i].bottom,
            )
            .map(() => name),
        )
      })
      expect(clashes, size).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), size).toBe(0)
    }
  }
})

for (const [locale, label, saves] of [
  ['en', /Playable.*browser/, /won’t save your progress/],
  ['pt-BR', /Prévia jogável.*navegador/, /não salva o progresso/],
  ['es', /Vista previa jugable.*navegador/, /no guarda el progreso/],
] as const) {
  test(
    'the page says it is a browser preview and the scene stays put between turns · ' + locale,
    async ({ page, browserName }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.setViewportSize({ width: 390, height: 844 })
      await page.goto(home(locale))
      await expect(page.locator('.map-intro p')).toHaveText(saves)
      await expect(page.locator('#open-map')).toHaveText(copies[locale].front.egg)
      await page.locator('#open-map').press('Enter')
      await expect(page).toHaveURL(playUrl(locale))
      await page.evaluate(() => document.fonts.ready)
      await expect(page.locator('h1')).toHaveText(storyCopy[locale].title)
      await expect(page.locator('.world-title .tag')).toHaveText(label)
      await expect(page.locator('.world-more')).toContainText(saves)
      await expect(page.locator('.story')).toHaveAttribute(
        'data-mode',
        browserName === 'chromium' ? 'calm' : /calm|still/,
      )
      const stage = page.locator('.story-stage')
      const before = await stage.boundingBox()
      for (let tap = 0; tap < 3; tap++) await page.locator('#story-egg').press('Enter')
      await page.locator('.story-name').first().press('Enter')
      await expect(page.locator('.story')).toHaveAttribute('data-beat', 'nest')
      expect(await stage.boundingBox()).toEqual(before)
    },
  )
}

test('changing languages keeps the shareable address and the finished games', async ({
  page,
  request,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('en/play/#in-on')
  await page.locator('[data-word=in]').click()
  await page.locator('[data-word=on]').click()
  await page.locator('#to-map').press('Enter')
  await page.locator('#lang').press('Enter')
  await page.locator('#languages button[lang="es"]').press('Enter')
  await expect(page).toHaveURL('es/jugar/')
  await expect(page).toHaveTitle(copies.es.world.title)
  await expect(page.locator('[data-game="in-on"]')).toHaveAccessibleName(/estrella conseguida/)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://lubbli.com/es/jugar/',
  )
  const sitemap = await (await request.get('sitemap.xml')).text()
  for (const path of ['en/play/', 'pt-br/jogar/', 'es/jugar/'])
    expect(sitemap).toContain('<loc>https://lubbli.com/' + path + '</loc>')
})

import { expect, test } from '@playwright/test'
import { activityUrl, copies, home } from '../content'

const { en } = copies

test.use({ reducedMotion: 'reduce' })

for (const [lang, speech] of [
  ['en', 'Speech recognition'],
  ['pt-BR', 'reconhecimento de fala'],
  ['es', 'reconocimiento de voz'],
] as const) {
  test(`the AR section offers only what this browser can do, and questions lead to a game in ${lang}`, async ({
    page,
  }) => {
    const t = copies[lang]
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'xr', { value: undefined })
    })
    await page.goto(home(lang) + '#demo')
    const demo = page.locator('#demo')
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(demo.getByRole('heading', { level: 2 })).toHaveText(t.arHeading)
    await expect(demo.locator('figcaption')).toHaveText(t.arCaption)
    await expect(demo.getByRole('button', { name: t.noCamera })).toBeVisible()
    await expect(demo.locator('#start-ar')).toHaveCount(0)
    await expect(demo).not.toContainText(/Spin!|R\$/)

    const faq = page.locator('#faq')
    await expect(faq.locator('#faq-answers details')).toHaveCount(6)
    await faq.locator('summary').filter({ hasText: t.q2 }).press('Enter')
    await expect(faq.getByText(t.a2)).toBeVisible()
    await expect(faq.getByText(t.a2)).toContainText(speech)
    await faq.locator('#all-questions').press('Enter')
    await expect(page).toHaveURL(activityUrl(lang) + '#faq')
    await faq.locator('summary').filter({ hasText: t.q5 }).press('Enter')
    await faq.getByRole('link', { name: t.playCups }).press('Enter')
    await expect(page.locator('.picnic')).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
  })
}

test('AR starts only on request and a denied session leaves the 3D demo available', async ({ page }) => {
  await page.addInitScript(() => {
    const requests: unknown[] = []
    Object.defineProperty(window, 'arRequests', { value: requests })
    navigator.mediaDevices.getUserMedia = async () => {
      requests.push('getUserMedia')
      throw new Error('Unexpected camera or microphone request')
    }
    Object.defineProperty(navigator, 'xr', {
      value: {
        isSessionSupported: async (mode: string) => mode === 'immersive-ar',
        requestSession: async (mode: string, options: XRSessionInit = {}) => {
          requests.push({
            mode,
            features: options.requiredFeatures,
            overlay: options.domOverlay?.root instanceof Element,
          })
          throw new DOMException('Permission denied', 'NotAllowedError')
        },
      },
    })
  })
  await page.goto('en/')
  const requests = () => page.evaluate(() => Reflect.get(window, 'arRequests'))
  const start = page.locator('#start-ar')
  await expect(start).toBeVisible()
  expect(await requests()).toEqual([])
  await start.click()
  await expect(page.locator('#webar [role=status]')).toHaveText(en.arError)
  await page.locator('#webar .open').click()
  await expect(page.locator('#stage')).toBeVisible()
  await expect(page.locator('#stage')).toHaveAttribute('data-mode', 'stage')
  for (const word of ['Jump', 'Dance']) {
    await page.locator(`#stage [data-cmd="${word.toLowerCase()}"]`).click()
    await expect(page.locator('#stage output')).toHaveText(word + '!')
  }
  await page.locator('#close').click()
  await expect(page.locator('#webar .open')).toBeFocused()
  expect(await requests()).toEqual([
    {
      mode: 'immersive-ar',
      features: expect.arrayContaining(['hit-test', 'dom-overlay']),
      overlay: true,
    },
  ])
})

test('a browser without AR can open the ordinary 3D demo', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'xr', { value: undefined }))
  await page.goto('en/#demo')
  await expect(page.locator('#webar')).toContainText(en.arFallback)
  await expect(page.locator('#start-ar')).toBeHidden()
  const play = page.locator('#webar .open')
  await play.press('Enter')
  await expect(page.locator('#stage')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#stage')).toBeHidden()
  await expect(play).toBeFocused()
})

test('Quick Look links an image to a local USDZ served with its model type', async ({
  page,
  baseURL,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'xr', { value: undefined })
    const supports = DOMTokenList.prototype.supports
    DOMTokenList.prototype.supports = function (token) {
      return token === 'ar' || supports.call(this, token)
    }
  })
  await page.goto('en/')
  const link = page.locator('#webar a[rel="ar"]')
  await expect(page.locator('#webar .table-tip')).toContainText('Quick Look')
  await expect(page.locator('#webar .open')).toBeVisible()
  await expect(link.locator(':scope > img')).toHaveCount(1)
  const model = new URL('assets/lubbli.usdz', baseURL)
  await expect(link).toHaveJSProperty('href', model.href)
  const response = await page.request.get(model.href)
  expect(response.ok()).toBe(true)
  expect(response.headers()['content-type']).toBe('model/vnd.usdz+zip')
  expect((await response.body()).subarray(0, 4)).toEqual(Buffer.from([80, 75, 3, 4]))
})

import { expect, test } from '@playwright/test'
import { storyCopy } from '../components/story-copy'
import { activityUrl, copies, home, playUrl } from '../content'

test.use({ reducedMotion: 'reduce' })

for (const [lang, speech] of [
  ['en', 'Speech recognition'],
  ['pt-BR', 'reconhecimento de fala'],
  ['es', 'reconocimiento de voz'],
] as const) {
  test(
    'the AR section leads to the table, tells parents what is planned and questions lead to the story · ' +
      lang,
    async ({ page }) => {
      const t = copies[lang]
      await page.goto(home(lang) + '#demo')
      const demo = page.locator('#demo')
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await expect(demo.getByRole('heading', { level: 2 })).toHaveText(t.arHeading)
      await expect(demo.locator('figcaption')).toHaveText(t.arCaption)
      // The preview shows AR for adventures that the free plan is set to offer only in 3D.
      await expect(demo.locator('.table-tip')).toHaveText(t.front.notice)
      await expect(demo.locator('.table-tip')).toHaveText(/3D.*(AR|RA).*Premium/)
      await expect(demo).not.toContainText(/Spin!|R\$/)
      await expect(demo.getByRole('link', { name: t.front.table })).toHaveAttribute(
        'href',
        playUrl(lang) + '#table',
      )

      const faq = page.locator('#faq')
      await expect(faq.locator('#faq-answers details')).toHaveCount(6)
      await faq.locator('summary').filter({ hasText: t.q2 }).press('Enter')
      await expect(faq.getByText(t.a2)).toBeVisible()
      await expect(faq.getByText(t.a2)).toContainText(speech)
      await faq.locator('#all-questions').press('Enter')
      await expect(page).toHaveURL(activityUrl(lang) + '#faq')
      await faq.locator('summary').filter({ hasText: t.q5 }).press('Enter')
      await faq.getByRole('link', { name: t.playCups }).press('Enter')
      await expect(page.locator('.story')).toHaveAttribute('data-beat', 'order')
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
    },
  )
}

test('the camera starts only on request, and a denied session leaves the story on the screen', async ({
  page,
}) => {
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
            gesture: navigator.userActivation.isActive,
            dialogs: document.querySelectorAll('dialog[open]').length,
          })
          throw new DOMException('Permission denied', 'NotAllowedError')
        },
      },
    })
  })
  await page.goto('en/#demo')
  const requests = () => page.evaluate(() => Reflect.get(window, 'arRequests'))
  await page.locator('#open-table').press('Enter')
  await expect(page).toHaveURL('en/play/')
  const story = page.locator('.story')
  await expect(story).toHaveAttribute('data-place', 'table')
  await expect(page.locator('.story-camera')).toContainText(storyCopy.en.simulation)
  expect(await requests()).toEqual([])
  const start = page.locator('#start-ar')
  await start.press('Enter')
  await expect(page.locator('.story-camera [role=status]')).toHaveText(copies.en.arError)
  await expect(start).toBeFocused()
  for (let tap = 0; tap < 3; tap++) await page.locator('#story-egg').press('Enter')
  await expect(page.locator('.story-name')).toHaveCount(3)
  expect(await requests()).toEqual([
    {
      mode: 'immersive-ar',
      features: expect.arrayContaining(['hit-test', 'dom-overlay']),
      overlay: true,
      gesture: true,
      dialogs: 0,
    },
  ])
})

test('a browser without AR plays on the illustrated table', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'xr', { value: undefined }))
  await page.goto('en/play/#table')
  await expect(page.locator('.story')).toHaveAttribute('data-place', 'table')
  await expect(page.locator('#start-ar')).toHaveCount(0)
  await expect(page.locator('.story-camera')).toContainText(storyCopy.en.simulation)
  await page.locator('#story-egg').press('Enter')
  await expect(page.locator('#story-egg')).toHaveText('Tap again')
})

test('Quick Look tells the story from a local USDZ and says there is nothing to choose', async ({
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
  await page.goto('es/jugar/#table')
  const link = page.locator('.story a[rel="ar"]')
  await expect(page.locator('.story-camera')).toContainText(storyCopy.es.apple)
  await expect(link).toHaveAccessibleName(copies.es.arApple)
  await expect(link.locator(':scope > img')).toHaveCount(1)
  const model = new URL('assets/lubbli-story.usdz', baseURL)
  await expect(link).toHaveJSProperty('href', model.href)
  const response = await page.request.get(model.href)
  expect(response.ok()).toBe(true)
  expect(response.headers()['content-type']).toBe('model/vnd.usdz+zip')
  const body = await response.body()
  expect(body.subarray(0, 4)).toEqual(Buffer.from([80, 75, 3, 4]))
  expect(body.length).toBeLessThan(3 * 1024 * 1024)
})

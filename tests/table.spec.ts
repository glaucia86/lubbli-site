import { expect, test, type Page } from '@playwright/test'
import { copies, home, locales } from '../content'
import { launchCopy } from '../components/launch-copy'
import { playCopy } from '../components/play-copy'

// No test here opens a camera. The WebXR session and the share sheet are doubles.
type Device = 'none' | 'quick-look' | 'refused' | 'broken'

async function device(page: Page, kind: Device) {
  await page.addInitScript((kind) => {
    const calls: { gesture: boolean; dialogs: number }[] = []
    Object.defineProperty(window, 'arCalls', { value: calls })
    navigator.mediaDevices.getUserMedia = async () => {
      throw new Error('Unexpected camera or microphone request')
    }
    if (kind === 'quick-look') {
      const supports = DOMTokenList.prototype.supports
      DOMTokenList.prototype.supports = function (token) {
        return token === 'ar' || supports.call(this, token)
      }
    }
    const xr = {
      isSessionSupported: async (mode: string) => mode === 'immersive-ar',
      requestSession: async () => {
        calls.push({
          gesture: navigator.userActivation.isActive,
          dialogs: document.querySelectorAll('dialog[open]').length,
        })
        if (kind === 'refused') throw new DOMException('Permission denied', 'NotAllowedError')
        // The camera opens, then the table cannot be tracked.
        return Object.assign(new EventTarget(), {
          async end(this: EventTarget) {
            this.dispatchEvent(new Event('end'))
          },
        })
      },
    }
    Object.defineProperty(navigator, 'xr', {
      value: kind === 'refused' || kind === 'broken' ? xr : undefined,
    })
  }, kind)
}
const calls = (page: Page) => page.evaluate(() => Reflect.get(window, 'arCalls'))

async function cross(page: Page) {
  await page.locator('#play-puddle').press('Enter')
  const stage = page.locator('#stage')
  const jump = stage.locator('[data-cmd=jump]')
  await expect(stage).toHaveAttribute('data-step', 'turn')
  const before = (await jump.boundingBox())!
  await jump.press('Enter')
  await expect(stage).toHaveAttribute('data-step', 'finish')
  // The button stays under the same finger after the crossing.
  const after = (await jump.boundingBox())!
  expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(1)
  await expect(jump).toBeEnabled()
  await expect(jump).toBeFocused()
  return { stage, jump }
}

for (const locale of locales) {
  test(
    'the opening shows the table and answers a tap without a camera · ' + locale,
    async ({ page }) => {
      await device(page, 'refused')
      await page.goto(home(locale))
      const t = copies[locale]
      await expect(page.locator('.headline p')).toHaveText(t.subtitle)
      await expect(page.locator('.hero-note')).toHaveText(t.illustration)
      await expect(page.locator('#table')).toBeVisible()
      const voice = page.waitForRequest('**/assets/jump.wav*')
      const dinosaur = page.getByRole('button', { name: 'Jump! ' + t.say })
      await dinosaur.press('Enter')
      await voice
      await expect(dinosaur.locator('.bubble')).toHaveClass(/pop/)
      await page.locator('#see-ar').press('Enter')
      await expect(page).toHaveURL(/#webar$/)
      await expect(page.locator('#start-ar')).toBeInViewport()
      await expect(page.locator('.ar-plan')).toContainText(t.arPlan)
      await expect(page.locator('.ar-plan a')).toHaveAttribute('href', /#plans$/)
      expect(await calls(page)).toEqual([])
    },
  )
}

test('after the crossing the dinosaur keeps jumping and a toy continues the game without AR', async ({
  page,
}) => {
  await device(page, 'none')
  await page.goto('pt-br/')
  const { stage, jump } = await cross(page)
  await expect(stage.locator('.play-tray [role=status]')).toHaveText(playCopy['pt-BR'].toy)
  await expect(stage.locator('#open-camera')).toHaveCount(0)
  for (let i = 0; i < 2; i++) {
    await jump.press('Enter')
    await expect(stage).toHaveAttribute('data-step', 'again')
    await expect(jump).toBeEnabled()
    await expect(stage).toHaveAttribute('data-step', 'finish')
  }
  await stage.locator('#at-home').press('Enter')
  await expect(page).toHaveURL('pt-br/familias/#play-at-home')
})

test('landing reveals the family table and shows adults the next step towards the app', async ({
  page,
}) => {
  await device(page, 'none')
  await page.goto('es/')
  await page.locator('#play-puddle').click()
  const table = page.locator('.play-table')
  await expect(table).toHaveCSS('opacity', '0')
  await page.goBack()
  await expect(page.locator('#stage')).toBeHidden()
  const { stage, jump } = await cross(page)
  await expect(table).toHaveCSS('opacity', '1')
  await expect(stage.locator('.play-note')).toHaveText(copies.es.illustration)
  await jump.press('Enter')
  await expect(table).toHaveCSS('opacity', '1')
  const app = stage.locator('#get-app')
  if (await page.locator('.hero-notify').count()) {
    await expect(app).toHaveText(launchCopy.es.notify)
    await app.press('Enter')
    await expect(page).toHaveURL('es/familias/#launch')
    await page.goBack()
    await expect(page).not.toHaveURL(/#launch/)
  } else if (await page.locator('.hero-status').count()) {
    await expect(app).toHaveCount(0)
  }
})

test('the creator’s story opens the game directly and Back returns to the home page', async ({
  page,
}) => {
  await page.goto('pt-br/sobre/')
  await page.locator('.story-actions .btn').click()
  const stage = page.locator('#stage')
  await expect(stage).toHaveAttribute('data-mode', 'puddle')
  await expect(stage).toHaveAttribute('data-step', 'turn')
  await page.goBack()
  await expect(stage).toBeHidden()
  await expect(page).toHaveURL('pt-br/')
  await expect(page.locator('#play-puddle')).toBeFocused()
})

test('a computer without AR offers a code for the phone, and a phone does not', async ({
  page,
  isMobile,
}) => {
  await device(page, 'none')
  await page.goto('en/#webar')
  const phone = page.locator('.ar-phone')
  if (isMobile) return expect(phone).toBeHidden()
  await expect(phone).toContainText(copies.en.arPhone)
  await expect(phone.locator('img')).toHaveJSProperty('complete', true)
  expect(
    await phone.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth),
  ).toBeGreaterThan(0)
})

test('a refused camera returns to the same game and focus', async ({ page }) => {
  await device(page, 'refused')
  await page.goto('pt-br/')
  const { stage, jump } = await cross(page)
  await expect(stage.locator('.play-tray [role=status]')).toHaveText(playCopy['pt-BR'].toTable)
  expect(await calls(page)).toEqual([])
  await stage.locator('#open-camera').press('Enter')
  // WebXR needs the tap itself, and the dialog out of the way of its overlay.
  expect(await calls(page)).toEqual([{ gesture: true, dialogs: 0 }])
  await expect(stage).toBeVisible()
  await expect(stage.locator('.play-tray [role=status]')).toHaveText(copies['pt-BR'].arError)
  await expect(stage.locator('#open-camera')).toBeFocused()
  await jump.press('Enter')
  await expect(stage).toHaveAttribute('data-step', 'again')
  await page.goBack()
  await expect(stage).toBeHidden()
  await expect(page.locator('#play-puddle')).toBeFocused()
  await expect(page).toHaveURL('pt-br/')
})

test('a table that cannot be tracked closes the camera and explains what to do', async ({ page }) => {
  await device(page, 'broken')
  // A fragment in the address makes the browser clear focus when the game's history entry goes away.
  await page.goto('en/#webar')
  const { stage } = await cross(page)
  await stage.locator('#open-camera').press('Enter')
  await expect(stage).toHaveCount(0)
  await expect(page.locator('#ar-overlay')).toBeHidden()
  await expect(page.locator('#webar [role=status]')).toHaveText(copies.en.arError)
  await expect(page.locator('#start-ar')).toBeFocused()
  await expect.poll(() => page.evaluate(() => history.state?.lubbliGame ?? null)).toBe(null)
})

test('an iPhone opens the packaged animation from the end of the game', async ({ page }) => {
  await device(page, 'quick-look')
  await page.goto('es/')
  const { stage } = await cross(page)
  const link = stage.getByRole('link', { name: playCopy.es.camera })
  await expect(link).toHaveAttribute('rel', 'ar')
  await expect(link).toHaveAttribute('href', /lubbli\.usdz$/)
  await expect(link.locator(':scope > img')).toHaveCount(1)
})

for (const locale of locales) {
  test(
    'adults can keep the game or send the link while signups are closed · ' + locale,
    async ({ page }) => {
      await page.addInitScript(() => {
        const sent: unknown[] = []
        Object.defineProperty(window, 'sent', { value: sent })
        Object.defineProperty(navigator, 'share', { value: async (data: unknown) => sent.push(data) })
      })
      await page.goto(home(locale) + '#launch')
      const t = launchCopy[locale]
      const launch = page.locator('#launch')
      test.skip((await launch.locator('.release-action').getAttribute('href'))!.startsWith('http'))
      const share = launch.getByRole('button', { name: t.share })
      await share.press('Enter')
      const sent = await page.evaluate(() => Reflect.get(window, 'sent'))
      expect(sent).toEqual([{ title: 'Lubbli', text: t.shareText, url: expect.stringMatching(/^http/) }])
      expect(new URL(sent[0].url).pathname).toBe(home(locale))
      await launch.getByRole('link', { name: t.keep }).press('Enter')
      await expect(page).toHaveURL(/#play-at-home$/)
      await expect(
        page.locator('.family-instructions').getByRole('button', { name: t.share }),
      ).toBeVisible()
    },
  )
}

test('a browser without a share sheet copies the link or shows it', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined })
    const copied: string[] = []
    Object.defineProperty(window, 'copied', { value: copied })
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          if (location.pathname.includes('/es/')) throw new Error('Not allowed')
          copied.push(text)
        },
      },
    })
  })
  await page.goto('pt-br/#launch')
  await page.locator('#launch .share button').click()
  await expect(page.locator('#launch .share')).toHaveText(launchCopy['pt-BR'].copied)
  expect(await page.evaluate(() => Reflect.get(window, 'copied'))).toEqual([
    expect.stringMatching(/\/pt-br\/$/),
  ])
  await page.goto('es/#launch')
  await page.locator('#launch .share button').click()
  await expect(page.locator('#launch .share a')).toHaveText(/\/es\/$/)
})

for (const [browser, path, label, target] of [
  ['pt-BR', './', null, 'pt-br/'],
  ['pt-PT', './', null, 'pt-br/'],
  ['en-US', './', 'View in English', 'en/'],
  ['fr-FR', './', 'View in English', 'en/'],
  ['es-AR', './', 'Ver en español', 'es/'],
  ['pt-BR', 'en/', 'Ver em português', 'pt-br/'],
  ['es-AR', 'en/', 'Ver en español', 'es/'],
  ['en-US', 'en/', null, 'en/'],
  ['en-US', 'pt-br/', null, 'pt-br/'],
] as const) {
  test.describe('browser in ' + browser, () => {
    test.use({ locale: browser })
    test(`${path} ${label ? 'offers' : 'needs no'} other language`, async ({ page }) => {
      await page.addInitScript(() => {
        Reflect.set(window, 'shift', 0)
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries())
            Reflect.set(window, 'shift', Reflect.get(window, 'shift') + Reflect.get(entry, 'value'))
        }).observe({ type: 'layout-shift', buffered: true })
      })
      await page.goto(path)
      await expect(page.locator('#cinema')).toBeVisible()
      const hint = page.locator('.language-hint:visible')
      await expect(hint).toHaveCount(label ? 1 : 0)
      expect(await page.evaluate(() => Reflect.get(window, 'shift'))).toBeLessThanOrEqual(0.01)
      if (path === './') await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
      if (!label) {
        await expect(page).toHaveURL(target)
        return
      }
      await expect(hint).toHaveText(label)
      expect((await hint.boundingBox())!.height).toBeGreaterThanOrEqual(44)
      await hint.press('Enter')
      await expect(page).toHaveURL(target)
      await expect(page.locator('html')).toHaveAttribute(
        'lang',
        { 'en/': 'en', 'es/': 'es', 'pt-br/': 'pt-BR' }[target],
      )
      await expect(hint).toHaveCount(0)
      await expect(page.locator('#lang')).toBeFocused()
    })
  })
}

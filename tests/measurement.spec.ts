import { expect, test, type Page } from '@playwright/test'
import { approvedServices, campaignUrl, withCampaign } from '../components/measurement'
import {
  activityUrl,
  campaignUrl as adPage,
  copies,
  home,
  locales,
  playUrl,
  privacyUrl,
} from '../content'

test.use({ reducedMotion: 'reduce' })

// Sample IDs load only on this computer with ?preview=measure. Every outside request is stopped here.
const sample = '?preview=measure'
async function watch(page: Page) {
  const hosts: string[] = []
  await page.route(/^https:\/\//, (route) => {
    const { hostname } = new URL(route.request().url())
    hosts.push(hostname)
    if (hostname.endsWith('sibforms.com'))
      return route.fulfill({ headers: { 'Access-Control-Allow-Origin': '*' }, json: { success: true } })
    return route.fulfill({ contentType: 'text/javascript', body: '' })
  })
  return hosts
}
const events = (page: Page) =>
  page.evaluate(() =>
    ((Reflect.get(window, 'dataLayer') ?? []) as ArrayLike<unknown>[])
      .filter((entry) => entry[0] === 'event')
      .map((entry) => entry[1]),
  )
async function pastOpening(page: Page) {
  await page.evaluate(() => window.scrollTo({ top: innerHeight, behavior: 'instant' }))
}

test('only well-formed public IDs and short campaign labels are accepted', () => {
  expect(
    approvedServices({ ga: 'G-ABC1234567', meta: '123456789012345', tiktok: 'C4ABCDEFGHIJKLMNOP00' }),
  ).toEqual({
    ga: 'G-ABC1234567',
    meta: '123456789012345',
    tiktok: 'C4ABCDEFGHIJKLMNOP00',
  })
  expect(approvedServices({ ga: "G-1');alert(1)//", meta: '12', tiktok: 'a b' })).toEqual({
    ga: undefined,
    meta: undefined,
    tiktok: undefined,
  })
  expect(campaignUrl('https://lubbli.com/pt-br/?utm_source=ig&email=a@b.c&fbclid=1#launch')).toBe(
    'https://lubbli.com/pt-br/?utm_source=ig&fbclid=1',
  )
  const store = 'https://play.google.com/store/apps/details?id=com.lubbli.app'
  const linked = new URL(
    withCampaign(store, '?utm_source=tiktok&utm_campaign=lancamento&utm_content=a b'),
  )
  expect(linked.searchParams.get('id')).toBe('com.lubbli.app')
  expect(linked.searchParams.get('referrer')).toBe('utm_source=tiktok&utm_campaign=lancamento')
  expect(withCampaign(store, '?utm_campaign=lancamento')).toBe(store)
  expect(withCampaign('https://example.com/', '?utm_source=tiktok')).toBe('https://example.com/')
})

test('without IDs, no page asks for consent or calls another service', async ({ page }) => {
  test.skip(!!process.env.NEXT_PUBLIC_GA_ID, 'This build has real IDs.')
  const hosts = await watch(page)
  for (const path of [home('pt-BR'), activityUrl('pt-BR'), adPage('pt-BR'), playUrl('pt-BR')]) {
    await page.goto(path)
    await pastOpening(page)
    await page.waitForTimeout(300)
    await expect(page.locator('.consent')).toHaveCount(0)
  }
  await page.goto(privacyUrl('pt-BR') + '#visits')
  await expect(page.locator('#visits')).toContainText('Hoje o site não mede visitas')
  await expect(page.locator('.consent-settings')).toHaveCount(0)
  expect(hosts).toEqual([])
})

for (const locale of locales) {
  test('declining is one tap, is remembered and changes nothing else · ' + locale, async ({ page }) => {
    const hosts = await watch(page)
    await page.goto(home(locale) + sample)
    await expect(page.locator('#play-map')).toBeInViewport()
    await expect(page.locator('.consent')).toHaveCount(0)
    await pastOpening(page)
    const ask = page.locator('.consent')
    await expect(ask).toBeVisible()
    const [no, yes] = await Promise.all([
      ask.locator('button').first().boundingBox(),
      ask.locator('button').last().boundingBox(),
    ])
    expect(Math.min(no!.height, yes!.height)).toBeGreaterThanOrEqual(44)
    expect(Math.abs(no!.width - yes!.width)).toBeLessThanOrEqual(24)
    const dock = page.locator('.mobile-dock')
    if (await dock.isVisible())
      expect((await ask.boundingBox())!.y + (await ask.boundingBox())!.height).toBeLessThanOrEqual(
        (await dock.boundingBox())!.y,
      )
    expect(hosts).toEqual([])
    await ask.locator('button').first().press('Enter')
    await expect(ask).toHaveCount(0)
    await page.reload()
    await pastOpening(page)
    await page.waitForTimeout(300)
    await expect(ask).toHaveCount(0)
    await page.goto(adPage(locale) + sample)
    await pastOpening(page)
    await page.waitForTimeout(300)
    await expect(ask).toHaveCount(0)
    expect(hosts).toEqual([])
  })
}

test('accepting on the home page starts Google only, and the games stay unmeasured', async ({
  page,
}) => {
  const hosts = await watch(page)
  await page.goto(home('en') + sample)
  await pastOpening(page)
  await page.locator('.consent button').last().click()
  await expect.poll(() => hosts).toEqual(['www.googletagmanager.com'])
  const settings = await page.evaluate(() => {
    const layer = Reflect.get(window, 'dataLayer') as ArrayLike<unknown>[]
    return layer.find((entry) => entry[0] === 'config')?.[2]
  })
  expect(settings).toMatchObject({
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  })
  // Stay on the page to read what the tap recorded.
  await page.evaluate(() => document.addEventListener('click', (event) => event.preventDefault()))
  await page.locator('#open-map').click()
  expect(await events(page)).toEqual(['play_click'])
  hosts.length = 0
  await page.goto(playUrl('en') + sample)
  await page.locator('#story-egg').click()
  await page.locator('[data-game=apple]').click()
  await page.locator('[data-fruit=apple]').click()
  await page.waitForTimeout(500)
  expect(hosts).toEqual([])
  expect(
    await page.evaluate(() => ['dataLayer', 'fbq', 'ttq'].filter((name) => name in window)),
  ).toEqual([])
})

test('ad pixels need their own yes and load only on the campaign page', async ({ page }) => {
  const hosts = await watch(page)
  await page.goto(home('es') + sample)
  await pastOpening(page)
  await page.locator('.consent button').last().click()
  await expect.poll(() => hosts).toEqual(['www.googletagmanager.com'])
  hosts.length = 0
  await page.goto(adPage('es') + sample + '&utm_source=instagram')
  await expect.poll(() => hosts).toEqual(['www.googletagmanager.com'])
  await pastOpening(page)
  await expect(page.locator('.consent')).toContainText('TikTok')
  hosts.length = 0
  await page.locator('.consent button').last().click()
  await page.reload()
  await expect
    .poll(() => [...new Set(hosts)].sort())
    .toEqual(['analytics.tiktok.com', 'connect.facebook.net', 'www.googletagmanager.com'])
  const form = page.locator('.release-fields')
  if (await form.count()) {
    await form.locator('input[type=email]').fill('alex@example.com')
    await form.locator('input[type=checkbox]').check()
    await form.locator('button.btn').click()
    await expect(page.locator('.signup-result')).toBeVisible()
    expect(await events(page)).toEqual(['signup_start', 'generate_lead'])
    const sent = await page.evaluate(() =>
      JSON.stringify([
        Reflect.get(Reflect.get(window, 'fbq'), 'queue'),
        [...Reflect.get(window, 'ttq')],
        Array.from(Reflect.get(window, 'dataLayer'), (entry) => Array.from(entry as ArrayLike<unknown>)),
      ]),
    )
    expect(sent).toContain('Lead')
    expect(sent).toContain('SubmitForm')
    expect(sent).not.toContain('alex')
  }
  // The other pages never load a pixel, even after that yes.
  hosts.length = 0
  await page.goto(activityUrl('es') + sample)
  await expect.poll(() => hosts).toEqual(['www.googletagmanager.com'])
})

test('the privacy notice changes the choice and removes the cookies', async ({
  page,
  context,
  baseURL,
}) => {
  await watch(page)
  await page.goto(privacyUrl('en') + sample + '#visits')
  const settings = page.locator('.consent-settings')
  await expect(settings.getByRole('status')).toHaveText('Visits in this browser are not measured.')
  await settings.getByRole('button', { name: 'Accept' }).press('Enter')
  await expect(settings.getByRole('status')).toHaveText('You accepted visit measurement.')
  await context.addCookies([
    { name: '_ga', value: 'sample', url: baseURL! },
    { name: '_fbp', value: 'sample', url: baseURL! },
  ])
  await settings.getByRole('button', { name: 'Decline' }).press('Enter')
  await expect(settings.getByRole('status')).toHaveText('Visits in this browser are not measured.')
  expect(await context.cookies()).toEqual([])
})

test('a browser that asks not to be tracked is never asked again', async ({ page }) => {
  const hosts = await watch(page)
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'globalPrivacyControl', { value: true }),
  )
  await page.goto(home('pt-BR') + sample)
  await pastOpening(page)
  await page.waitForTimeout(400)
  await expect(page.locator('.consent')).toHaveCount(0)
  expect(hosts).toEqual([])
})

test('search engines get the brand and the path, and the ad page stays out of results', async ({
  page,
  request,
}) => {
  const data = async (path: string) => {
    const html = await (await request.get(path)).text()
    const block = /<script type="application\/ld\+json">(.*?)<\/script>/s.exec(html)
    return { html, graph: block && JSON.parse(block[1])['@graph'] }
  }
  for (const locale of locales) {
    const { html, graph } = await data(home(locale))
    expect(graph.map((item: { '@type': string }) => item['@type'])).toEqual(['Organization', 'WebSite'])
    expect(graph[1]).toMatchObject({ inLanguage: locale, description: copies[locale].meta })
    expect(html).not.toContain('noindex')
    const trail = (await data(activityUrl(locale))).graph[0].itemListElement
    expect(trail.map((item: { item: string }) => item.item)).toEqual([
      'https://lubbli.com' + home(locale),
      'https://lubbli.com' + activityUrl(locale),
    ])
    const ad = await data(adPage(locale))
    expect(ad.html).toContain('noindex')
    expect(ad.graph).toBeNull()
  }
  expect(await (await request.get('sitemap.xml')).text()).not.toContain('/app/')
  await page.goto(home('en'))
  const icon = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href')
  expect((await request.get(icon!)).ok()).toBe(true)
  const manifest = await page.locator('link[rel="manifest"]').getAttribute('href')
  const app = await (await request.get(manifest!)).json()
  expect(app).toMatchObject({ name: 'Lubbli', display: 'browser' })
  for (const { src } of app.icons) expect((await request.get(src)).ok()).toBe(true)
})

test('the games don’t even carry the measurement code', async ({ request }) => {
  const scripts = async (path: string) => {
    const html = await (await request.get(path)).text()
    const files = new Set(
      [...html.matchAll(/\/_next\/static\/chunks\/[\w.~-]+\.js/g)].map(([file]) => file),
    )
    const code = await Promise.all([...files].map(async (file) => (await request.get(file)).text()))
    return code.join('')
  }
  expect(await scripts(home('pt-BR'))).toContain('googletagmanager')
  for (const locale of locales)
    expect(await scripts(playUrl(locale))).not.toMatch(
      /googletagmanager|connect\.facebook|analytics\.tiktok/,
    )
})

test.describe('inside a social app', () => {
  test.use({
    userAgent:
      'Mozilla/5.0 (Linux; Android 16; SM-S926B; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36 Instagram 400.0.0.0',
  })
  test('the table offers Chrome and keeps the story playable', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'xr', { value: undefined }))
    await page.goto(playUrl('pt-BR') + '#table')
    await expect(page.locator('.story-camera')).toContainText(copies['pt-BR'].front.inside.android)
    await expect(page.locator('#open-chrome')).toHaveAttribute(
      'href',
      'intent://lubbli.com/pt-br/jogar/#table#Intent;scheme=https;package=com.android.chrome;end',
    )
    await expect(page.locator('#story-egg')).toBeVisible()
  })
})

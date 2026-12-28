// Visits are measured only on pages for adults and only after one of them agrees. The games never
// import this file. Without the public IDs in the build, nothing is offered or loaded.
export type Area = 'site' | 'campaign'
export type Choice = 'all' | 'site' | 'no'
export type Services = { ga?: string; meta?: string; tiktok?: string }
export type Measure =
  'play_click' | 'ar_click' | 'signup_start' | 'generate_lead' | 'plans_view' | 'store_click'

export function approvedServices({ ga, meta, tiktok }: Services): Services {
  return {
    ga: ga && /^G-[A-Z0-9]{6,14}$/.test(ga) ? ga : undefined,
    meta: meta && /^\d{10,20}$/.test(meta) ? meta : undefined,
    tiktok: tiktok && /^[A-Z0-9]{15,30}$/.test(tiktok) ? tiktok : undefined,
  }
}

export const services = approvedServices({
  ga: process.env.NEXT_PUBLIC_GA_ID,
  meta: process.env.NEXT_PUBLIC_META_PIXEL_ID,
  tiktok: process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID,
})

// Sample IDs work only on this computer, so tests can cover consent without a real account.
const samples: Services = { ga: 'G-LOCALTEST', meta: '1000000000000000', tiktok: 'LOCALTESTLOCALTEST00' }
function activeServices() {
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
  return local && new URLSearchParams(location.search).get('preview') === 'measure' ? samples : services
}
export function offers(area: Area) {
  const { ga, meta, tiktok } = activeServices()
  return Boolean(ga || (area === 'campaign' && (meta || tiktok)))
}

const key = 'lubbli-site:consent'
const lifetime = 180 * 24 * 60 * 60 * 1000

export function readChoice(): Choice | undefined {
  if (Reflect.get(navigator, 'globalPrivacyControl')) return 'no'
  try {
    const [choice, time] = (localStorage.getItem(key) ?? '').split(':')
    if (Date.now() - Number(time) > lifetime) return
    return choice === 'all' || choice === 'site' || choice === 'no' ? choice : undefined
  } catch {
    return
  }
}

// Agreeing to visit counts on the site doesn't cover the ad pixels of the campaign page.
export function needsChoice(area: Area) {
  const choice = readChoice()
  const { meta, tiktok } = activeServices()
  return offers(area) && (!choice || (choice === 'site' && area === 'campaign' && !!(meta || tiktok)))
}

export function saveChoice(choice: Choice) {
  try {
    localStorage.setItem(key, choice + ':' + Date.now())
  } catch {
    // Private browsing may disallow storage. The choice still holds for this page.
  }
  if (choice !== 'no') return
  running = undefined
  for (const cookie of document.cookie.split('; ')) {
    const name = cookie.split('=')[0]
    if (!/^(_ga|_fb|_tt)/.test(name)) continue
    for (const domain of ['', `; domain=${location.hostname}`, `; domain=.${location.hostname}`])
      document.cookie = `${name}=; path=/; max-age=0${domain}`
  }
}

type Queue = unknown[] & Record<string, unknown>
type Tag = (...args: unknown[]) => void
let running: { ga?: Tag; meta?: Tag; tiktok?: Tag } | undefined

function script(src: string) {
  const tag = document.createElement('script')
  tag.async = true
  tag.src = src
  document.head.append(tag)
}

// Campaign parameters explain where a visit came from. Anything else stays in the browser.
export function campaignUrl(address: string) {
  const url = new URL(address)
  for (const name of [...url.searchParams.keys()])
    if (!/^(utm_[a-z]+|gclid|gbraid|wbraid|fbclid|ttclid)$/.test(name)) url.searchParams.delete(name)
  url.hash = ''
  return url.href
}

function startGoogle(id: string): Tag {
  const layer: unknown[] = []
  Reflect.set(window, 'dataLayer', layer)
  // Google's tag reads the arguments object itself, not an array.
  const gtag: Tag = function () {
    layer.push(arguments)
  }
  gtag('js', new Date())
  gtag('config', id, {
    page_location: campaignUrl(location.href),
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_expires: lifetime / 1000,
  })
  script('https://www.googletagmanager.com/gtag/js?id=' + id)
  return (name) => gtag('event', name)
}

function startMeta(id: string): Tag {
  const queue: unknown[] = []
  const fbq = Object.assign(
    (...args: unknown[]) => {
      const call = Reflect.get(fbq, 'callMethod')
      if (typeof call === 'function') call.apply(fbq, args)
      else queue.push(args)
    },
    { queue, loaded: true, version: '2.0' },
  )
  Reflect.set(fbq, 'push', fbq)
  Reflect.set(window, 'fbq', fbq)
  Reflect.set(window, '_fbq', fbq)
  // Only the events below are sent. Automatic collection could read buttons and form fields.
  fbq('set', 'autoConfig', false, id)
  fbq('init', id)
  fbq('track', 'PageView')
  script('https://connect.facebook.net/en_US/fbevents.js')
  return (name) => {
    if (name === 'generate_lead') fbq('track', 'Lead')
    if (name === 'store_click') fbq('trackCustom', 'StoreClick')
  }
}

function startTikTok(id: string): Tag {
  const methods =
    'page track identify instances debug on off once ready alias group enableCookie disableCookie holdConsent revokeConsent grantConsent'.split(
      ' ',
    )
  const defer = (queue: Queue, method: string) => {
    queue[method] = (...args: unknown[]) => queue.push([method, ...args])
  }
  const newQueue = () => {
    const queue = [] as unknown as Queue
    for (const method of methods) defer(queue, method)
    return queue
  }
  const source = 'https://analytics.tiktok.com/i18n/pixel/events.js'
  const ttq = newQueue()
  const own = Object.assign([] as unknown as Queue, { _u: source })
  Object.assign(ttq, {
    methods,
    setAndDefer: defer,
    instance() {
      for (const method of methods) defer(own, method)
      return own
    },
    _i: { [id]: own },
    _t: { [id]: Date.now() },
    _o: { [id]: {} },
  })
  Reflect.set(window, 'TiktokAnalyticsObject', 'ttq')
  Reflect.set(window, 'ttq', ttq)
  // The library replaces these methods on the same object once it loads.
  const call = (method: string, ...args: unknown[]) => (ttq[method] as Tag)(...args)
  script(`${source}?sdkid=${id}&lib=ttq`)
  call('page')
  return (name) => {
    if (name === 'generate_lead') call('track', 'SubmitForm')
    if (name === 'store_click') call('track', 'ClickButton')
  }
}

export function start(area: Area) {
  const choice = readChoice()
  if (running || !choice || choice === 'no') return
  const { ga, meta, tiktok } = activeServices()
  const pixels = area === 'campaign' && choice === 'all'
  running = {
    ga: ga ? startGoogle(ga) : undefined,
    meta: pixels && meta ? startMeta(meta) : undefined,
    tiktok: pixels && tiktok ? startTikTok(tiktok) : undefined,
  }
}

export function measure(name: Measure) {
  running?.ga?.(name)
  running?.meta?.(name)
  running?.tiktok?.(name)
}

// Google Play passes this text to the app after an install. Accept short labels only.
export function withCampaign(store: string, search: string) {
  const from = new URLSearchParams(search)
  const labels = new URLSearchParams()
  for (const name of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
    const value = from.get(name)
    if (value && /^[\w.-]{1,60}$/.test(value)) labels.set(name, value)
  }
  if (!labels.has('utm_source') || !store.startsWith('https://play.google.com/store/apps/details?'))
    return store
  const url = new URL(store)
  url.searchParams.set('referrer', labels.toString())
  return url.href
}

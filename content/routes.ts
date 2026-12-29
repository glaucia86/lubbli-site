export const sections = {
  en: {
    family: 'families',
    story: 'about',
    privacy: 'privacy',
    cancel: 'cancel',
    play: 'play',
    campaign: 'app',
  },
  'pt-BR': {
    family: 'familias',
    story: 'sobre',
    privacy: 'privacidade',
    cancel: 'cancelar',
    play: 'jogar',
    campaign: 'app',
  },
  es: {
    family: 'familias',
    story: 'sobre',
    privacy: 'privacidad',
    cancel: 'cancelar',
    play: 'jugar',
    campaign: 'app',
  },
} as const

export type Locale = keyof typeof sections
export type Section = keyof typeof sections.en
export const siteOrigin = 'https://lubbli.com'
export const contactEmail = 'hello@lubbli.com'
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
export const home = (locale: Locale) => basePath + '/' + locale.toLowerCase() + '/'
export const activityUrl = (locale: Locale) => home(locale) + sections[locale].family + '/'
export const storyUrl = (locale: Locale) => home(locale) + sections[locale].story + '/'
export const privacyUrl = (locale: Locale) => home(locale) + sections[locale].privacy + '/'

export const playUrl = (locale: Locale) => home(locale) + sections[locale].play + '/'
// One address per place on the map, in trail order.
export const stopIds = ['hello', 'water', 'apple', 'jump', 'dance', 'in-on'] as const
export const stopUrl = (locale: Locale, stop: (typeof stopIds)[number]) => playUrl(locale) + '#' + stop
export const cancelUrl = (locale: Locale) => home(locale) + sections[locale].cancel + '/'
export const campaignUrl = (locale: Locale) => home(locale) + sections[locale].campaign + '/'

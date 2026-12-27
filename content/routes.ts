export const sections = {
  en: { family: 'families', story: 'about', privacy: 'privacy', cancel: 'cancel' },
  'pt-BR': { family: 'familias', story: 'sobre', privacy: 'privacidade', cancel: 'cancelar' },
  es: { family: 'familias', story: 'sobre', privacy: 'privacidad', cancel: 'cancelar' },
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

export const cancelUrl = (locale: Locale) => home(locale) + sections[locale].cancel + '/'

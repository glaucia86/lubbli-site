export const sections = {
  en: { family: 'families', story: 'about', privacy: 'privacy' },
  'pt-BR': { family: 'familias', story: 'sobre', privacy: 'privacidade' },
  es: { family: 'familias', story: 'sobre', privacy: 'privacidad' },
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

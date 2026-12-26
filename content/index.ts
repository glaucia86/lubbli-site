import en from './en.json'
import pt from './pt-BR.json'
import es from './es.json'

export const copies = { en, 'pt-BR': pt, es }
export type Locale = keyof typeof copies
export type Copy = typeof en
export const locales = Object.keys(copies) as Locale[]
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '/lubbli-site'
export const asset = (file: string) => basePath + '/assets/' + file
const audioVersions: Record<string, string> = JSON.parse(process.env.NEXT_PUBLIC_AUDIO_VERSIONS ?? '{}')
export function hasAudioAsset(file: string) {
  return Boolean(audioVersions[file])
}
export function audioAsset(file: string) {
  const version = audioVersions[file]
  return asset(file) + (version ? '?v=' + version : '')
}
const extension = process.env.NODE_ENV === 'development' ? '' : '.html'
export function home(locale: Locale) {
  return basePath + '/' + (locale === 'en' ? '' : locale.toLowerCase() + extension)
}
export const activityUrl = (locale: Locale) => basePath + '/familias' + extension + '?lang=' + locale
export function requestedLocale(defaultLocale: Locale) {
  const lang = new URLSearchParams(location.search).get('lang')
  return locales.find((locale) => locale === lang) ?? defaultLocale
}
export const storyUrl = (locale: Locale) =>
  basePath + (locale === 'en' ? '' : '/' + locale.toLowerCase()) + '/about' + extension
export const privacyUrl = (locale: Locale) =>
  basePath + (locale === 'en' ? '' : '/' + locale.toLowerCase()) + '/privacy' + extension

import { locales } from '../../content'

export const localized = Object.fromEntries(locales.map((locale) => [locale.toLowerCase(), locale]))
export type Route = { params: Promise<{ lang: string }> }

import type { MetadataRoute } from 'next'
import { locales, pageAlternates } from '../content'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  return (['home', 'play', 'family', 'story', 'privacy'] as const).flatMap((page) =>
    locales.map((locale) => {
      const { canonical, languages } = pageAlternates(locale, page)
      return { url: canonical, alternates: { languages } }
    }),
  )
}

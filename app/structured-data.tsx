import {
  asset,
  copies,
  home,
  pageInfo,
  siteOrigin,
  storyUrl,
  type Locale,
  type Section,
} from '../content'

const url = (path: string) => new URL(path, siteOrigin).href
const brand = url('/#brand')

// Search engines read who makes Lubbli and where each page sits. Keep it to facts the page shows.
export function StructuredData({ locale, page = 'home' }: { locale: Locale; page?: 'home' | Section }) {
  const { title, path } = pageInfo(locale, page)
  const graph =
    page === 'home'
      ? [
          {
            '@type': 'Organization',
            '@id': brand,
            name: 'Lubbli',
            url: url('/'),
            logo: url(asset('icon-512.png')),
            email: 'hello@lubbli.com',
            founder: { '@type': 'Person', name: 'Glaucia Lemos', url: url(storyUrl(locale)) },
          },
          {
            '@type': 'WebSite',
            name: 'Lubbli',
            url: url('/'),
            inLanguage: locale,
            description: copies[locale].meta,
            publisher: { '@id': brand },
          },
        ]
      : [
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Lubbli', item: url(home(locale)) },
              { '@type': 'ListItem', position: 2, name: title, item: url(path(locale)) },
            ],
          },
        ]
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json.replaceAll('<', '\\u003c') }}
    />
  )
}

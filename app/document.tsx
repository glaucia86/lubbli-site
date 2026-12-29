import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import {
  asset,
  copies,
  pageAlternates,
  pageInfo,
  shareImage,
  siteOrigin,
  type Locale,
  type Section,
} from '../content'
import './site.css'
import './ar.css'

export const viewport: Viewport = { themeColor: '#8ae1ff', colorScheme: 'light' }

export function pageMetadata(locale: Locale, page: 'home' | Section = 'home'): Metadata {
  const { title, description } = pageInfo(locale, page)
  const alternates = pageAlternates(locale, page)
  return {
    title,
    description,
    referrer: 'no-referrer',
    // Ads lead to this page. Search results lead to the home page.
    ...(page === 'campaign' && { robots: { index: false, follow: true } }),
    alternates,
    openGraph: {
      type: 'website',
      siteName: 'Lubbli',
      url: alternates.canonical,
      title,
      description,
      locale: { en: 'en_US', 'pt-BR': 'pt_BR', es: 'es_ES' }[locale],
      images: [
        {
          url: new URL(shareImage(locale), siteOrigin).href,
          width: 1200,
          height: 630,
          alt: copies[locale].scene,
        },
      ],
    },
    twitter: { card: 'summary_large_image' },
  }
}

// The site root opens in Portuguese. Mark the family's language before the first paint, so nothing
// moves. English is the invitation at the root for any language the site doesn't have.
const hint = (locale: Locale, fallback: string) => `{
  const codes = { pt: 'pt-BR', es: 'es', en: 'en' }
  const tags = navigator.languages || [navigator.language]
  const lang = tags.map((tag) => codes[tag.slice(0, 2).toLowerCase()]).find(Boolean) || '${fallback}'
  if (lang && lang !== '${locale}') document.documentElement.dataset.hint = lang
}`

export function Document({
  locale,
  root = false,
  children,
}: {
  locale: Locale
  root?: boolean
  children: ReactNode
}) {
  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        {(root || locale === 'en') && (
          <script dangerouslySetInnerHTML={{ __html: hint(locale, root ? 'en' : '') }} />
        )}
        {['fredoka', 'nunito'].map((name) => (
          <link
            key={name}
            rel="preload"
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
            href={asset(name + '.woff2')}
          />
        ))}
        {/* Paint the opening in one piece. Its buttons sit below the scene and would push it up. */}
        <link rel="expect" href="#top" blocking="render" />
        <link rel="icon" href={asset('lubbli.svg')} type="image/svg+xml" />
        <link rel="apple-touch-icon" href={asset('icon-180.png')} />
        <link rel="stylesheet" href={asset('fonts.css')} />
      </head>
      <body>{children}</body>
    </html>
  )
}

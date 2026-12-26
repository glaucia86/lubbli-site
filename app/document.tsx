import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { asset, pageInfo, type Locale, type Section } from '../content'
import './site.css'
import './ar.css'

export const viewport: Viewport = { themeColor: '#8ae1ff', colorScheme: 'light' }

export function pageMetadata(locale: Locale, page: 'home' | Section = 'home'): Metadata {
  const { title, description, path } = pageInfo(locale, page)
  const origin = new URL('https://glaucia86.github.io')
  const url = (path: string) => new URL(path, origin).href
  return {
    title,
    description,
    referrer: 'no-referrer',
    alternates: {
      canonical: url(path(locale)),
      languages: {
        en: url(path('en')),
        'pt-BR': url(path('pt-BR')),
        es: url(path('es')),
        'x-default': url(path('en')),
      },
    },
    openGraph: {
      type: 'website',
      siteName: 'Lubbli',
      url: url(path(locale)),
      title,
      description,
      locale: { en: 'en_US', 'pt-BR': 'pt_BR', es: 'es_ES' }[locale],
      images: [url(asset('lumi-' + locale.toLowerCase() + '.jpg'))],
    },
    twitter: { card: 'summary_large_image' },
  }
}

export function Document({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html lang={locale}>
      <head>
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
        <link rel="icon" href={asset('lubbli.svg')} type="image/svg+xml" />
        <link rel="stylesheet" href={asset('fonts.css')} />
      </head>
      <body>{children}</body>
    </html>
  )
}

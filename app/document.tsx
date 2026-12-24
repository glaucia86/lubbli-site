import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { asset, copies, home, type Locale } from '../content'
import './site.css'
import './ar.css'

export const viewport: Viewport = { themeColor: '#8ae1ff', colorScheme: 'light' }

export function pageMetadata(locale: Locale): Metadata {
  const t = copies[locale]
  const title = t.h1 + ' ' + t.end
  const origin = new URL('https://glaucia86.github.io')
  const url = (path: string) => new URL(path, origin)
  return {
    title,
    description: t.meta,
    referrer: 'no-referrer',
    alternates: {
      canonical: url(home(locale)),
      languages: {
        en: url(home('en')),
        'pt-BR': url(home('pt-BR')),
        es: url(home('es')),
        'x-default': url(home('en')),
      },
    },
    openGraph: {
      type: 'website',
      siteName: 'Lubbli',
      title,
      description: t.meta,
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

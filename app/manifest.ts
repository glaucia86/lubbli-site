import type { MetadataRoute } from 'next'
import { asset, copies, home } from '../content'

export const dynamic = 'force-static'

// A name and an icon for a home screen shortcut. It opens in the browser, so nobody takes the
// website for the app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Lubbli',
    short_name: 'Lubbli',
    description: copies['pt-BR'].meta,
    lang: 'pt-BR',
    start_url: home('pt-BR'),
    display: 'browser',
    background_color: '#fff9eb',
    theme_color: '#8ae1ff',
    icons: [192, 512].map((size) => ({
      src: asset(`icon-${size}.png`),
      sizes: `${size}x${size}`,
      type: 'image/png',
    })),
  }
}

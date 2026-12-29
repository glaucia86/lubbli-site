import { useEffect, useState } from 'react'
import {
  activityUrl,
  campaignUrl,
  copies,
  home,
  locales,
  pageInfo,
  playUrl,
  shareImage,
  type Locale,
} from '../content'

const paths = { home, family: activityUrl, play: playUrl, campaign: campaignUrl }
type Page = keyof typeof paths

// Switch the text and the shareable URL without restarting the current turn.
export function usePageLanguage(initial: Locale, page: Page) {
  const [locale, setLocale] = useState(initial)
  const path = paths[page]

  function change(next: Locale) {
    const url = new URL(location.href)
    url.pathname = path(next)
    url.searchParams.delete('lang')
    if (url.href !== location.href) history.replaceState(history.state, '', url)
    // Once someone picks a language, stop suggesting another one.
    if (document.documentElement.lang !== next) delete document.documentElement.dataset.hint
    setLocale(next)
  }

  useEffect(() => {
    function restoreLanguage() {
      const requested = new URLSearchParams(location.search).get('lang')?.toLowerCase()
      change(
        locales.find((lang) => lang.toLowerCase() === requested) ??
          locales.find((lang) => path(lang) === location.pathname) ??
          initial,
      )
    }
    restoreLanguage()
    window.addEventListener('popstate', restoreLanguage)
    return () => window.removeEventListener('popstate', restoreLanguage)
  }, [initial, path])

  useEffect(() => {
    const { title, description } = pageInfo(locale, page)
    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    const url = new URL(path(locale), canonical?.href ?? location.href)
    const image = new URL(shareImage(locale), url)
    document.documentElement.lang = locale
    document.title = title
    if (canonical) canonical.href = url.href

    function meta(selector: string, value: string) {
      document.head.querySelectorAll<HTMLMetaElement>(selector).forEach((tag) => {
        tag.content = value
      })
    }
    meta('meta[name="description"]', description)
    meta('meta[property="og:title"], meta[name="twitter:title"]', title)
    meta('meta[property="og:description"], meta[name="twitter:description"]', description)
    meta('meta[property="og:image"], meta[name="twitter:image"]', image.href)
    meta('meta[property="og:image:alt"], meta[name="twitter:image:alt"]', copies[locale].scene)
    meta('meta[property="og:url"]', url.href)
    meta('meta[property="og:locale"]', { en: 'en_US', 'pt-BR': 'pt_BR', es: 'es_ES' }[locale])
  }, [locale, page, path])

  return { locale, change }
}

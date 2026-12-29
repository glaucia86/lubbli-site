import cancel from './cancel.json'
import en from './en.json'
import pt from './pt-BR.json'
import es from './es.json'
import {
  basePath,
  home,
  activityUrl,
  siteOrigin,
  storyUrl,
  privacyUrl,
  cancelUrl,
  playUrl,
  campaignUrl,
  type Locale,
  type Section,
} from './routes'

export * from './routes'

export const copies = { 'pt-BR': pt, en, es }
export type Copy = typeof en
export const locales = Object.keys(copies) as Locale[]
export const asset = (file: string) => basePath + '/assets/' + file
export const shareImage = (locale: Locale) => asset('share-' + locale.toLowerCase() + '.jpg')
const audioVersions: Record<string, string> = JSON.parse(process.env.NEXT_PUBLIC_AUDIO_VERSIONS ?? '{}')
export function hasAudioAsset(file: string) {
  return Boolean(audioVersions[file])
}
export function audioAsset(file: string) {
  const version = audioVersions[file]
  return asset(file) + (version ? '?v=' + version : '')
}

export function pageInfo(locale: Locale, page: 'home' | Section) {
  const t = copies[locale]
  return {
    home: { title: t.pageTitle, description: t.meta, path: home },
    family: {
      title: 'Lubbli · ' + t.activity.head,
      description: t.activity.description,
      path: activityUrl,
    },
    story: { title: t.origin + ' · Glaucia Lemos', description: t.story.meta, path: storyUrl },
    cancel: {
      title: cancel[locale].title + ' · Lubbli',
      description: cancel[locale].intro,
      path: cancelUrl,
    },
    campaign: { title: t.pageTitle, description: t.meta, path: campaignUrl },
    play: { title: t.world.title, description: t.world.meta, path: playUrl },
    privacy: { title: t.privacyTitle + ' · Lubbli', description: t.pSite, path: privacyUrl },
  }[page]
}

export function pageAlternates(locale: Locale, page: 'home' | Section) {
  const { path } = pageInfo(locale, page)
  const url = (lang: Locale) => new URL(path(lang), siteOrigin).href
  return {
    canonical: url(locale),
    languages: { en: url('en'), 'pt-BR': url('pt-BR'), es: url('es'), 'x-default': url('en') },
  }
}

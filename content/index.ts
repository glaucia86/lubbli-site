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

// Keep the product description in sync across pages, launch messages and link previews.
function localize(t: typeof en) {
  const appDescription = t.front.h1.join(' ')
  const inSentence = appDescription[0].toLowerCase() + appDescription.slice(1)
  return {
    ...t,
    appDescription,
    pageTitle: 'Lubbli · ' + appDescription,
    meta: appDescription + '. ' + t.meta,
    authorText: t.authorText.replace('{app}', inSentence),
    story: { ...t.story, meta: t.story.meta.replace('{app}', inSentence) },
  }
}

export const copies = { 'pt-BR': localize(pt), en: localize(en), es: localize(es) }
export type Copy = (typeof copies)['en']
export const locales = Object.keys(copies) as Locale[]
export const asset = (file: string) => basePath + '/assets/' + file
export const shareImage = (locale: Locale) => asset('share-' + locale.toLowerCase() + '.jpg?v=2')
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
      description: t.appDescription + '. ' + t.activity.description,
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

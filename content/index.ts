import cancel from './cancel.json'
import en from './en.json'
import pt from './pt-BR.json'
import es from './es.json'
import {
  basePath,
  home,
  activityUrl,
  storyUrl,
  privacyUrl,
  cancelUrl,
  type Locale,
  type Section,
} from './routes'

export * from './routes'

export const copies = { en, 'pt-BR': pt, es }
export type Copy = typeof en
export const locales = Object.keys(copies) as Locale[]
export const asset = (file: string) => basePath + '/assets/' + file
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
    home: { title: t.h1 + ' ' + t.end, description: t.meta, path: home },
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
    privacy: { title: t.privacyTitle + ' · Lubbli', description: t.pSite, path: privacyUrl },
  }[page]
}

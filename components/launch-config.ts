import type { Locale } from '../content'

type Forms = Record<Locale, string | undefined>
type Stores = { android?: string; iphone?: string }

// Public embed URLs only. Reject lookalike hosts, credentials and URL parameters.
// The server never receives an email address or a Brevo API key.
export function approvedForms(candidates: Forms) {
  const values = [candidates.en, candidates['pt-BR'], candidates.es].map((url) =>
    url?.replace('/v2/serve/', '/serve/'),
  )
  if (
    new Set(values).size !== 3 ||
    !values.every(
      (url) => url && /^https:\/\/[a-z0-9-]+\.sibforms\.com\/serve\/[A-Za-z0-9_-]{32,}={0,2}$/.test(url),
    )
  )
    return null
  return { en: values[0]!, 'pt-BR': values[1]!, es: values[2]! }
}

export const launchForms = approvedForms({
  en: process.env.NEXT_PUBLIC_BREVO_FORM_EN,
  'pt-BR': process.env.NEXT_PUBLIC_BREVO_FORM_PT_BR,
  es: process.env.NEXT_PUBLIC_BREVO_FORM_ES,
})

// Only set a URL after checking that the listing is public and belongs to Lubbli.
// Store availability depends on the account's market, not the language of this site.
export function publishedStores({ android, iphone }: Stores): Stores {
  return {
    android:
      android &&
      /^https:\/\/play\.google\.com\/store\/apps\/details\?id=[a-zA-Z][\w]*(\.[a-zA-Z][\w]*)+$/.test(
        android,
      )
        ? android
        : undefined,
    iphone:
      iphone &&
      /^https:\/\/apps\.apple\.com\/(?:[a-z]{2}\/)?app\/(?:[a-zA-Z0-9-]+\/)?id[0-9]+$/.test(iphone)
        ? iphone
        : undefined,
  }
}

export const stores = publishedStores({
  android: process.env.NEXT_PUBLIC_GOOGLE_PLAY_URL,
  iphone: process.env.NEXT_PUBLIC_APP_STORE_URL,
})

import { Cancel } from '../../../components/cancel'
import { notFound } from 'next/navigation'
import { Story } from '../../../components/creator'
import { Privacy } from '../../../components/privacy'
import { World } from '../../../components/world'
import { sections, type Section } from '../../../content'
import { pageMetadata } from '../../document'
import { localized } from '../locales'
import { Activity } from './activity'
import './activity.css'

type Route = { params: Promise<{ lang: string; section: string }> }

export const dynamicParams = false
export function generateStaticParams({ params }: { params: { lang: string } }) {
  return Object.values(sections[localized[params.lang]]).map((section) => ({ section }))
}

async function resolvePage({ params }: Route) {
  const { lang, section } = await params
  const locale = localized[lang]
  const paths = sections[locale]
  const page = (Object.keys(paths) as Section[]).find((key) => paths[key] === section)
  if (!page) notFound()
  return { locale, page }
}

export async function generateMetadata(route: Route) {
  const { locale, page } = await resolvePage(route)
  return pageMetadata(locale, page)
}

export default async function LocalizedPage(route: Route) {
  const { locale, page } = await resolvePage(route)
  if (page === 'family') return <Activity initialLocale={locale} />
  if (page === 'story') return <Story locale={locale} />
  if (page === 'play') return <World initialLocale={locale} />
  if (page === 'cancel') return <Cancel locale={locale} />
  return <Privacy locale={locale} />
}

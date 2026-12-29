import { notFound } from 'next/navigation'
import { Story } from '../../../components/creator'
import { Privacy } from '../../../components/privacy'
import { sections, type Locale, type Section } from '../../../content'
import { pageMetadata } from '../../document'
import { StructuredData } from '../../structured-data'
import { localized } from '../locales'
import { Activity, Campaign, Cancel, World } from './views'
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

function Content({ locale, page }: { locale: Locale; page: Section }) {
  if (page === 'family') return <Activity initialLocale={locale} />
  if (page === 'story') return <Story locale={locale} />
  if (page === 'campaign') return <Campaign initialLocale={locale} />
  if (page === 'play') return <World initialLocale={locale} />
  if (page === 'cancel') return <Cancel locale={locale} />
  return <Privacy locale={locale} />
}

export default async function LocalizedPage(route: Route) {
  const { locale, page } = await resolvePage(route)
  return (
    <>
      {/* A browser can paint the next panel before applying :target to the empty price list. */}
      {page === 'family' && (
        <script
          dangerouslySetInnerHTML={{
            __html:
              "if(location.hash==='#android-brasil')document.documentElement.dataset.directPlans=''",
          }}
        />
      )}
      {page !== 'campaign' && <StructuredData locale={locale} page={page} />}
      <Content locale={locale} page={page} />
    </>
  )
}

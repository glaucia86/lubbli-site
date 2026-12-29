import { Home } from '../../components/home'
import { StructuredData } from '../structured-data'
import { localized, type Route } from './locales'
export default async function LocalizedHome({ params }: Route) {
  const locale = localized[(await params).lang]
  return (
    <>
      <StructuredData locale={locale} />
      <Home initialLocale={locale} />
    </>
  )
}

import { Home } from '../../components/home'
import { localized, type Route } from './locales'
export default async function LocalizedHome({ params }: Route) {
  return <Home initialLocale={localized[(await params).lang]} />
}

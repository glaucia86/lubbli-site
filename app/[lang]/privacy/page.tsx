import { Privacy } from '../../../components/privacy'
import { pageMetadata } from '../../document'
import { localized, type Route } from '../locales'

export async function generateMetadata({ params }: Route) {
  return pageMetadata(localized[(await params).lang], 'privacy')
}
export default async function Notice({ params }: Route) {
  return <Privacy locale={localized[(await params).lang]} />
}

import { Story } from '../../../components/creator'
import { pageMetadata } from '../../document'
import { localized, type Route } from '../locales'
export async function generateMetadata({ params }: Route) {
  return pageMetadata(localized[(await params).lang], 'story')
}
export default async function About({ params }: Route) {
  return <Story locale={localized[(await params).lang]} />
}

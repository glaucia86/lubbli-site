import { Privacy } from '../../../components/privacy'
import { pageMetadata } from '../../document'

export const metadata = pageMetadata('en', 'privacy')
export default function Notice() {
  return <Privacy locale="en" />
}

import { Home } from '../../components/home'
import { pageMetadata } from '../document'
export const metadata = pageMetadata('en')
export default function Index() {
  return <Home initialLocale="en" />
}

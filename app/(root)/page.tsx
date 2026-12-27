import { Home } from '../../components/home'
import { pageMetadata } from '../document'
export const metadata = pageMetadata('pt-BR')
export default function Index() {
  return <Home initialLocale="pt-BR" />
}

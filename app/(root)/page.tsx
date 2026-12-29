import { Home } from '../../components/home'
import { pageMetadata } from '../document'
import { StructuredData } from '../structured-data'
export const metadata = pageMetadata('pt-BR')
export default function Index() {
  return (
    <>
      <StructuredData locale="pt-BR" />
      <Home initialLocale="pt-BR" />
    </>
  )
}

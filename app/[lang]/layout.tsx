import type { ReactNode } from 'react'
import { Document, pageMetadata } from '../document'
import { localized, type Route } from './locales'
export { viewport } from '../document'
export const dynamicParams = false
export function generateStaticParams() {
  return Object.keys(localized).map((lang) => ({ lang }))
}
export async function generateMetadata({ params }: Route) {
  return pageMetadata(localized[(await params).lang])
}
export default async function Layout({ children, params }: Route & { children: ReactNode }) {
  return <Document locale={localized[(await params).lang]}>{children}</Document>
}

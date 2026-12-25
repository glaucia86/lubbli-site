import { useEffect, useState } from 'react'
import type { Locale } from '../content'
import { Icon } from './art'
import './mobile-dock.css'

const tabs = [
  ['top', 'house'],
  ['how', 'phone'],
  ['journey', 'map'],
  ['demo', 'table'],
  ['family', 'heart'],
] as const
const names = {
  'pt-BR': {
    tabs: ['Início', 'App', 'Mapa', 'RA', 'Família'],
    nav: 'Atalhos',
    ar: 'Realidade aumentada',
  },
  en: { tabs: ['Home', 'App', 'Map', 'AR', 'Family'], nav: 'Shortcuts', ar: 'Augmented reality' },
  es: { tabs: ['Inicio', 'App', 'Mapa', 'RA', 'Familia'], nav: 'Atajos', ar: 'Realidad aumentada' },
}

export function MobileDock({ locale, hidden }: { locale: Locale; hidden: boolean }) {
  const [current, setCurrent] = useState(0)
  const labels = names[locale]
  useEffect(() => {
    const portrait = window.matchMedia('(max-width: 767px) and (min-height: 540px)')
    const sections = tabs.map(([id]) => document.getElementById(id))
    function update() {
      if (!portrait.matches) return
      const line = window.innerHeight / 3
      let visible = -1
      for (const [i, section] of sections.entries()) {
        const rect = section?.getBoundingClientRect()
        if (rect && rect.top <= line && rect.bottom > line) {
          visible = i
          break
        }
      }
      setCurrent(visible)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])
  return (
    <nav className="mobile-dock" aria-label={labels.nav} hidden={hidden}>
      {tabs.map(([id, icon], i) => (
        <a
          key={id}
          href={'#' + id}
          aria-label={id === 'demo' ? labels.ar : undefined}
          aria-current={i === current ? 'location' : undefined}
        >
          <Icon name={icon} />
          {labels.tabs[i]}
        </a>
      ))}
    </nav>
  )
}

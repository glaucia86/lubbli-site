'use client'

import { useEffect, useState } from 'react'
import { privacyUrl, type Locale } from '../content'
import {
  measure,
  needsChoice,
  offers,
  readChoice,
  saveChoice,
  start,
  withCampaign,
  type Area,
  type Choice,
} from './measurement'
import './consent.css'

const copy = {
  'pt-BR': {
    title: 'Medição de visitas',
    site: 'Podemos contar esta visita com o Google Analytics? Os jogos nunca são medidos.',
    campaign:
      'Podemos contar esta visita com Google, Meta e TikTok? Eles sabem da visita e da inscrição, sem receber seu e-mail.',
    yes: 'Aceitar',
    no: 'Recusar',
    privacy: 'Privacidade',
    state: {
      all: 'Você aceitou a medição e os pixels de anúncios.',
      site: 'Você aceitou a medição de visitas.',
      no: 'As visitas neste navegador não são medidas.',
    },
  },
  en: {
    title: 'Visit measurement',
    site: 'May we count this visit with Google Analytics? The games are never measured.',
    campaign:
      'May we count this visit with Google, Meta and TikTok? They learn about the visit and the signup, never your email.',
    yes: 'Accept',
    no: 'Decline',
    privacy: 'Privacy',
    state: {
      all: 'You accepted visit measurement and ad pixels.',
      site: 'You accepted visit measurement.',
      no: 'Visits in this browser are not measured.',
    },
  },
  es: {
    title: 'Medición de visitas',
    site: '¿Podemos contar esta visita con Google Analytics? Los juegos nunca se miden.',
    campaign:
      '¿Podemos contar esta visita con Google, Meta y TikTok? Sabrán de la visita y la inscripción, sin recibir tu correo.',
    yes: 'Aceptar',
    no: 'Rechazar',
    privacy: 'Privacidad',
    state: {
      all: 'Aceptaste la medición y los píxeles de anuncios.',
      site: 'Aceptaste la medición de visitas.',
      no: 'Las visitas en este navegador no se miden.',
    },
  },
}

// One listener reads the page's data-measure labels, so buttons don't depend on this file.
export function Measurement({ locale, area = 'site' }: { locale: Locale; area?: Area }) {
  const [asking, setAsking] = useState(false)
  const t = copy[locale]
  useEffect(() => {
    start(area)
    function click(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest('a, button') : null
      if (
        link instanceof HTMLAnchorElement &&
        link.href.startsWith('https://play.google.com/store/apps/')
      )
        link.href = withCampaign(link.href, location.search)
      const name = link?.closest<HTMLElement>('[data-measure]')?.dataset.measure
      if (name) measure(name as Parameters<typeof measure>[0])
      else if (
        link instanceof HTMLAnchorElement &&
        /^https:\/\/(play\.google|apps\.apple)\.com\//.test(link.href)
      )
        measure('store_click')
    }
    let typing = false
    function focus(event: FocusEvent) {
      if (typing || !(event.target instanceof Element) || !event.target.closest('.release-fields'))
        return
      typing = true
      measure('signup_start')
    }
    const lead = () => measure('generate_lead')
    document.addEventListener('click', click, true)
    document.addEventListener('focusin', focus)
    window.addEventListener('lubbli:signup', lead)
    const plans = document.getElementById('plans')
    const seen = new IntersectionObserver((entries) => {
      if (!entries.at(-1)!.isIntersecting) return
      seen.disconnect()
      measure('plans_view')
    })
    if (plans) seen.observe(plans)
    return () => {
      document.removeEventListener('click', click, true)
      document.removeEventListener('focusin', focus)
      window.removeEventListener('lubbli:signup', lead)
      seen.disconnect()
    }
  }, [area])

  // The question waits until someone moves past the opening, so it never covers its buttons.
  useEffect(() => {
    if (!needsChoice(area)) return
    const show = () => {
      const rest = document.documentElement.scrollHeight - window.innerHeight
      if (window.scrollY < Math.min(window.innerHeight * 0.4, rest / 2)) return
      setAsking(true)
      window.removeEventListener('scroll', show)
    }
    window.addEventListener('scroll', show, { passive: true })
    show()
    return () => window.removeEventListener('scroll', show)
  }, [area])

  function answer(choice: Choice) {
    saveChoice(choice)
    setAsking(false)
    start(area)
  }
  if (!asking) return null
  return (
    <section className="consent" aria-label={t.title}>
      <p>
        {t[area]} <a href={privacyUrl(locale) + '#visits'}>{t.privacy}</a>
      </p>
      <div>
        <button type="button" onClick={() => answer('no')}>
          {t.no}
        </button>
        <button type="button" onClick={() => answer(area === 'campaign' ? 'all' : 'site')}>
          {t.yes}
        </button>
      </div>
    </section>
  )
}

// The privacy notice shows the current choice and lets an adult change it.
export function ConsentSettings({ locale }: { locale: Locale }) {
  const [choice, setChoice] = useState<Choice | null>(null)
  const t = copy[locale]
  useEffect(() => {
    if (offers('campaign')) setChoice(readChoice() ?? 'no')
  }, [])
  if (!choice) return null
  const update = (next: Choice) => {
    saveChoice(next)
    setChoice(next)
  }
  return (
    <div className="consent-settings">
      <p role="status">{t.state[choice]}</p>
      <button type="button" aria-pressed={choice === 'no'} onClick={() => update('no')}>
        {t.no}
      </button>
      <button type="button" aria-pressed={choice !== 'no'} onClick={() => update('site')}>
        {t.yes}
      </button>
    </div>
  )
}

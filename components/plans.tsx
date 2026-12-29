'use client'

import { useEffect, useLayoutEffect, useState } from 'react'
import { asset, type Locale } from '../content'
import { Icon } from './art'
import { branded } from './brand'
import { planCopy } from './plan-copy'
import './plans.css'

const monthlyCents = { start: 0, course: 3990, premium: 5990 }
const tiers = ['start', 'course', 'premium'] as const
type Tier = (typeof tiers)[number]

function PlanArt({ tier }: { tier: Tier }) {
  return (
    <div className="plan-art" aria-hidden="true">
      <Icon name="star" />
      {tier === 'start' ? (
        <svg viewBox="0 0 120 120">
          <path fill="#39ae79" d="M44 96Q7 100 5 57q34 8 39 39m31 1q2-33 38-43-1 38-38 43" />
          <path fill="#9de349" d="M84 91q-4-41 17-54 10 23-17 54M33 85Q7 73 22 39q21 16 11 46" />
          <path
            fill="#ffedb8"
            stroke="#df9f51"
            strokeWidth="3"
            d="M25 70C25 43 45 11 60 11s35 32 35 59C95 116 25 116 25 70Z"
          />
          <ellipse cx="58" cy="55" rx="28" ry="38" fill="#fffce1" />
          <g fill="#36c59c">
            <ellipse cx="58" cy="29" rx="11" ry="8" />
            <circle cx="40" cy="61" r="10" />
            <circle cx="79" cy="48" r="7" />
            <circle cx="69" cy="76" r="12" />
          </g>
          <path fill="#dd8537" d="M8 88Q59 72 112 88L98 106Q60 118 22 106Z" />
          <path
            d="M16 90Q63 108 103 85M22 83Q50 100 97 100"
            fill="none"
            stroke="#ffbc52"
            strokeWidth="9"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <img
          src={asset(tier === 'course' ? 'leap.webp' : 'buddies.webp')}
          alt=""
          width="900"
          height="900"
          loading="lazy"
        />
      )}
    </div>
  )
}

function PlanCard({ locale, tier, price }: { locale: Locale; tier: Tier; price: string }) {
  const [expanded, setExpanded] = useState(false)
  const t = planCopy[locale]
  const title = { start: t.free, course: '3D', premium: 'Premium' }[tier]
  const benefits = 'benefits-' + tier
  return (
    <article className="plan-option" data-plan={tier} aria-labelledby={'plan-' + tier}>
      <div className="plan-overview">
        <header>
          <h3 id={'plan-' + tier}>{branded('Lubbli ' + title)}</h3>
          <PlanArt tier={tier} />
        </header>
        <p className="plan-rate" id={'rate-' + tier}>
          <strong>{price}</strong>
          <span>{tier === 'start' ? t.unlimited : t.monthly}</span>
        </p>
        <button
          className="plan-toggle"
          type="button"
          aria-label={t.benefits + ' · Lubbli ' + title}
          aria-describedby={'rate-' + tier}
          aria-controls={benefits}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {t.benefits}
          <Icon name="down" />
        </button>
      </div>
      <ul id={benefits}>
        {t[tier].map((benefit) => (
          <li key={benefit}>
            <Icon name="check" />
            {benefit}
          </li>
        ))}
      </ul>
    </article>
  )
}

function Comparison({ locale }: { locale: Locale }) {
  const t = planCopy[locale]
  // All amounts refer to the same launch market, including on the Spanish page.
  const brl = new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
  const price = (cents: number) => brl.format(cents / 100)

  return (
    <>
      <h3 className="plans-market" id="plans-market" tabIndex={-1}>
        {t.market}
      </h3>
      <div className="plans-grid">
        {tiers.map((tier) => (
          <PlanCard key={tier} tier={tier} locale={locale} price={price(monthlyCents[tier])} />
        ))}
      </div>
      <p className="plans-extra">
        <Icon name="star" />
        <span>
          {t.difference} <strong>{price(monthlyCents.premium - monthlyCents.course)}</strong> {t.extra}
        </span>
      </p>
      <div className="plans-notes">
        <p>
          <Icon name="heart" />
          {t.profiles}
        </p>
        <p>
          <Icon name="shield" />
          {t.shared}
        </p>
        <p>
          <Icon name="house" />
          {t.ending}
        </p>
      </div>
    </>
  )
}

export function Plans({ locale }: { locale: Locale }) {
  const t = planCopy[locale]
  const [open, setOpen] = useState<boolean | null>(null)

  useEffect(() => {
    // The language picker retains the fragment. Device type and language never pick a market.
    const readMarket = () => setOpen(location.hash === '#android-brasil')
    readMarket()
    window.addEventListener('hashchange', readMarket)
    window.addEventListener('pageshow', readMarket)
    return () => {
      window.removeEventListener('hashchange', readMarket)
      window.removeEventListener('pageshow', readMarket)
    }
  }, [])

  // Scroll after the cards exist. An empty fragment can anchor the viewport to the launch panel below.
  useLayoutEffect(() => {
    if (open === null) return
    delete document.documentElement.dataset.directPlans
    if (!open) return
    if (document.activeElement?.getAttribute('aria-controls') === 'android-brasil')
      document.getElementById('plans-market')?.focus({ preventScroll: true })
    document.getElementById('android-brasil')?.scrollIntoView()
  }, [open])

  function togglePlans() {
    history.replaceState(history.state, '', open ? '#plans' : '#android-brasil')
    setOpen(!open)
    if (open) document.getElementById('plans')?.scrollIntoView()
  }

  return (
    <section id="plans" className="family-plans" aria-labelledby="plans-heading">
      <div className="plans-intro">
        <div>
          <h2 id="plans-heading">{t.heading}</h2>
          <p>{t.intro}</p>
        </div>
        <button
          type="button"
          aria-controls="android-brasil"
          disabled={open === null}
          aria-expanded={open ?? false}
          onClick={togglePlans}
        >
          {open ? t.hide : t.show}
          <Icon name="down" />
        </button>
      </div>
      <div id="android-brasil">{open && <Comparison locale={locale} />}</div>
    </section>
  )
}

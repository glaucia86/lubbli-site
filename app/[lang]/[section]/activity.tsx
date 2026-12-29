'use client'

import { useEffect, useState } from 'react'
import { asset, contactEmail, copies, home, type Locale } from '../../../content'
import { usePageLanguage } from '../../../components/use-page-language'
import { Logo, branded, spoken } from '../../../components/brand'
import { Icon } from '../../../components/art'
import { ParentHub } from '../../../components/parent-hub'
import { Plans } from '../../../components/plans'
import { FamilyGuide } from '../../../components/family-guide'
import { Measurement } from '../../../components/consent'
import { Launch } from '../../../components/launch'
import { LearningPath } from '../../../components/learning-path'
import { Questions } from '../../../components/questions'
import { Footer } from '../../../components/story'
import { LanguageMenu } from '../../../components/header-menu'
import { MusicToggle } from '../../../components/music-toggle'
import { useSound } from '../../../components/sound'
import { familyCopy } from './family-copy'
import { FruitBasket } from '../../../components/fruit-basket'

function Egg() {
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true">
      <ellipse cx="30" cy="52" rx="20" ry="5" fill="#1a705833" />
      <path
        d="M8 35C8 16 23 3 30 3s22 13 22 32C52 60 8 60 8 35"
        fill="#fff9d6"
        stroke="#d99b3e"
        strokeWidth="2"
      />
      <g fill="#31c2a5">
        <ellipse cx="28" cy="15" rx="6" ry="5" />
        <circle cx="19" cy="34" r="6" />
        <circle cx="38" cy="42" r="7" />
        <circle cx="43" cy="25" r="4" />
      </g>
    </svg>
  )
}

const signs = [
  <Egg key="egg" />,
  <svg key="eye" viewBox="0 0 60 60" aria-hidden="true">
    <path d="M3 30Q30-6 57 30Q30 66 3 30Z" fill="white" stroke="#5040bc" strokeWidth="3" />
    <circle cx="30" cy="30" r="11" fill="#6347cb" />
    <circle cx="34" cy="26" r="4" fill="white" />
  </svg>,
  <Icon key="star" name="star" />,
]

function Moments({ locale }: { locale: Locale }) {
  const [moment, setMoment] = useState(0)
  const t = familyCopy[locale]
  const [, title, body, next, adult, child] = t.moments[moment]
  return (
    <section className="family-learning" aria-labelledby="moments-title">
      <h2 id="moments-title">{t.noticeTitle}</h2>
      <p>{t.noticeLead}</p>
      <div className="family-picks" role="group" aria-labelledby="moments-title">
        {t.moments.map(([name], i) => (
          <button
            type="button"
            key={i}
            aria-pressed={i === moment}
            aria-controls="family-moment"
            onClick={() => setMoment(i)}
          >
            {signs[i]}
            <span>{name}</span>
          </button>
        ))}
      </div>
      <article id="family-moment" aria-live="polite" aria-atomic="true">
        <div className="family-dialogue">
          <p>
            <strong>{t.adult}</strong>
            {spoken(adult)}
          </p>
          <p>
            <strong>{t.child}</strong>
            {spoken(child)}
          </p>
        </div>
        <div className="family-coach">
          <h3>{title}</h3>
          <p>{body}</p>
          <p>
            <strong>
              <Icon name="help" />
              {t.try}
            </strong>
            {spoken(next)}
          </p>
        </div>
      </article>
    </section>
  )
}

export function Activity({ initialLocale }: { initialLocale: Locale }) {
  const sound = useSound()
  const { locale, change } = usePageLanguage(initialLocale, 'family')
  const [origin, setOrigin] = useState('#family')
  const [sample, setSample] = useState<'fruit' | 'cups'>('cups')
  const [fromBasket, setFromBasket] = useState(false)
  const t = copies[locale].activity
  const family = familyCopy[locale]
  useEffect(() => {
    const readLocation = () => {
      setOrigin(
        location.hash === '#launch' ? '#launch' : location.hash === '#play-at-home' ? '#top' : '#family',
      )
    }
    readLocation()
    window.addEventListener('pageshow', readLocation)
    return () => window.removeEventListener('pageshow', readLocation)
  }, [])

  return (
    <div className="family">
      <header className="family-bar" id="top">
        <a className="brand" id="logo" href={home(locale)}>
          <Logo />
        </a>
        <div>
          <a id="back" href={home(locale) + origin} aria-label={t.back}>
            <span aria-hidden="true">←</span> {branded(t.back)}
          </a>
          <MusicToggle sound={sound} t={copies[locale]} />
          <LanguageMenu id="family-lang" locale={locale} label={family.language} change={change} />
        </div>
      </header>
      <main>
        <FamilyGuide locale={locale} />
        <FruitBasket
          locale={locale}
          sound={sound}
          onHub={() => {
            setSample('fruit')
            setFromBasket(true)
          }}
        />
        <Moments locale={locale} />
        <ParentHub locale={locale} selected={sample} onSelect={setSample} fromBasket={fromBasket} />
        <LearningPath locale={locale} />
        <Plans locale={locale} />
        <Launch locale={locale} forFamily />
        <Questions t={copies[locale]} locale={locale} />
        <section className="family-contact">
          <img src={asset('glaucia.webp')} width="460" height="460" alt="Glaucia Lemos" loading="lazy" />
          <div>
            <h2>{family.contact}</h2>
            <a id="contact" href={'mailto:' + contactEmail}>
              {t.email}
            </a>
            <small>{t.privacy}</small>
          </div>
        </section>
      </main>
      <Footer locale={locale} inner family />
      <Measurement locale={locale} />
    </div>
  )
}

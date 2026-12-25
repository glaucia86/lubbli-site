'use client'

import { useEffect, useRef, useState } from 'react'
import {
  asset,
  home,
  copies,
  activityUrl,
  privacyUrl,
  requestedLocale,
  type Copy,
  type Locale,
} from '../content'
import { Icon } from './art'
import { branded } from './brand'
import { Header } from './header'
import { MobileDock } from './mobile-dock'
import { Hero } from './hero'
import { Journey } from './journey'
import { Launch } from './launch'
import { Footer, Author } from './story'
import { Demo } from './demo'
import { WebAR } from './web-ar'
import { useSound, type Sound } from './sound'

import { Tour, Benefits } from './tour'
import { Vocabulary } from './vocabulary'
import { LearningPath } from './learning-path'
import { TwoCups } from './two-cups'

function Controls({ t }: { t: Copy }) {
  const [current, setCurrent] = useState(0)
  return (
    <section id="controls" className="wrap">
      <div>
        <span className="tag">
          <Icon name="star" />
          {branded(t.starMode)}
        </span>
        <h2>{t.starHeading}</h2>
        <p>{t.starStory}</p>
      </div>
      <div className="control-preview">
        <div role="group" aria-label={t.starHeading}>
          {(['pause', 'volume', 'help', 'rest'] as const).map((icon, i) => (
            <button
              className="toy"
              key={icon}
              aria-pressed={current === i}
              aria-controls="control-tip"
              onClick={() => setCurrent(i)}
            >
              <i>
                <Icon name={icon} />
              </i>
              {t.controls[i]}
            </button>
          ))}
        </div>
        <p id="control-tip" aria-live="polite">
          {t.effects[current]}
        </p>
      </div>
    </section>
  )
}

function Family({ t, locale, sound }: { t: Copy; locale: Locale; sound: Sound }) {
  return (
    <section id="family">
      <div className="wrap">
        <div className="picnic-intro">
          <span className="tag">
            <Icon name="heart" />
            {t.available} · 03
          </span>
          <h2 id="picnic-title">{t.prompt}</h2>
          <p>{t.care}</p>
        </div>
        <TwoCups locale={locale} sound={sound} />
        <a id="family-activity" className="forward" href={activityUrl(locale)}>
          {t.parentCta}
          <Icon name="next" />
        </a>
        <details className="picnic-tips">
          <summary>
            {t.home}
            <Icon name="down" />
          </summary>
          <div className="notebook">
            {t.signals.map((heading, i) => (
              <div key={heading}>
                <h3>{heading}</h3>
                <p>{t.observations[i]}</p>
              </div>
            ))}
            <p>{t.tip}</p>
          </div>
        </details>
      </div>
    </section>
  )
}

function Questions({ t, locale }: { t: Copy; locale: Locale }) {
  const privacy = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    const reveal = () => {
      if (privacy.current && location.hash === '#site-privacy') privacy.current.open = true
    }
    const click = (e: MouseEvent) => {
      if (privacy.current && e.target instanceof Element && e.target.closest('a[href="#site-privacy"]'))
        privacy.current.open = true
    }
    reveal()
    document.addEventListener('click', click)
    window.addEventListener('hashchange', reveal)
    return () => {
      document.removeEventListener('click', click)
      window.removeEventListener('hashchange', reveal)
    }
  }, [])
  return (
    <section id="faq" className="wrap">
      <h2 className="center">{t.questions}</h2>
      {([8, 2, 3, 4, 5, 6, 7] as const).map((i) => (
        <details key={i}>
          <summary>
            <span>{branded(t[`q${i}`])}</span>
            <Icon name="down" />
          </summary>
          <p>{branded(t[`a${i}`])}</p>
          {i === 5 && (
            <a className="forward" href="#family">
              {t.playCups}
              <Icon name="next" />
            </a>
          )}
        </details>
      ))}
      <details id="site-privacy" ref={privacy}>
        <summary>
          <span>{t.privacyLink}</span>
          <Icon name="down" />
        </summary>
        <p>{t.pSite}</p>
        <a className="forward" href={privacyUrl(locale)}>
          {t.privacyTitle} <Icon name="next" />
        </a>
      </details>
    </section>
  )
}

export function Home({ initialLocale }: { initialLocale: Locale }) {
  const locale = initialLocale
  const [demo, setDemo] = useState<'puddle' | 'stage' | null>(null)
  const [ar, setAR] = useState(false)
  const sound = useSound()
  const t = copies[locale]
  useEffect(() => {
    const requested = requestedLocale(initialLocale)
    if (requested !== initialLocale) location.replace(home(requested) + location.hash)
  }, [initialLocale])
  function change(lang: Locale) {
    location.assign(home(lang) + location.hash)
  }
  const play = () => setDemo('puddle')
  return (
    <>
      <Header t={t} locale={locale} change={change} sound={sound} />
      <main>
        <Hero locale={locale} t={t} sound={sound} openDemo={play} blocked={demo !== null || ar} />
        <Tour locale={locale} sound={sound} blocked={demo !== null || ar} />
        <LearningPath locale={locale} />
        <Journey t={t} locale={locale} play={play} sound={sound} />
        <section id="demo">
          <div className="wrap theater">
            <figure className="ar-illustration">
              <div className="projector">
                <img width="1774" height="887" loading="lazy" src={asset('ar.webp')} alt={t.arAlt} />
                <span lang="en" className="toy">
                  <Icon name="jump" /> Jump!
                </span>
                <span lang="en" className="toy">
                  <Icon name="music" /> Dance!
                </span>
              </div>
              <figcaption>{t.arCaption}</figcaption>
            </figure>
            <div className="ar-info">
              <span className="tag">
                <Icon name="table" />
                {t.ar}
              </span>
              <h2>{t.arHeading}</h2>
              <div className="ar-web" role="group" aria-labelledby="ar-web-title">
                <h3 id="ar-web-title">{t.arWebTitle}</h3>
                <p>{t.arStory}</p>
                <WebAR
                  t={t}
                  locale={locale}
                  sound={sound}
                  openDemo={() => setDemo('stage')}
                  onActive={setAR}
                />
              </div>
              <aside className="ar-update" aria-labelledby="ar-update-title">
                <h3 id="ar-update-title">
                  <Icon name="star" />
                  {t.arAppTitle}
                </h3>
                <p>{branded(t.arAppStory)}</p>
              </aside>
            </div>
          </div>
        </section>
        <Controls t={t} />
        <Benefits locale={locale} />
        <Vocabulary locale={locale} />
        <Family t={t} locale={locale} sound={sound} />
        <Launch locale={locale} />
        <Questions t={t} locale={locale} />
        <Author locale={locale} />
      </main>
      <Footer locale={locale} />
      <MobileDock locale={locale} hidden={demo !== null || ar} />
      <Demo
        t={t}
        sound={sound}
        open={demo !== null}
        mode={demo ?? 'puddle'}
        onClose={() => setDemo(null)}
        locale={locale}
      />
    </>
  )
}

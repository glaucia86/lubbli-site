'use client'

import { useEffect, useState } from 'react'
import {
  activityUrl,
  asset,
  copies,
  home,
  locales,
  playUrl,
  stopUrl,
  storyUrl,
  type Copy,
  type Locale,
} from '../content'
import { Icon } from './art'
import { branded } from './brand'
import { Measurement } from './consent'
import { Header } from './header'
import { Hero } from './hero'
import { Launch } from './launch'
import { MobileDock } from './mobile-dock'
import { ParentTeaser } from './parent-hub'
import { Questions } from './questions'
import { useSound } from './sound'
import { Footer } from './story'
import { usePageLanguage } from './use-page-language'
import './home.css'

const skills = ['volume', 'heart', 'jump'] as const

function Parents({ t, locale }: { t: Copy; locale: Locale }) {
  return (
    <section id="family">
      <div className="wrap parents">
        <h2>{t.front.parents}</h2>
        <ul>
          {skills.map((icon, i) => (
            <li key={icon}>
              <Icon name={icon} />
              <h3>{t.front.practice[i]}</h3>
              <p>{t.front.practiceText[i]}</p>
            </li>
          ))}
        </ul>
        <ParentTeaser locale={locale} />
        <div className="parents-links">
          <a className="forward" href={activityUrl(locale) + '#lessons'}>
            {t.front.course} <Icon name="next" />
          </a>
          <a className="forward" href={activityUrl(locale) + '#plans'}>
            {t.arPlans} <Icon name="next" />
          </a>
        </div>
      </div>
    </section>
  )
}

export function Home({ initialLocale }: { initialLocale: Locale }) {
  const { locale, change } = usePageLanguage(initialLocale, 'home')
  const sound = useSound()
  const t = copies[locale]
  // Below the opening, the pictures let the first screen finish loading.
  const [pictured, setPictured] = useState(false)
  useEffect(() => {
    const show = () => setPictured(true)
    if (document.readyState === 'complete') show()
    else window.addEventListener('load', show, { once: true })
    return () => window.removeEventListener('load', show)
  }, [])
  useEffect(() => {
    // Games and the course moved to their own pages. Saved links still find them.
    function follow() {
      const current = locales.find((lang) => home(lang) === location.pathname) ?? initialLocale
      const moved: Record<string, string> = {
        '#play': stopUrl(current, 'jump'),
        '#journey': playUrl(current),
        '#lessons': activityUrl(current) + '#lessons',
        '#words': activityUrl(current) + '#family-heading',
      }
      if (moved[location.hash]) location.replace(moved[location.hash])
    }
    follow()
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [initialLocale])
  return (
    <>
      <Header t={t} locale={locale} change={change} sound={sound} />
      <main>
        <Hero locale={locale} t={t} sound={sound} />
        <section id="how" className="sea" aria-labelledby="map-heading" data-measure="play_click">
          <div className="map-intro">
            <h2 id="map-heading">{t.front.map}</h2>
            <p>{t.front.mapText}</p>
          </div>
          <a className="egg-cover" href={playUrl(locale)} tabIndex={-1} aria-hidden="true">
            {pictured && (
              <img src={asset('story-egg-0.webp')} width="1320" height="840" loading="lazy" alt="" />
            )}
          </a>
          <a className="btn" id="open-map" href={playUrl(locale)}>
            <Icon name="play" />
            {t.front.egg}
          </a>
        </section>
        <section id="demo">
          <div className="wrap theater">
            <figure className="ar-illustration">
              <div className="projector">
                <div className="projector-screen">
                  {pictured && (
                    <img
                      width="1320"
                      height="840"
                      loading="lazy"
                      src={asset('story-table.webp')}
                      alt={t.front.tableAlt}
                    />
                  )}
                </div>
              </div>
              <figcaption>{t.arCaption}</figcaption>
            </figure>
            <div className="ar-info">
              <span className="tag">
                <Icon name="table" />
                {t.ar}
              </span>
              <h2>{t.arHeading}</h2>
              <p>{t.arStory}</p>
              <div id="webar">
                <a
                  className="btn"
                  id="open-table"
                  data-measure="ar_click"
                  href={playUrl(locale) + '#table'}
                >
                  <Icon name="table" />
                  {t.front.table}
                </a>
                <div className="ar-phone">
                  <img
                    src={asset('qr-' + locale.toLowerCase() + '.svg')}
                    width="132"
                    height="132"
                    alt="QR Code"
                    loading="lazy"
                  />
                  <p>{t.arPhone}</p>
                </div>
                <p className="table-tip">{t.front.notice}</p>
              </div>
            </div>
          </div>
        </section>
        <Parents t={t} locale={locale} />
        <Launch locale={locale} />
        <Questions t={t} locale={locale} short />
        <p id="about" className="wrap creator-line">
          <img src={asset('glaucia.webp')} width="56" height="56" loading="lazy" alt="" />
          <span>{branded(t.by)}</span>
          <a className="forward" href={storyUrl(locale)}>
            {t.details} <Icon name="next" />
          </a>
        </p>
      </main>
      <Footer locale={locale} />
      <MobileDock locale={locale} />
      <Measurement locale={locale} />
    </>
  )
}

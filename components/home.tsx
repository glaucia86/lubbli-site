'use client'

import { useEffect, useRef, useState } from 'react'
import {
  activityUrl,
  asset,
  copies,
  home,
  locales,
  privacyUrl,
  type Copy,
  type Locale,
} from '../content'
import { usePageLanguage } from './use-page-language'
import { Icon } from './art'
import { branded } from './brand'
import { stores, launchForms } from './launch-config'
import { launchCopy } from './launch-copy'
import { ParentTeaser } from './parent-hub'
import { Header } from './header'
import { MobileDock } from './mobile-dock'
import { Hero } from './hero'
import { Journey } from './journey'
import { Launch } from './launch'
import { Footer, Author } from './story'
import { Demo } from './demo'
import { useARSupport, WebAR, type Camera } from './web-ar'
import { useSound, type Sound } from './sound'

import { Tour, Benefits } from './tour'
import { LearningPath } from './learning-path'
import { TwoCups } from './two-cups'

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
        <ParentTeaser locale={locale} />
      </div>
    </section>
  )
}

function Questions({ t, locale }: { t: Copy; locale: Locale }) {
  const [topic, setTopic] = useState(0)
  const sections = [
    [1, 8, 2, 9, 5],
    [10, 3, 4, 7],
    [11, 6, 12, 13, 14, 15, 16],
  ] as const
  const launch = launchCopy[locale]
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
      <div className="faq-topics" role="group" aria-label={t.questions}>
        {t.faqTopics.map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={topic === i}
            aria-controls="faq-answers"
            onClick={() => setTopic(i)}
          >
            <Icon name={i === 0 ? 'book' : i === 1 ? 'heart' : 'star'} /> {label}
          </button>
        ))}
      </div>
      <div id="faq-answers">
        {sections[topic].map((i) => (
          <details key={i}>
            <summary>
              <span>{branded(t[`q${i}`])}</span>
              <Icon name="down" />
            </summary>
            <p>
              {branded(
                i === 15 && stores.android
                  ? launch.live
                  : i === 16 && launchForms
                    ? launch.invitation
                    : t[`a${i}`],
              )}
            </p>
            {i === 9 && (
              <a className="forward" href="#lessons">
                {t.lessons}
                <Icon name="next" />
              </a>
            )}
            {i === 6 && (
              <a className="forward" href={activityUrl(locale) + '#plans'}>
                {t.plansLabel}
                <Icon name="next" />
              </a>
            )}
            {i === 12 && (
              <a className="forward" href={activityUrl(locale) + '#parent-hub'}>
                Parent Hub
                <Icon name="next" />
              </a>
            )}
            {(i === 15 || i === 16) && (
              <a className="forward" href="#launch">
                {t.availability}
                <Icon name="next" />
              </a>
            )}
            {i === 5 && (
              <a className="forward" href="#family">
                {t.playCups}
                <Icon name="next" />
              </a>
            )}
          </details>
        ))}
      </div>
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
  const { locale, change } = usePageLanguage(initialLocale, 'home')
  const [demo, setDemo] = useState<'puddle' | 'stage' | null>(null)
  const [ar, setAR] = useState(false)
  const support = useARSupport()
  const camera = useRef<Camera>(null)
  const sound = useSound()
  const { rest } = sound
  const t = copies[locale]
  const play = () => setDemo('puddle')
  useEffect(() => rest(demo !== null || ar), [rest, demo, ar])
  useEffect(() => {
    // The fruit basket moved to the family page. Saved links still find it.
    if (location.hash === '#words') {
      const current = locales.find((lang) => home(lang) === location.pathname) ?? initialLocale
      location.replace(activityUrl(current) + '#family-heading')
    }
    if (location.hash !== '#play') return
    history.replaceState(history.state, '', location.pathname + location.search)
    document.getElementById('play-puddle')?.focus({ preventScroll: true })
    setDemo('puddle')
  }, [initialLocale])
  function changeAR(active: boolean) {
    setAR(active)
    if (active) setDemo(null)
    // Drop the history entry of a game that continued on the table, once the camera is closed.
    else if (history.state?.lubbliGame) history.back()
  }
  return (
    <>
      <Header t={t} locale={locale} change={change} sound={sound} />
      <main>
        <Hero locale={locale} t={t} sound={sound} openDemo={play} blocked={demo !== null || ar} />
        <Tour locale={locale} sound={sound} blocked={demo !== null || ar} />
        <section id="demo">
          <div className="wrap theater">
            <figure className="ar-illustration">
              <div className="projector">
                <div className="projector-screen">
                  <div>
                    <img width="1600" height="800" loading="lazy" src={asset('table.webp')} alt="" />
                    <img
                      width="1728"
                      height="808"
                      loading="lazy"
                      src={asset('table-pair.webp')}
                      alt={t.arAlt}
                    />
                  </div>
                </div>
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
                  ref={camera}
                  support={support}
                  t={t}
                  locale={locale}
                  sound={sound}
                  openDemo={() => setDemo('stage')}
                  onActive={changeAR}
                />
              </div>
              <aside className="ar-update" aria-labelledby="ar-update-title">
                <h3 id="ar-update-title">
                  <Icon name="star" />
                  {t.arAppTitle}
                </h3>
                <p>{branded(t.arAppStory)}</p>
              </aside>
              <p className="ar-plan">
                {t.arPlan} <a href={activityUrl(locale) + '#plans'}>{t.arPlans}</a>
              </p>
            </div>
          </div>
        </section>
        <Journey t={t} locale={locale} play={play} sound={sound} />
        <LearningPath locale={locale} />
        <Benefits locale={locale} />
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
        support={support}
        openCamera={async (from) => (await camera.current?.start(from)) ?? false}
        onClose={() => setDemo(null)}
        locale={locale}
      />
    </>
  )
}

'use client'

import { useEffect, useRef, useState } from 'react'
import { asset, home, copies, activityUrl, requestedLocale, type Copy, type Locale } from '../content'
import { Icon, places, trail } from './art'
import { Logo, branded } from './brand'
import { Header } from './header'
import { Hero } from './hero'
import { Credits } from './credits'
import { Demo } from './demo'
import { WebAR } from './web-ar'
import { useSound, type Sound } from './sound'

function Lesson({ t }: { t: Copy }) {
  const steps = [
    ['egg.png', 941, 1672, t.step1, t.cap1],
    ['pair.png', 1585, 992, t.step2, t.cap2],
    ['jump.png', 941, 1672, t.step3, t.cap3],
  ] as const
  return (
    <section id="how" className="section center">
      <h2>{t.friend}</h2>
      <div className="steps">
        {steps.map(([file, w, h, title, caption]) => (
          <figure key={file}>
            <img src={asset(file)} alt="" loading="lazy" width={w} height={h} />
            <figcaption>
              <h3 lang="en">{title}</h3>
              {caption}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

function Reserved({ options, selected }: { options: string[]; selected: number }) {
  return (
    <>
      {options.map((value, i) => (
        <span key={i} className={selected === i ? '' : 'measure'} aria-hidden={selected !== i}>
          {branded(value)}
        </span>
      ))}
    </>
  )
}

function Preview({ t }: { t: Copy }) {
  const [star, setStar] = useState(false)
  return (
    <section id="demo" className="center">
      <div className="switcher" role="group" aria-label={t.demoModes}>
        <button
          data-view="table"
          aria-pressed={!star}
          aria-controls="ar-view"
          onClick={() => setStar(false)}
        >
          <Icon name="table" />
          <span>{t.arMode}</span>
        </button>
        <button
          data-view="star"
          aria-pressed={star}
          aria-controls="ar-view"
          onClick={() => setStar(true)}
        >
          <Icon name="star" />
          {branded(t.starMode)}
        </button>
      </div>
      <div id="ar-view" aria-live="polite">
        <h2>
          <Reserved options={[t.arHeading, t.starHeading]} selected={Number(star)} />
        </h2>
        <p className="sub">
          <Reserved options={[t.arStory, t.starStory]} selected={Number(star)} />
        </p>
        <figure>
          <div className="preview-art">
            <img
              id="arshot"
              width="1774"
              height="887"
              alt={t.arAlt}
              loading="lazy"
              hidden={star}
              src={asset('ar.png')}
            />
            <img
              id="starshot"
              width="1585"
              height="992"
              alt={t.starAlt}
              loading="lazy"
              hidden={!star}
              src={asset('lumi-star.png')}
            />
          </div>
          <figcaption>{t.frame}</figcaption>
        </figure>
      </div>
      <p className="safety">
        <Icon name="shield" />
        {t.safe}
      </p>
    </section>
  )
}

function Journey({ t, sound }: { t: Copy; sound: Sound }) {
  const [stop, setStop] = useState(0)
  return (
    <section id="journey" className="center">
      <h2>{t.mapTitle}</h2>
      <p className="sub">{t.mapSub}</p>
      <div className="trail">
        <div className="places">
          {trail}
          {[t.stop1, t.stop2, t.stop3, t.stop4].map((name, index) => (
            <button
              className="place"
              key={index}
              data-index={index}
              aria-controls="moment"
              aria-pressed={index === stop}
              onClick={() => {
                setStop(index)
                if (index === 2) sound.say('jump')
                else sound.ping()
              }}
            >
              {places[index]}
              <span>{name}</span>
            </button>
          ))}
        </div>
        <div id="moment" aria-live="polite">
          <strong lang="en" className="toy">
            {['Open!', 'Apple!', 'Jump!', 'House!'][stop]}
          </strong>
          <p>
            <Reserved options={[t.story1, t.story2, t.story3, t.story4]} selected={stop} />
          </p>
        </div>
      </div>
    </section>
  )
}

function Family({ t, locale }: { t: Copy; locale: Locale }) {
  return (
    <>
      <section id="family" className="section center">
        <h2>{t.home}</h2>
        <p className="sub">{t.care}</p>
        <aside>
          <h3>{t.prompt}</h3>
          <p>{t.tomorrow}</p>
          <strong>{t.tip}</strong>
        </aside>
      </section>
      <section id="launch" className="center" aria-labelledby="releaseTitle">
        <div className="announcement">
          <h2 id="releaseTitle">{branded(t.releaseTitle)}</h2>
          <p className="sub">{t.releaseInfo}</p>
          <a className="btn" id="join" href={activityUrl(locale)}>
            {t.parentCta}
          </a>
          <a className="privacy-btn" href="#site-privacy">
            {t.privacyLink}
          </a>
        </div>
      </section>
    </>
  )
}

function Questions({ t }: { t: Copy }) {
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
    <section id="faq" className="section">
      <h2 className="center">{t.questions}</h2>
      {([8, 2, 3, 4, 5, 6, 7] as const).map((i) => (
        <details key={i}>
          <summary>
            <span>{t[`q${i}`]}</span>
            <Icon name="down" />
          </summary>
          <p>{branded(t[`a${i}`])}</p>
        </details>
      ))}
      <details id="site-privacy" ref={privacy}>
        <summary>
          <span>{t.privacyLink}</span>
          <Icon name="down" />
        </summary>
        <p>{t.pSite}</p>
      </details>
    </section>
  )
}

function Footer({ t }: { t: Copy }) {
  return (
    <footer className="center">
      <div className="bottom">
        <a className="brand" href="#top" aria-label={t.again}>
          <Logo />
        </a>
        <nav>
          <a href="#demo">{t.ar}</a>
          <a href="#family">{t.family}</a>
          <a href="#faq">{t.faq}</a>
          <a href="#about">{t.about}</a>
        </nav>
      </div>
      <div className="legal">
        <p>
          <Logo /> &nbsp;·&nbsp; {t.namecredit} Glaucia Lemos
        </p>
        <p>
          <a href="#launch">{branded(t.concept)}</a> · <a href="#site-privacy">{t.privacyLink}</a>
        </p>
        <Credits t={t} />
      </div>
    </footer>
  )
}

export function Home({ initialLocale }: { initialLocale: Locale }) {
  const [locale, setLocale] = useState(initialLocale)
  const [demo, setDemo] = useState(false)
  const [ar, setAR] = useState(false)
  const sound = useSound()
  const t = copies[locale]
  useEffect(() => {
    setLocale(requestedLocale(initialLocale))
  }, [initialLocale])
  useEffect(() => {
    document.documentElement.lang = locale
    document.title = t.h1 + ' ' + t.end
    const fields = {
      'name="description"': t.meta,
      'property="og:description"': t.meta,
      'property="og:title"': document.title,
      'property="og:locale"': { en: 'en_US', 'pt-BR': 'pt_BR', es: 'es_ES' }[locale],
      'property="og:image"': new URL(asset('lumi-' + locale.toLowerCase() + '.jpg'), location.origin).href,
    }
    for (const [selector, value] of Object.entries(fields)) {
      const meta = document.querySelector<HTMLMetaElement>('meta[' + selector + ']')
      if (meta) meta.content = value
    }
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (canonical) canonical.href = home(locale)
  }, [locale, t])
  function change(lang: Locale) {
    setLocale(lang)
    window.history.replaceState(null, '', home(lang) + location.hash)
  }
  const openDemo = () => setDemo(true)
  return (
    <>
      <Header t={t} locale={locale} change={change} sound={sound} />
      <main>
        <Hero t={t} sound={sound} openDemo={openDemo} blocked={demo || ar} />
        <Lesson t={t} />
        <Preview t={t} />
        <WebAR t={t} sound={sound} openDemo={openDemo} onActive={setAR} />
        <Journey t={t} sound={sound} />
        <Family t={t} locale={locale} />
        <Questions t={t} />
        <section id="about" className="center">
          <div className="portrait">
            <img
              loading="lazy"
              src={asset('glaucia.png')}
              width="460"
              height="460"
              alt="Glaucia Lemos"
            />
          </div>
          <h2>{branded(t.by)}</h2>
          <p className="sub">{t.authorText}</p>
          <p className="sub">{t.authorMore}</p>
          <a
            className="story-link"
            target="_blank"
            rel="noopener noreferrer"
            href="https://glaucialemos.dev/en/sobre"
          >
            {t.details} ↗
          </a>
        </section>
      </main>
      <Footer t={t} />
      <Demo t={t} sound={sound} open={demo} onClose={() => setDemo(false)} locale={locale} />
    </>
  )
}

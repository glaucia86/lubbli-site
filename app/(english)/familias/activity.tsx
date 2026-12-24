'use client'

import { useEffect, useState } from 'react'
import { asset, home, copies, requestedLocale, type Locale } from '../../../content'
import { Logo, branded } from '../../../components/brand'

export function Activity() {
  const [locale, setLocale] = useState<Locale>('en')
  const t = copies[locale].activity
  useEffect(() => {
    const lang = requestedLocale('en')
    setLocale(lang)
    document.documentElement.lang = lang
    document.title = 'Lubbli · ' + copies[lang].activity.head
  }, [])
  return (
    <div className="activity">
      <header>
        <a className="brand" id="logo" href={home(locale)}>
          <Logo />
        </a>
        <a id="back" className="back" href={home(locale) + '#launch'}>
          ← {branded(t.back)}
        </a>
      </header>
      <main>
        <div className="game">
          <div>
            <h1>{t.head}</h1>
            <p>{t.spin}</p>
          </div>
          <img src={asset('pair.png')} width="1585" height="992" alt="" />
        </div>
        <p>{t.tomorrow}</p>
        <button type="button" id="print" className="link print" onClick={() => window.print()}>
          {t.print}
        </button>
        <section className="family">
          <h2>{branded(t.app)}</h2>
          <p>{t.intro}</p>
          <a
            className="btn"
            id="contact"
            target="_blank"
            rel="noopener noreferrer"
            href="https://www.linkedin.com/in/glaucialemos/"
          >
            {t.contact} ↗
          </a>
          <small>{t.privacy}</small>
        </section>
      </main>
    </div>
  )
}

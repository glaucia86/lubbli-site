'use client'

import { asset, copies, home, storyUrl, activityUrl, type Locale } from '../content'
import { Logo, branded } from './brand'
import { Icon } from './art'
import { Credits } from './credits'

type Props = { locale: Locale }

export function Author({ locale }: Props) {
  const t = copies[locale]
  return (
    <section id="about">
      <div className="wrap">
        <img
          className="portrait"
          src={asset('glaucia.webp')}
          width="460"
          height="460"
          loading="lazy"
          alt="Glaucia Lemos"
        />
        <div>
          <h2>“{t.quote}”</h2>
          <p>{branded(t.by)}</p>
          <a className="forward" href={storyUrl(locale)}>
            {t.details}
            <Icon name="next" />
          </a>
        </div>
      </div>
    </section>
  )
}

export function Footer({ locale, inner = false }: Props & { inner?: boolean }) {
  const t = copies[locale],
    root = inner ? home(locale) : ''
  return (
    <footer className="horizon">
      <div className="wrap">
        <div className="footer-nav">
          <div>
            <a className="brand" href={root + '#top'}>
              <Logo />
            </a>
            <p>{t.creditsLine}</p>
          </div>
          <div>
            <h3>{t.discover}</h3>
            <a href={root + '#how'}>{t.how}</a>
            <a href={root + '#journey'}>{t.mapTitle}</a>
            <a href={root + '#demo'}>{t.ar}</a>
          </div>
          <div>
            <h3>{t.family}</h3>
            <a href={root + '#family'}>{t.home}</a>
            <a href={activityUrl(locale)}>{t.parentCta}</a>
            <a href={root + '#launch'}>{t.availability}</a>
          </div>
          <div>
            <h3>{t.about}</h3>
            <a href={storyUrl(locale)}>Glaucia Lemos</a>
            <a href={root + '#faq'}>{t.faq}</a>
            <a href="https://www.linkedin.com/in/glaucialemos/">{t.contact} ↗</a>
          </div>
        </div>
        <div className="attribution">
          <p>© {new Date().getFullYear()} Glaucia Lemos</p>
          <a href={root + '#site-privacy'}>{t.privacyLink}</a>
          <Credits t={t} />
          <a href="#top" className="back-up" aria-label={t.again}>
            <Icon name="arrow" />
          </a>
        </div>
      </div>
    </footer>
  )
}
export function Story({ locale }: Props) {
  const t = copies[locale]
  return (
    <>
      <header className="story-head wrap" id="top">
        <a className="brand" href={home(locale)}>
          <Logo />
        </a>
        <label className="lang">
          <Icon name="globe" />
          {locale.slice(0, 2).toUpperCase()} <Icon name="down" />
          <select
            id="lang"
            aria-label={t.lang}
            value={locale}
            onChange={(e) => location.assign(storyUrl(e.target.value as Locale))}
          >
            <option value="en">English</option>
            <option value="pt-BR">Português</option>
            <option value="es">Español</option>
          </select>
        </label>
      </header>
      <main className="creator">
        <div className="story-intro">
          <img
            className="portrait"
            src={asset('glaucia.webp')}
            width="460"
            height="460"
            alt="Glaucia Lemos"
          />
          <div>
            <p className="tag">Glaucia Lemos</p>
            <h1>{branded(t.origin)}</h1>
            <p>{t.authorText}</p>
          </div>
        </div>
        <article>
          <h2>{t.idea}</h2>
          <p>{t.vision}</p>
          <img className="story-pair" src={asset('pair.webp')} width="1585" height="992" alt={t.scene} />
          <blockquote className="toy">“{t.quote}”</blockquote>
          <p>{branded(t.dream)}</p>
          <a className="forward" href="https://glaucialemos.dev/en/sobre">
            Glaucia Lemos ↗
          </a>
          <a className="btn" href={home(locale) + '#top'}>
            <Icon name="play" />
            {t.cta}
          </a>
        </article>
      </main>
      <Footer locale={locale} inner />
    </>
  )
}

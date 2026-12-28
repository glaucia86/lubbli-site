'use client'

import {
  asset,
  contactEmail,
  copies,
  home,
  storyUrl,
  activityUrl,
  cancelUrl,
  playUrl,
  privacyUrl,
  type Locale,
} from '../content'
import cancel from '../content/cancel.json'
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

export function Footer({
  locale,
  inner = false,
  family = false,
}: Props & { inner?: boolean; family?: boolean }) {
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
            <a href={root + '#demo'}>{t.ar}</a>
            <a href={playUrl(locale)}>{t.mapTitle}</a>
            <a href={(family ? '' : activityUrl(locale)) + '#lessons'}>{t.lessons}</a>
            <a href={(family ? '' : activityUrl(locale)) + '#family-heading'}>{t.words}</a>
          </div>
          <div>
            <h3>{t.family}</h3>
            <a href={root + '#family'}>{t.home}</a>
            <a href={family ? '#top' : activityUrl(locale)}>{t.parentCta}</a>
            <a href={(family ? '' : activityUrl(locale)) + '#parent-hub'}>Parent Hub</a>
            <a href={(family ? '' : activityUrl(locale)) + '#plans'}>{t.plansLabel}</a>
            <a href={family ? '#launch' : root + '#launch'}>{t.availability}</a>
            <a href={cancelUrl(locale)}>{cancel[locale].link}</a>
          </div>
          <div>
            <h3>{t.about}</h3>
            <a href={storyUrl(locale)}>Glaucia Lemos</a>
            <a href={(family ? '' : activityUrl(locale)) + '#faq'}>{t.faq}</a>
            <a href={'mailto:' + contactEmail}>{t.contact}</a>
          </div>
        </div>
        <div className="attribution">
          <p>{branded('© ' + new Date().getFullYear() + ' Lubbli · Glaucia Lemos')}</p>
          <a className="privacy-link" href={privacyUrl(locale)}>
            <Icon name="shield" /> {t.privacyTitle}
          </a>
          <Credits t={t} />
          <a href="#top" className="back-up" aria-label={t.again}>
            <Icon name="arrow" />
          </a>
        </div>
      </div>
    </footer>
  )
}

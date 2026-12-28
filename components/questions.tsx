import { useEffect, useRef, useState } from 'react'
import { activityUrl, privacyUrl, stopUrl, type Copy, type Locale } from '../content'
import { Icon } from './art'
import { branded } from './brand'
import { launchForms, stores } from './launch-config'
import { launchCopy } from './launch-copy'

const featured = [1, 2, 9, 11, 3, 15] as const

export function Questions({ t, locale, short = false }: { t: Copy; locale: Locale; short?: boolean }) {
  const [topic, setTopic] = useState(0)
  const sections = [
    [1, 8, 2, 9, 5],
    [10, 3, 4, 7],
    [11, 6, 12, 13, 14, 15, 16],
  ] as const
  const launch = launchCopy[locale]
  const family = short ? activityUrl(locale) : ''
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
      {!short && (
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
      )}
      <div id="faq-answers">
        {(short ? featured : sections[topic]).map((i) => (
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
              <a className="forward" href={family + '#lessons'}>
                {t.lessons}
                <Icon name="next" />
              </a>
            )}
            {i === 6 && (
              <a className="forward" href={family + '#plans'}>
                {t.plansLabel}
                <Icon name="next" />
              </a>
            )}
            {i === 12 && (
              <a className="forward" href={family + '#parent-hub'}>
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
              <a className="forward" href={stopUrl(locale, 'water')}>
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
      {short && (
        <a className="forward" id="all-questions" href={activityUrl(locale) + '#faq'}>
          {t.front.all} <Icon name="next" />
        </a>
      )}
    </section>
  )
}

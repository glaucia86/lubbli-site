'use client'

import { useState } from 'react'
import { asset, copies, home, type Locale } from '../content'
import { branded } from './brand'
import { Icon, wave } from './art'
import { Footer } from './story'
import { InnerHeader } from './inner-header'
import './creator.css'

function Friends() {
  return (
    <div className="creator-photo">
      <svg className="creator-doodles" viewBox="0 0 510 456" aria-hidden="true">
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M21 191C-8 96 73 71 77 105S25 104 36 73Q43 50 79 44M467 317C557 363 482 431 440 374S326 409 317 448"
            stroke="#4a8bbe"
            strokeWidth="3"
            strokeDasharray="6 9"
          />
          <path
            d="M426 58l9-32m14 43 26-24m-10 44 27-7M85 345l-32 12m38 5-19 22"
            stroke="#fff"
            strokeWidth="9"
          />
          <path
            d="M75 40l29-3-35 21 1-14-13-6 47-15-11 30Z"
            stroke="#4a8bbe"
            strokeWidth="3"
            fill="white"
          />
          <path d="m70 44 34-21-29 26" stroke="#4a8bbe" strokeWidth="3" />
        </g>
      </svg>
      <img className="creator-friends" src={asset('buddies.webp')} width="900" height="900" alt="" />
      <span className="creator-star">
        <Icon name="star" />
      </span>
    </div>
  )
}

function Storybook({ locale }: { locale: Locale }) {
  const t = copies[locale].story
  const [index, setIndex] = useState(0)
  const [title, text, alt] = t.pages[index]
  const last = index === t.pages.length - 1
  return (
    <section className="storybook wrap" id="storybook" aria-labelledby="book-title">
      <p className="story-kicker">
        <Icon name="book" />
        {t.chapter}
      </p>
      <h2 id="book-title">{t.title}</h2>
      <div className="open-book">
        <div className={'book-art' + (last ? ' book-table' : '')} key={index}>
          <img src={asset(['pair.webp', 'jump.webp', 'ar.webp'][index])} alt={alt} loading="lazy" />
          {index === 1 && (
            <span className="toy" lang="en">
              Jump!
            </span>
          )}
        </div>
        <div className="book-leaf">
          <div aria-live="polite" aria-atomic="true" id="book-text">
            <p className="book-page">
              {t.page} {index + 1} / {t.pages.length}
            </p>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
          <div className="book-turn">
            <button
              type="button"
              aria-label={t.previous}
              disabled={!index}
              onClick={() => setIndex(index - 1)}
              aria-controls="book-text"
            >
              <Icon name="next" />
            </button>
            <button
              type="button"
              aria-controls="book-text"
              onClick={() => setIndex(last ? 0 : index + 1)}
            >
              {last ? t.again : t.next}
              <Icon name={last ? 'replay' : 'next'} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

function Creator({ locale }: { locale: Locale }) {
  const t = copies[locale].story
  const lang = { en: 'en', 'pt-BR': 'pt', es: 'es' }[locale]
  return (
    <section className="about-creator wrap" id="creator" aria-labelledby="creator-title">
      <figure className="creator-print">
        <img src={asset('glaucia.webp')} width="460" height="460" alt="" loading="lazy" />
        <figcaption className="toy">Glaucia Lemos</figcaption>
      </figure>
      <div>
        <h2 id="creator-title">{t.creator}</h2>
        <p>{branded(t.bio)}</p>
        <div className="creator-links">
          <a href={`https://glaucialemos.dev/${lang}/projetos`}>{t.profile} ↗</a>
          <a href="https://www.linkedin.com/in/glaucialemos/" aria-label={t.linkedin}>
            LinkedIn ↗
          </a>
        </div>
      </div>
    </section>
  )
}

export function Story({ locale }: { locale: Locale }) {
  const t = copies[locale]
  return (
    <div className="story-world">
      <InnerHeader locale={locale} page="story" />
      <main className="creator">
        <section className="creator-sky">
          <div className="creator-intro wrap">
            <div className="creator-title">
              <h1>{branded(t.about)}</h1>
            </div>
            <Friends />
            <div className="creator-start">
              <p>{branded(t.story.lead)}</p>
              <a className="btn" href={home(locale) + '#play'}>
                <Icon name="play" />
                {t.cta}
              </a>
              <a className="forward story-open" href="#storybook">
                {t.story.read}
                <Icon name="arrow" />
              </a>
            </div>
          </div>
          {wave}
        </section>
        <Storybook locale={locale} />
        <section className="about-method wrap" aria-labelledby="method-title">
          <h2 id="method-title">{t.story.method}</h2>
          <ul>
            {t.story.facts.map(([title, body]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{branded(body)}</p>
              </li>
            ))}
          </ul>
        </section>
        <section className="creator-note">
          <div className="wrap">
            <div className="note-quote">
              <blockquote className="toy">“{t.quote}”</blockquote>
              <img src={asset('wave.webp')} width="900" height="900" alt="" loading="lazy" />
            </div>
            <div className="note-letter">
              <h2>{t.story.heading}</h2>
              <p>{t.story.letter}</p>
              <a className="forward" href={home(locale) + '#family'}>
                <Icon name="play" />
                {t.playCups}
              </a>
              <div className="note-signed">
                <strong className="toy">
                  Glaucia Lemos <Icon name="heart" />
                </strong>
              </div>
            </div>
          </div>
        </section>
        <Creator locale={locale} />
      </main>
      <Footer locale={locale} inner />
    </div>
  )
}

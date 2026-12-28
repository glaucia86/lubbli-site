'use client'

import { useState } from 'react'
import { asset, copies, home, activityUrl, stopUrl, type Locale } from '../content'
import { branded } from './brand'
import { Icon, wave } from './art'
import { Footer } from './story'
import { InnerHeader } from './inner-header'
import './creator.css'

function Portrait() {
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
      <figure className="creator-print">
        <img src={asset('glaucia.webp')} width="460" height="460" alt="" />
        <figcaption className="toy">
          Glaucia Lemos <Icon name="heart" />
        </figcaption>
      </figure>
      <span className="creator-star">
        <Icon name="star" />
      </span>
      <img className="creator-friends" src={asset('buddies.webp')} width="900" height="900" alt="" />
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

function Engineering({ locale }: { locale: Locale }) {
  const t = copies[locale].story
  const lang = { en: 'en', 'pt-BR': 'pt', es: 'es' }[locale]
  return (
    <section className="creator-engineering" id="engineering" aria-labelledby="engineering-title">
      <div className="wrap">
        <div className="career-lead">
          <p className="story-kicker">
            <span aria-hidden="true">&lt;/&gt;</span> Glaucia Lemos
          </p>
          <h2 id="engineering-title" lang="en">
            <span>Applied AI</span> Engineer
          </h2>
          <p>{t.bio}</p>
          <p>{t.leadership}</p>
          <div className="career-links">
            <a href={`https://glaucialemos.dev/${lang}/projetos`}>{t.profile} ↗</a>
            <a
              href="https://www.linkedin.com/in/glaucialemos/"
              aria-label={copies[locale].activity.contact}
            >
              LinkedIn ↗
            </a>
          </div>
        </div>
        <div className="career-projects">
          <a href="https://github.com/glaucia86/sabor-da-maria-hermes-agent">
            <svg viewBox="0 0 72 72" aria-hidden="true">
              <path fill="#ffcb54" d="M7 43a29 29 0 0 1 58 0Z" />
              <path d="M17 34q3-9 13-11" stroke="white" strokeWidth="5" strokeLinecap="round" />
              <circle cx="36" cy="9" r="5" fill="#ff977b" />
              <path fill="#ff977b" d="M2 47h68l-9 9H11Z" />
              <path fill="#fff1cf" d="M21 60h30v5H21Z" />
            </svg>
            <h3 lang="pt-BR">Sabor da Maria ↗</h3>
            <p>{t.kitchen}</p>
          </a>
          <a href="https://github.com/glaucia86/rag-search-ingestion-langchainjs-gemini">
            <svg viewBox="0 0 72 72" aria-hidden="true">
              <path fill="#ecf8ff" d="M10 5h32l14 14v46H10Z" />
              <path fill="#90efff" d="M42 5v14h14Z" />
              <path
                d="M19 23h15M19 33h19M19 43h9"
                stroke="#6140a8"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path d="m55 51 10 12" stroke="#92edd1" strokeWidth="8" strokeLinecap="round" />
              <circle cx="47" cy="42" r="14" fill="#31265b" stroke="#92edd1" strokeWidth="6" />
            </svg>
            <h3>{t.search} ↗</h3>
            <p>{t.rag}</p>
          </a>
        </div>
        <div className="career-details">
          <a href="https://github.com/Azure-Samples/serverless-chat-langchainjs/commit/0af3f35c9e6e378229867d62c248fa2a1645de0b">
            <h3>
              <Icon name="globe" />
              {t.microsoft} ↗
            </h3>
            <p>{t.advocacy}</p>
          </a>
          <a
            href="https://www.packtpub.com/en-us/product/building-agentic-ai-apps-with-nextjs-and-typescript-9781806700936"
            title="Building Agentic AI Apps with Next.js and TypeScript"
          >
            <h3>
              <Icon name="book" />
              {t.writing} ↗
            </h3>
            <p>{t.book}</p>
          </a>
          <a href="https://github.com/glaucia86/lubbli-site" title="Next.js · Three.js · WebXR">
            <h3>
              <Icon name="table" />
              {t.tech} ↗
            </h3>
            <p>{t.stack}</p>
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
              <p className="story-kicker">
                <Icon name="heart" /> {t.story.hello}
              </p>
              <h1>{branded(t.origin)}</h1>
            </div>
            <Portrait />
            <div className="creator-start">
              <p>{t.authorText}</p>
              <a className="story-open" href="#storybook">
                <Icon name="book" />
                {t.story.read}
                <Icon name="arrow" />
              </a>
              <a className="forward" href="#engineering">
                {t.story.projects}
                <Icon name="arrow" />
              </a>
            </div>
          </div>
          {wave}
        </section>
        <Storybook locale={locale} />
        <section className="creator-note">
          <div className="wrap">
            <div className="note-quote">
              <blockquote className="toy">“{t.quote}”</blockquote>
              <img src={asset('wave.webp')} width="900" height="900" alt="" loading="lazy" />
            </div>
            <div className="note-letter">
              <h2>{t.story.heading}</h2>
              <p>{t.story.letter}</p>
              <a className="forward" href={stopUrl(locale, 'water')}>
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
        <Engineering locale={locale} />
        <div className="story-actions wrap">
          <a className="btn" href={stopUrl(locale, 'jump')}>
            <Icon name="play" />
            {t.cta}
          </a>
          <a className="forward" href={activityUrl(locale)}>
            {t.parentCta}
            <Icon name="next" />
          </a>
        </div>
      </main>
      <Footer locale={locale} inner />
    </div>
  )
}

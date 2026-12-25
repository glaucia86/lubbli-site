'use client'

import { useEffect, useRef, useState } from 'react'
import { activityUrl, asset, home, copies, requestedLocale, type Locale } from '../../../content'
import { Logo, branded } from '../../../components/brand'
import { Icon } from '../../../components/art'
import { Launch } from '../../../components/launch'
import { Footer } from '../../../components/story'
import { familyCopy } from './family-copy'
import { WordGame, ActionsHeading } from '../../../components/vocabulary'

function Egg() {
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true">
      <ellipse cx="30" cy="52" rx="20" ry="5" fill="#1a705833" />
      <path
        d="M8 35C8 16 23 3 30 3s22 13 22 32C52 60 8 60 8 35"
        fill="#fff9d6"
        stroke="#d99b3e"
        strokeWidth="2"
      />
      <g fill="#31c2a5">
        <ellipse cx="28" cy="15" rx="6" ry="5" />
        <circle cx="19" cy="34" r="6" />
        <circle cx="38" cy="42" r="7" />
        <circle cx="43" cy="25" r="4" />
      </g>
    </svg>
  )
}

const signs = [
  <Egg key="egg" />,
  <svg key="eye" viewBox="0 0 60 60" aria-hidden="true">
    <path d="M3 30Q30-6 57 30Q30 66 3 30Z" fill="white" stroke="#5040bc" strokeWidth="3" />
    <circle cx="30" cy="30" r="11" fill="#6347cb" />
    <circle cx="34" cy="26" r="4" fill="white" />
  </svg>,
  <Icon key="star" name="star" />,
]

const games = [
  { id: 'jump', word: 'Jump!', icon: 'jump', picture: 'leap.webp' },
  { id: 'dance', word: 'Dance!', icon: 'music', picture: 'buddies.webp' },
  { id: 'spin', word: 'Spin!', icon: 'spin', picture: 'wave.webp' },
] as const
type Game = (typeof games)[number]

function WordCard({ locale, game }: { locale: Locale; game: Game }) {
  const t = familyCopy[locale]
  const player = useRef<HTMLAudioElement>(null)
  const [played, setPlayed] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const audio = player.current!
    const stop = () => {
      if (document.hidden) audio.pause()
    }
    document.addEventListener('visibilitychange', stop)
    return () => {
      document.removeEventListener('visibilitychange', stop)
      audio.pause()
    }
  }, [])

  const listen = async () => {
    const audio = player.current!
    setFailed(false)
    audio.currentTime = 0
    try {
      await audio.play()
      setPlayed(true)
    } catch {
      setFailed(true)
    }
  }
  return (
    <figure className="family-scene" data-game={game.id}>
      <div className="family-landscape" aria-hidden="true">
        <img src={asset('set.webp')} width="1586" height="992" fetchPriority="high" alt="" />
        <img src={asset(game.picture)} width="900" height="900" fetchPriority="high" alt="" />
        <Icon name={game.icon} />
      </div>
      <figcaption>
        <strong lang="en">{game.word}</strong>
        {locale !== 'en' && <span>{t[game.id].word}</span>}
      </figcaption>
      <button type="button" className="btn" id="listen" onClick={listen} data-playing={playing}>
        <Icon name="volume" />
        {played ? (
          t.replay
        ) : (
          <span>
            {t.listen} “<span lang="en">{game.word}</span>”
          </span>
        )}
      </button>
      <audio
        ref={player}
        src={asset(game.id + '.wav')}
        preload="none"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      {failed && <p role="status">{t.soundError}</p>}
    </figure>
  )
}

function Moments({ locale, game }: { locale: Locale; game: Game }) {
  const [moment, setMoment] = useState(0)
  const t = familyCopy[locale]
  const [, title, body, next, adult, child] = t.moments[moment]
  const scene = (line: string) => line.replace('{word}', game.word).replace('{move}', t[game.id].move)
  return (
    <section className="family-learning" aria-labelledby="moments-title">
      <h2 id="moments-title">{t.noticeTitle}</h2>
      <p>{t.noticeLead}</p>
      <div className="family-picks" role="group" aria-labelledby="moments-title">
        {t.moments.map(([name], i) => (
          <button
            type="button"
            key={i}
            aria-pressed={i === moment}
            aria-controls="family-moment"
            onClick={() => setMoment(i)}
          >
            {signs[i]}
            <span>{name}</span>
          </button>
        ))}
      </div>
      <article id="family-moment" aria-live="polite" aria-atomic="true">
        <div className="family-dialogue">
          <p>
            <strong>{t.adult}</strong>
            {scene(adult)}
          </p>
          <p>
            <strong>{t.child}</strong>
            {scene(child)}
          </p>
        </div>
        <div className="family-coach">
          <h3>{title}</h3>
          <p>{body}</p>
          <p>
            <strong>
              <Icon name="help" />
              {t.try}
            </strong>
            {scene(next)}
          </p>
        </div>
      </article>
    </section>
  )
}

function Access({ locale }: { locale: Locale }) {
  const t = familyCopy[locale]
  return (
    <section className="family-access" aria-labelledby="family-access-title">
      <h2 id="family-access-title">{branded(t.accessTitle)}</h2>
      <p>{t.accessLead}</p>
      <div>
        {[t.freeList, t.paidList].map((list, i) => (
          <article key={i}>
            <h3>
              {i ? <Icon name="star" /> : <Egg />}
              {i ? t.paid : t.free}
            </h3>
            <ul>
              {list.map((item) => (
                <li key={item}>
                  <Icon name="check" />
                  {item}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <p>{t.accessNote}</p>
    </section>
  )
}

export function Activity() {
  const [locale, setLocale] = useState<Locale>('en')
  const [origin, setOrigin] = useState('#family')
  const [game, setGame] = useState<Game>(games[0])
  const t = copies[locale].activity
  const family = familyCopy[locale]
  useEffect(() => {
    const readLocation = () => {
      const lang = requestedLocale('en')
      setLocale(lang)
      setOrigin(location.hash === '#launch' ? '#launch' : '#family')
      document.documentElement.lang = lang
    }
    readLocation()
    window.addEventListener('pageshow', readLocation)
    return () => window.removeEventListener('pageshow', readLocation)
  }, [])
  function change(lang: Locale) {
    window.history.replaceState(window.history.state, '', activityUrl(lang) + location.hash)
    document.documentElement.lang = lang
    setLocale(lang)
  }

  return (
    <div className="family">
      <title>{'Lubbli · ' + t.head}</title>
      <meta name="description" content={t.description} />
      <header className="family-bar" id="top">
        <a className="brand" id="logo" href={home(locale)}>
          <Logo />
        </a>
        <div>
          <a id="back" href={home(locale) + origin}>
            <span aria-hidden="true">←</span> {branded(t.back)}
          </a>
          <label className="family-language">
            <Icon name="globe" /> {locale.slice(0, 2).toUpperCase()} <Icon name="down" />
            <select
              id="family-lang"
              value={locale}
              aria-label={family.language}
              onChange={(e) => change(e.target.value as Locale)}
            >
              <option lang="en" value="en">
                English
              </option>
              <option lang="pt-BR" value="pt-BR">
                Português
              </option>
              <option lang="es" value="es">
                Español
              </option>
            </select>
          </label>
        </div>
      </header>
      <main>
        <section className="family-words" aria-labelledby="family-heading">
          <div className="family-lead">
            <span>
              <Icon name="star" />
              {family.label}
            </span>
            <h1 id="family-heading">{t.head}</h1>
            <WordGame locale={locale} />
            <a className="family-lessons" href={home(locale) + '#lessons'}>
              <Icon name="book" />
              {copies[locale].lessons} <Icon name="next" />
            </a>
          </div>
        </section>
        <section className="family-play" aria-labelledby="actions">
          <div className="family-lead">
            <ActionsHeading locale={locale} />
            <p>{family.lead}</p>
            <a className="family-lessons" href={home(locale) + '#family'}>
              <Icon name="water" />
              {copies[locale].playCups}
              <Icon name="next" />
            </a>
          </div>
          <div className="family-games" role="group" aria-label={family.pick}>
            {games.map((option) => (
              <button
                key={option.id}
                type="button"
                lang="en"
                aria-pressed={game.id === option.id}
                aria-controls="family-sheet family-moment"
                onClick={() => setGame(option)}
              >
                <Icon name={option.icon} /> {option.word}
              </button>
            ))}
          </div>
          <div id="family-sheet" className="family-sheet">
            <WordCard key={game.id} locale={locale} game={game} />
            <div className="family-instructions">
              <ol>
                {family[game.id].steps.map(([headline, text], i) => (
                  <li key={i}>
                    <span aria-hidden="true">{i + 1}</span>
                    <div>
                      <h2>{headline}</h2>
                      <p>{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <button type="button" id="print" onClick={() => window.print()}>
                <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11.5h1" />
                </svg>
                {t.print}
              </button>
            </div>
          </div>
        </section>
        <Moments locale={locale} game={game} />
        <Access locale={locale} />
        <Launch locale={locale} forFamily />
        <section className="family-contact">
          <img src={asset('glaucia.webp')} width="460" height="460" alt="Glaucia Lemos" loading="lazy" />
          <div>
            <h2>{family.contact}</h2>
            <a
              id="contact"
              target="_blank"
              rel="noopener noreferrer"
              href="https://www.linkedin.com/in/glaucialemos/"
            >
              {t.contact} ↗
            </a>
            <small>{t.privacy}</small>
          </div>
        </section>
      </main>
      <Footer locale={locale} inner family />
    </div>
  )
}

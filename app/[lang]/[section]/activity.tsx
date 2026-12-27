'use client'

import { useEffect, useRef, useState } from 'react'
import {
  activityUrl,
  asset,
  audioAsset,
  contactEmail,
  home,
  copies,
  type Locale,
} from '../../../content'
import { usePageLanguage } from '../../../components/use-page-language'
import { Logo, branded } from '../../../components/brand'
import { Icon } from '../../../components/art'
import { ParentHub } from '../../../components/parent-hub'
import { Plans } from '../../../components/plans'
import { FamilyGuide } from '../../../components/family-guide'
import { Launch } from '../../../components/launch'
import { launchCopy } from '../../../components/launch-copy'
import { Share } from '../../../components/share'
import { Footer } from '../../../components/story'
import { LanguageMenu } from '../../../components/header-menu'
import { MusicToggle } from '../../../components/music-toggle'
import { useSound, type Sound } from '../../../components/sound'
import { familyCopy } from './family-copy'
import { FruitBasket, continuePicnic } from '../../../components/fruit-basket'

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

function WordCard({ locale, game, sound }: { locale: Locale; game: Game; sound: Sound }) {
  const t = familyCopy[locale]
  const player = useRef<HTMLAudioElement>(null)
  const [played, setPlayed] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => sound.stopWord, [sound.stopWord])

  const listen = async () => {
    setFailed(false)
    if (await sound.say(game.id, player.current!)) setPlayed(true)
    else setFailed(true)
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
        src={audioAsset(game.id + '.wav')}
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

export function Activity({ initialLocale }: { initialLocale: Locale }) {
  const sound = useSound()
  const { locale, change } = usePageLanguage(initialLocale, 'family')
  const [origin, setOrigin] = useState('#family')
  const [continued, setContinued] = useState(false)
  const [sample, setSample] = useState<'fruit' | 'cups'>('cups')
  const [fromBasket, setFromBasket] = useState(false)
  const [game, setGame] = useState<Game>(games[0])
  const t = copies[locale].activity
  const family = familyCopy[locale]
  useEffect(() => {
    const readLocation = () => {
      if (location.hash === continuePicnic) {
        window.history.replaceState(window.history.state, '', '#family-heading')
        setContinued(true)
        requestAnimationFrame(() => {
          const section = document.getElementById('fruit-basket')
          section?.scrollIntoView({ block: 'start', behavior: 'instant' })
          section?.querySelector<HTMLElement>('.fruit-prompt')?.focus({ preventScroll: true })
        })
      }
      setOrigin(
        location.hash === '#launch'
          ? '#launch'
          : location.hash === '#play-at-home'
            ? '#top'
            : location.hash === '#family-heading' || location.hash === '#fruit-basket'
              ? '#words'
              : '#family',
      )
    }
    readLocation()
    window.addEventListener('pageshow', readLocation)
    return () => window.removeEventListener('pageshow', readLocation)
  }, [])

  return (
    <div className="family">
      <header className="family-bar" id="top">
        <a className="brand" id="logo" href={home(locale)}>
          <Logo />
        </a>
        <div>
          <a id="back" href={home(locale) + (continued ? '#words' : origin)} aria-label={t.back}>
            <span aria-hidden="true">←</span> {branded(t.back)}
          </a>
          <MusicToggle sound={sound} t={copies[locale]} />
          <LanguageMenu id="family-lang" locale={locale} label={family.language} change={change} />
        </div>
      </header>
      <main>
        <FamilyGuide locale={locale} />
        <FruitBasket
          locale={locale}
          sound={sound}
          key={continued ? 'continue' : 'start'}
          continued={continued}
          onHub={() => {
            setSample('fruit')
            setFromBasket(true)
          }}
        />
        <div className="family-activities">
          <a className="family-lessons" href="#actions">
            <Icon name="volume" /> {t.actions}
            <Icon name="down" />
          </a>
          <a className="family-lessons" href={home(locale) + '#lessons'}>
            <Icon name="book" />
            {copies[locale].lessons} <Icon name="next" />
          </a>
        </div>
        <section className="family-play" id="play-at-home" aria-labelledby="actions">
          <div className="family-lead">
            <h2 id="actions">{t.actions}</h2>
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
            <WordCard key={game.id} locale={locale} game={game} sound={sound} />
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
              <Share
                key={locale}
                locale={locale}
                path={activityUrl(locale) + '#play-at-home'}
                text={launchCopy[locale].shareGame}
              />
            </div>
          </div>
        </section>
        <Moments locale={locale} game={game} />
        <ParentHub locale={locale} selected={sample} onSelect={setSample} fromBasket={fromBasket} />
        <Plans locale={locale} />
        <Launch locale={locale} forFamily />
        <section className="family-contact">
          <img src={asset('glaucia.webp')} width="460" height="460" alt="Glaucia Lemos" loading="lazy" />
          <div>
            <h2>{family.contact}</h2>
            <div className="contact-links">
              <a id="contact" href={'mailto:' + contactEmail}>
                {t.email}
              </a>
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://www.linkedin.com/in/glaucialemos/"
                aria-label={t.contact}
              >
                LinkedIn ↗
              </a>
            </div>
            <small>{t.privacy}</small>
          </div>
        </section>
      </main>
      <Footer locale={locale} inner family />
    </div>
  )
}

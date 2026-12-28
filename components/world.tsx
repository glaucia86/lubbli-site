'use client'

import { useEffect, useRef, useState } from 'react'
import { activityUrl, asset, copies, home, stopIds, type Locale } from '../content'
import type { Step } from './adventure'
import { Icon } from './art'
import { Logo } from './brand'
import { Demo } from './demo'
import { FruitBasket } from './fruit-basket'
import { LanguageMenu } from './header-menu'
import { EggMission, HideMission, MissionDialog } from './missions'
import { MusicToggle } from './music-toggle'
import { playCopy } from './play-copy'
import { useSound } from './sound'
import { TwoCups } from './two-cups'
import { usePageLanguage } from './use-page-language'
import { useARSupport, WebAR, type Camera } from './web-ar'
import { stopTitles, words, WorldMap, type Walker } from './world-map'
import './world.css'

const count = words.length

export function World({ initialLocale }: { initialLocale: Locale }) {
  const { locale, change } = usePageLanguage(initialLocale, 'play')
  const [at, setAt] = useState(0)
  const [mission, setMission] = useState<number | null>(null)
  const [stars, setStars] = useState<number[]>([])
  // Stars show on the map once they have flown there from the game.
  const [lit, setLit] = useState<number[]>([])
  const [name, setName] = useState<string>()
  const [ar, setAR] = useState(false)
  const [refused, setRefused] = useState(false)
  const support = useARSupport()
  const camera = useRef<Camera>(null)
  const walker = useRef<Walker>(null)
  const journey = useRef<number>(undefined)
  const sound = useSound()
  const { rest, ping } = sound
  const t = copies[locale]
  const w = t.world
  const next = words.findIndex((_, i) => !lit.includes(i))
  const flying = mission === null ? stars.find((stop) => !lit.includes(stop)) : undefined

  useEffect(() => rest(mission !== null || ar), [rest, mission, ar])
  useEffect(() => () => window.clearTimeout(journey.current), [])
  // A link can lead straight to one place. The address then returns to the map itself.
  useEffect(() => {
    const stop = stopIds.findIndex((id) => location.hash === '#' + id)
    if (stop < 0) return
    history.replaceState(history.state, '', location.pathname + location.search)
    document.querySelectorAll<HTMLElement>('.world-stop')[stop].focus({ preventScroll: true })
    setAt(stop)
    setMission(stop)
  }, [])
  useEffect(() => {
    if (flying === undefined) return
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(
      () => {
        setLit((current) => [...current, flying])
        ping()
      },
      calm ? 0 : 900,
    )
    return () => window.clearTimeout(timer)
  }, [flying, ping])

  function choose(stop: number, from: HTMLButtonElement) {
    from.focus({ preventScroll: true })
    window.clearTimeout(journey.current)
    const time = walker.current?.walk(stop) ?? 0
    setAt(stop)
    // A second tap on the same place skips the walk.
    if (!time || stop === at) setMission(stop)
    else journey.current = window.setTimeout(() => setMission(stop), time + 120)
  }
  const earn = (stop: number) =>
    setStars((current) => (current.includes(stop) ? current : [...current, stop]))
  const close = () => setMission(null)
  const earned = mission !== null && stars.includes(mission)
  const game = { locale, sound, onDone: () => mission !== null && earn(mission) }
  const adventure = mission === 3 ? 'puddle' : mission === 4 ? 'stage' : null
  const table = lit.length === count && (support === 'webxr' || support === 'quick-look')
  const hint = table
    ? w.table
    : lit.length === count
      ? w.found
      : name
        ? w.where.replace('{name}', name)
        : w.hint

  return (
    <div className="world">
      <header className="world-bar">
        <a className="brand" href={home(locale)}>
          <Logo />
        </a>
        <div className="world-stars" role="img" aria-label={`${w.stars}: ${lit.length}/${count}`}>
          <Icon name="star" />
          {lit.length}/{count}
        </div>
        <a className="world-parents" href={activityUrl(locale)}>
          <Icon name="heart" />
          <span>{w.parents}</span>
        </a>
        <MusicToggle sound={sound} t={t} />
        <LanguageMenu locale={locale} label={t.lang} change={change} />
      </header>
      <main>
        <div className="world-title">
          <h1>{t.mapTitle}</h1>
          <span className="tag">{w.preview}</span>
          <p role="status">{refused ? t.arError : hint}</p>
          {table && support === 'webxr' && (
            <button
              type="button"
              className="btn"
              id="map-camera"
              onClick={async (e) => {
                setRefused(!((await camera.current?.start(e.currentTarget)) ?? false))
              }}
            >
              <Icon name="table" />
              {playCopy[locale].camera}
            </button>
          )}
          {table && support === 'quick-look' && (
            <a
              className="btn quick-look"
              rel="ar"
              href={asset('lubbli.usdz')}
              data-label={t.arApple}
              aria-label={t.arApple}
            >
              <img src={asset('pair.webp')} alt="" width="30" height="30" />
            </a>
          )}
        </div>
        <WorldMap
          ref={walker}
          locale={locale}
          stars={lit}
          next={next < 0 ? undefined : next}
          at={at}
          flying={flying}
          active={mission === null && !ar}
          choose={choose}
        />
      </main>
      <WebAR
        ref={camera}
        bare
        support={support}
        t={t}
        locale={locale}
        sound={sound}
        openDemo={close}
        onActive={setAR}
      />
      {adventure && (
        <Demo
          t={t}
          locale={locale}
          sound={sound}
          mode={adventure}
          open
          support="none"
          openCamera={async () => false}
          onClose={close}
          onStep={(step: Step) => {
            if (step === (adventure === 'puddle' ? 'finish' : 'dance')) game.onDone()
          }}
          map={{ label: w.back, earned }}
        />
      )}
      {mission !== null && !adventure && (
        <MissionDialog
          key={mission}
          locale={locale}
          sound={sound}
          title={stopTitles(locale)[mission]}
          earned={earned}
          onClose={close}
        >
          {mission === 0 && <EggMission {...game} onName={setName} />}
          {mission === 1 && <TwoCups {...game} titleId="mission-title" />}
          {mission === 2 && <FruitBasket {...game} />}
          {mission === 5 && <HideMission {...game} />}
        </MissionDialog>
      )}
    </div>
  )
}

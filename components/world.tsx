'use client'

import { useEffect, useState } from 'react'
import { activityUrl, copies, home, stopIds, type Locale } from '../content'
import { Icon } from './art'
import { Logo } from './brand'
import { Demo } from './demo'
import { FruitBasket } from './fruit-basket'
import { LanguageMenu } from './header-menu'
import { HideMission, MissionDialog } from './missions'
import { MusicToggle } from './music-toggle'
import { useSound } from './sound'
import { storyCopy } from './story-copy'
import { StoryPlay, type StoryStart } from './story-play'
import { usePageLanguage } from './use-page-language'
import './world.css'

// The egg and the drinks are part of the story. These games stand on their own.
const extras = { apple: 'Apple!', jump: 'Jump!', dance: 'Dance!', 'in-on': 'In / On' }
type Extra = keyof typeof extras

export function World({ initialLocale }: { initialLocale: Locale }) {
  const { locale, change } = usePageLanguage(initialLocale, 'play')
  const [start, setStart] = useState<StoryStart>('egg')
  const [table, setTable] = useState(false)
  const [ar, setAR] = useState(false)
  const [mission, setMission] = useState<Extra | null>(null)
  const [done, setDone] = useState<Extra[]>([])
  const sound = useSound()
  const { rest } = sound
  const t = copies[locale]
  const s = storyCopy[locale]

  useEffect(() => rest(mission !== null || ar), [rest, mission, ar])
  // A link can lead straight to one moment or game. The address then returns to the page itself.
  useEffect(() => {
    const id = [...stopIds, 'table' as const].find((stop) => location.hash === '#' + stop)
    if (!id) return
    history.replaceState(history.state, '', location.pathname + location.search)
    if (id === 'table') setTable(true)
    else if (id === 'water') setStart('drinks')
    else if (id !== 'hello') {
      document.querySelector<HTMLElement>(`[data-game="${id}"]`)?.focus({ preventScroll: true })
      setMission(id)
    }
  }, [])

  const titles = { apple: t.words, jump: t.stop1, dance: t.stop3, 'in-on': t.world.hide }
  const finish = (id: Extra) => setDone((current) => (current.includes(id) ? current : [...current, id]))
  const close = () => setMission(null)
  const earned = mission !== null && done.includes(mission)
  const adventure = mission === 'jump' ? 'puddle' : mission === 'dance' ? 'stage' : null

  return (
    <div className="world">
      <div className="world-screen">
        <header className="world-bar">
          <a className="brand" href={home(locale)}>
            <Logo />
          </a>
          <a className="world-parents" href={activityUrl(locale)}>
            <Icon name="heart" />
            <span>{t.world.parents}</span>
          </a>
          <MusicToggle sound={sound} t={t} />
          <LanguageMenu locale={locale} label={t.lang} change={change} />
        </header>
        <main>
          <div className="world-title">
            <h1>{s.title}</h1>
            <span className="tag">{t.world.preview}</span>
          </div>
          <StoryPlay
            key={start + table}
            locale={locale}
            sound={sound}
            start={start}
            active={mission === null}
            table={table}
            onCamera={setAR}
          />
        </main>
      </div>
      <section className="world-more" aria-labelledby="more-games">
        <h2 id="more-games">{s.more}</h2>
        <ul>
          {(Object.keys(extras) as Extra[]).map((id) => (
            <li key={id}>
              <button
                type="button"
                data-game={id}
                aria-label={`${extras[id]} ${titles[id]}${done.includes(id) ? ' · ' + t.world.star : ''}`}
                onClick={(e) => {
                  e.currentTarget.focus({ preventScroll: true })
                  setMission(id)
                }}
              >
                <strong className="toy" lang="en">
                  {extras[id]}
                </strong>
                <span>{titles[id]}</span>
                <Icon name={done.includes(id) ? 'star' : 'next'} />
              </button>
            </li>
          ))}
        </ul>
        <p>{t.world.unsaved}</p>
      </section>
      {adventure && mission && (
        <Demo
          t={t}
          locale={locale}
          sound={sound}
          mode={adventure}
          open
          onClose={close}
          onStep={(step) => {
            if (step === (adventure === 'puddle' ? 'finish' : 'dance')) finish(mission)
          }}
          map={{ label: t.world.back, earned }}
        />
      )}
      {mission && !adventure && (
        <MissionDialog
          key={mission}
          locale={locale}
          sound={sound}
          title={titles[mission]}
          earned={earned}
          onClose={close}
        >
          {mission === 'apple' && (
            <FruitBasket locale={locale} sound={sound} onDone={() => finish(mission)} />
          )}
          {mission === 'in-on' && <HideMission locale={locale} onDone={() => finish(mission)} />}
        </MissionDialog>
      )}
    </div>
  )
}

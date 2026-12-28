import { useEffect, useRef, type MouseEvent } from 'react'
import { activityUrl, asset, type Copy, type Locale } from '../content'
import { Icon } from './art'
import { type Adventure, type Mode } from './adventure'
import { launchForms, stores } from './launch-config'
import { launchCopy } from './launch-copy'
import { playCopy } from './play-copy'
import type { Sound } from './sound'
import type { Support } from './web-ar'
import './play.css'

type Controls = {
  game: Adventure
  mode: Mode
  t: Copy
  locale: Locale
  support?: Support
  openCamera?: () => void
  // On the map, a finished game leads back to it, without links for parents.
  map?: { label: string; earned: boolean; leave: () => void }
}

const jump = (
  <svg viewBox="0 0 48 48" aria-hidden="true" className="play-symbol">
    <ellipse cx="24" cy="40" rx="14" ry="2.5" fill="#3ab9ec" />
    <path d="M6 33Q19-8 41 27m-11-3 12 6 1-13" />
  </svg>
)
const moon = (
  <svg viewBox="0 0 32 32" aria-hidden="true" className="play-symbol">
    <path d="M27 20A12.5 12.5 0 0 1 12 4a12.5 12.5 0 1 0 15 16Z" fill="#7666ee" />
    <path d="M22 5v7m-3.5-3.5h7" />
  </svg>
)
const hand = (
  <svg viewBox="0 0 32 32" aria-hidden="true" className="play-symbol">
    <path
      fill="#fff9d3"
      d="M7 18v-7a2 2 0 0 1 4 0v3-8a2.2 2.2 0 0 1 4.4 0v8-10a2.2 2.2 0 0 1 4.4 0v10-6a2.2 2.2 0 0 1 4.4 0v10l2-2.7a2.1 2.1 0 0 1 3.4 2.5L23 27a9 9 0 0 1-14-1l-6-8a2.3 2.3 0 0 1 3.4-3Z"
    />
  </svg>
)
export const backArrow = (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="play-symbol">
    <path d="M21 12H4m7-7-7 7 7 7" />
  </svg>
)

export function Volume({ sound, locale }: { sound: Sound; locale: Locale }) {
  const copy = playCopy[locale]
  return (
    <button
      type="button"
      className="play-tool play-volume"
      aria-label={copy.sound}
      title={sound.muted ? copy.silent : copy.sound}
      aria-pressed={!sound.muted}
      onClick={() => sound.mute(!sound.muted)}
    >
      <Icon name={sound.muted ? 'muted' : 'volume'} />
    </button>
  )
}

export function Star({ game, locale }: Pick<Controls, 'game' | 'locale'>) {
  const { sound, player, panel, setPanel } = game
  const copy = playCopy[locale]
  const paused = !!panel
  return (
    <div className="play-star">
      <Volume sound={sound} locale={locale} />
      <button
        type="button"
        id="pause-star"
        className="play-tool"
        aria-label={paused ? copy.resume : copy.pause}
        title={paused ? copy.resume : copy.pause}
        aria-expanded={paused}
        onClick={() => {
          if (paused) player.resume()
          else player.pause()
          setPanel(paused ? null : 'menu')
        }}
      >
        <svg viewBox="0 0 56 56" aria-hidden="true">
          <path
            fill="#ffcf3c"
            stroke="#fff"
            strokeWidth="3"
            strokeLinejoin="round"
            d="M23 6Q28-1 33 6L39 16 51 19Q57 21 52 28L44 37 45 48Q45 55 37 52L28 47 17 52Q10 55 11 46L12 37 4 28Q-1 21 6 19L17 16Z"
          />
          {paused ? (
            <path fill="currentColor" d="M23 19Q23 17 25 18L38 27Q40 28 38 30L25 38Q23 39 23 37Z" />
          ) : (
            <path
              d="M23.5 22V35M32.5 22V35"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="5"
            />
          )}
        </svg>
      </button>
    </div>
  )
}

export function PlayButtons({ game, mode, t, locale, support, openCamera, map }: Controls) {
  const { step, panel, player, setPanel } = game
  const copy = playCopy[locale]
  const controls = useRef<HTMLDivElement>(null)
  const landed = step === 'finish' || step === 'again'
  const ready = step === 'turn' || landed
  const app = map
    ? undefined
    : stores.android
      ? { href: stores.android, label: launchCopy[locale].tryFree }
      : launchForms && { href: activityUrl(locale) + '#launch', label: launchCopy[locale].notify }
  const toMap = map && (
    <button type="button" className="play-second" id="to-map" onClick={map.leave}>
      <Icon name="star" />
      {map.label}
    </button>
  )
  // Drop the game's own history entry, so Back returns to the page and not to a closed dialog.
  function leave(e: MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    player.stop()
    location.replace(e.currentTarget.href)
  }
  useEffect(() => {
    if (panel || ready)
      controls.current?.querySelector<HTMLElement>('button, a')?.focus({ preventScroll: true })
  }, [panel, ready])
  return (
    <div ref={controls} className="play-buttons">
      {panel ? (
        <>
          <button
            className="play-primary"
            id="resume-play"
            onClick={() => {
              player.resume()
              setPanel(null)
            }}
          >
            <Icon name="play" />
            {copy.resume}
          </button>
          {panel === 'menu' && (
            <div className="play-assist">
              <button
                id="help-play"
                disabled={step === 'loading'}
                onClick={() => {
                  player.help(mode)
                  setPanel(null)
                }}
              >
                {hand}
                {copy.help}
              </button>
              <button id="rest-play" onClick={() => setPanel('rest')}>
                {moon}
                {copy.rest}
              </button>
            </div>
          )}
        </>
      ) : mode === 'stage' ? (
        <>
          <div className="play-actions" id="choices">
            {(['jump', 'dance'] as const).map((action) => (
              <button
                key={action}
                data-cmd={action}
                className="play-action"
                disabled={step === 'loading'}
                data-moving={step === action}
                onClick={() => player.command(action, mode)}
              >
                {action === 'jump' ? jump : <Icon name="music" />}
                <span lang="en">{action === 'jump' ? 'Jump!' : 'Dance!'}</span>
                {locale !== 'en' && <small>{t[action]}</small>}
              </button>
            ))}
          </div>
          {map && <div className="play-next">{map.earned && toMap}</div>}
        </>
      ) : (
        <>
          <button
            data-cmd="jump"
            disabled={!ready}
            className="play-action play-cross"
            onClick={() => player.command('jump', mode)}
          >
            {jump}
            <span lang="en">Jump!</span>
            {locale !== 'en' && <small>{t.jump}</small>}
          </button>
          <div className="play-next">
            {landed && (
              <>
                {toMap ??
                  (support === 'webxr' ? (
                    <button type="button" className="play-second" id="open-camera" onClick={openCamera}>
                      <Icon name="table" />
                      {copy.camera}
                    </button>
                  ) : support === 'quick-look' ? (
                    <a
                      className="play-second quick-look"
                      id="open-camera"
                      rel="ar"
                      href={asset('lubbli.usdz')}
                      data-label={copy.camera}
                      aria-label={copy.camera}
                    >
                      <img src={asset('pair.webp')} alt="" width="30" height="30" />
                    </a>
                  ) : (
                    <a
                      className="play-second"
                      href={activityUrl(locale) + '#play-at-home'}
                      id="at-home"
                      onClick={leave}
                    >
                      {copy.atHome}
                      <span className="play-forward">{backArrow}</span>
                    </a>
                  ))}
                <button className="play-link" id="repeat" onClick={() => player.start('puddle')}>
                  <Icon name="replay" />
                  {copy.repeat}
                </button>
              </>
            )}
          </div>
          {app && (
            <div className="play-app">
              {landed && (
                <a className="play-link" id="get-app" href={app.href} onClick={leave}>
                  {app.label}
                  <span className="play-forward">{backArrow}</span>
                </a>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}

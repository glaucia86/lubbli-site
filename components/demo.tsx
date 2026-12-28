import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { asset, type Copy, type Locale } from '../content'
import { Icon } from './art'
import { useAdventure, type Mode, type Step } from './adventure'
import { useGameDialog } from './game-dialog'
import { backArrow, PlayButtons, Star } from './play-controls'
import { playCopy } from './play-copy'
import type { Sound } from './sound'
import type { Support } from './web-ar'

type DemoProps = {
  t: Copy
  locale: Locale
  mode: Mode
  sound: Sound
  open: boolean
  support: Support
  openCamera: (from: HTMLElement | null) => Promise<boolean>
  onClose: () => void
  onStep?: (step: Step) => void
  map?: { label: string; earned: boolean }
}

export function Demo(props: DemoProps) {
  return props.open ? <AdventureDialog key={props.mode} {...props} /> : null
}

function AdventureDialog({
  t,
  locale,
  mode,
  sound,
  support,
  openCamera,
  onClose,
  onStep,
  map,
}: DemoProps) {
  const { dialog, opener, exit } = useGameDialog(onClose)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [denied, setDenied] = useState(false)
  const [fallback, setFallback] = useState(true)
  const game = useAdventure(sound)
  const { step, word, panel, setPanel, player } = game
  const copy = playCopy[locale]
  const report = useEffectEvent((next: Step) => onStep?.(next))
  useEffect(() => report(step), [step])

  useEffect(() => {
    const el = canvas.current!
    let alive = true
    let started = false

    function begin() {
      if (!alive || started) return
      started = true
      player.start(mode)
    }
    function offline() {
      player.detach()
      setFallback(true)
      begin()
    }
    const timeout = window.setTimeout(begin, 1000)
    if (!el.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })) {
      offline()
    } else {
      import('../scene/view')
        .then(({ createView }) => {
          if (!alive || el.getContext('webgl2')?.isContextLost()) return
          player.attach(createView(el, mode))
          setFallback(false)
          begin()
        })
        .catch(() => {
          if (alive) offline()
        })
    }
    function hide() {
      if (document.hidden) {
        player.pause()
        setPanel((current) => current ?? 'menu')
      }
    }
    // Hold the current cue before the page's sound handler discards background speech.
    document.addEventListener('visibilitychange', hide, true)
    el.addEventListener('webglcontextlost', offline)
    return () => {
      alive = false
      window.clearTimeout(timeout)
      document.removeEventListener('visibilitychange', hide, true)
      el.removeEventListener('webglcontextlost', offline)
      player.stop()
      player.detach()
    }
  }, [mode, player, setPanel])

  // The camera has to open from this tap, with the page behind the dialog available to WebXR.
  // A refusal brings the same game back. A session replaces it.
  async function camera() {
    dialog.current!.close()
    const from = opener.current instanceof HTMLElement ? opener.current : null
    if ((await openCamera(from)) || !dialog.current) return
    setDenied(true)
    dialog.current.showModal()
    dialog.current.querySelector<HTMLElement>('#open-camera')?.focus({ preventScroll: true })
  }

  const finish = step === 'finish' || step === 'again'
  const prompt =
    panel === 'rest'
      ? copy.resting
      : panel
        ? copy.paused
        : step === 'loading'
          ? copy.loading
          : mode === 'stage'
            ? step === 'hint'
              ? copy.example
              : copy.choose
            : step === 'turn'
              ? copy.turn
              : step === 'cross'
                ? copy.cross
                : finish
                  ? denied
                    ? t.arError
                    : support === 'webxr' || support === 'quick-look'
                      ? copy.toTable
                      : copy.toy
                  : step === 'cheer'
                    ? copy.cheer
                    : copy.watch
  const airborne = step === 'jump' || (step === 'hint' && word === 'jump')
  // Without 3D, stills of the same crossing tell the same story.
  const picture =
    mode === 'stage'
      ? airborne
        ? 'jump.webp'
        : 'pair.webp'
      : step === 'example'
        ? 'crossing-robot.webp'
        : step === 'cross'
          ? 'crossing-leap.webp'
          : step === 'again'
            ? 'crossing-again.webp'
            : finish || step === 'cheer'
              ? 'crossing-landed.webp'
              : 'crossing-turn.webp'

  return (
    <dialog
      id="stage"
      ref={dialog}
      className="play-dialog"
      data-step={step}
      data-mode={mode}
      data-panel={panel ?? 'playing'}
      aria-labelledby="instruction"
      onCancel={(e) => {
        e.preventDefault()
        if (panel) {
          player.resume()
          setPanel(null)
        } else exit()
      }}
    >
      <div className="play-shell">
        <div className="play-bar">
          <button id="close" className="play-back" onClick={exit} aria-label={copy.back}>
            {backArrow}
            <span>{copy.back}</span>
          </button>
          <Star game={game} locale={locale} />
        </div>
        <div className="play-heading" aria-live="polite">
          <h2 id="instruction">{finish || step === 'cheer' ? copy.cheer : copy[mode]}</h2>
          <output lang="en" hidden={step === 'loading'}>
            {word === 'dance' ? 'Dance!' : word === 'jump' ? 'Jump!' : 'Hello!'}
          </output>
        </div>
        <div className="play-scene">
          {mode === 'puddle' && (
            <div className="play-table" aria-hidden="true">
              <img src={asset('table.webp')} width="1600" height="800" alt="" />
            </div>
          )}
          <canvas ref={canvas} role="img" aria-label={copy.picture} aria-hidden={fallback} />
          {fallback && (
            <div id="static">
              <img src={asset(picture)} alt={copy.picture} />
              {(step === 'dance' || (step === 'hint' && word === 'dance')) && <Icon name="music" />}
              {!finish && <small>{copy.illustrated}</small>}
            </div>
          )}
          {finish && <small className="play-note">{t.illustration}</small>}
        </div>
        <div className="play-tray">
          <p role="status">{prompt}</p>
          <PlayButtons
            game={game}
            t={t}
            mode={mode}
            locale={locale}
            support={support}
            openCamera={camera}
            map={map && { ...map, leave: exit }}
          />
        </div>
      </div>
    </dialog>
  )
}

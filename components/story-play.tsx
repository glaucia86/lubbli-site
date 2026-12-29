import {
  useCallback,
  useEffect,
  useEffectEvent,
  useReducer,
  useRef,
  useState,
  type PointerEvent,
} from 'react'
import { asset, copies, playUrl, type Locale } from '../content'
import {
  advance,
  atDrinks,
  beatTime,
  beginning,
  footprints,
  options,
  wanted,
  type Move,
  type Story,
} from '../scene/story-steps'
import type { StoryView } from '../scene/story'
import { useARSupport } from './ar-support'
import { Icon } from './art'
import { branded } from './brand'
import type { EggSound, Line, Sound } from './sound'
import { footprint, ThingArt } from './story-art'
import { useTableCamera } from './story-camera'
import { storyCopy } from './story-copy'
import './play.css'
import './story-play.css'

const babyNames = ['Pip', 'Mimi', 'Toto']
const eggSounds: EggSound[] = ['egg-crack', 'egg-peek', 'egg-hatch']

// What is said in each moment, and by whom. The longer request belongs to the child's turn.
function spokenLine(story: Story): { text: string; line: Line; robot?: boolean } | undefined {
  const { beat, laid, choice } = story
  const request = wanted(story)
  if (beat === 'born' || beat === 'name') return { text: 'Hello!', line: 'hello' }
  if (beat === 'nest') return { text: `A ${request}, please!`, line: `${request as 'leaf'}-please` }
  if (beat === 'lay') {
    const item = laid.at(-1)!
    return { text: `A ${item}! Thank you!`, line: `${item}-thanks` }
  }
  const drink = beat === 'serve' ? choice! : (request as 'water' | undefined)
  const name = drink === 'juice' ? 'Juice' : 'Water'
  if (beat === 'order') return { text: name + ', please.', line: `${drink!}-please` }
  if (beat === 'drink') return { text: name + '! Thank you!', line: `${drink!}-thanks` }
  if (beat === 'choose') return { text: 'What would you like?', line: 'which-drink', robot: true }
  if (beat === 'serve') return { text: name + ', please.', line: `${drink!}-please` }
}

// Without WebGL, stills of the same scene tell the same story.
function still({ beat, taps, laid }: Story) {
  if (beat === 'egg') return 'egg-' + taps
  if (beat === 'born' || beat === 'name') return 'born'
  if (beat === 'basket') return 'basket'
  return laid.length === 2 ? 'ready' : laid.length ? 'nest-' + laid[0] : 'nest'
}
// With reduced motion, one frame stands for each moment.
const restingTime = (beat: Story['beat']) => (beat === 'drink' ? 1500 : (beatTime[beat] ?? 6000))

export type StoryStart = 'egg' | 'drinks'

export function StoryPlay({
  locale,
  sound,
  start,
  active,
  table = false,
  onCamera,
}: {
  locale: Locale
  sound: Sound
  start: StoryStart
  active: boolean
  table?: boolean
  onCamera?: (on: boolean) => void
}) {
  const t = storyCopy[locale]
  const [story, move] = useReducer(advance, start === 'drinks' ? atDrinks : beginning)
  const [mode, setMode] = useState<'waiting' | 'live' | 'still'>('waiting')
  const [calm, setCalm] = useState(false)
  const [paused, setPaused] = useState(false)
  const [onTable, setOnTable] = useState(table)
  const { support, inside } = useARSupport()
  const root = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const tray = useRef<HTMLDivElement>(null)
  const view = useRef<StoryView | undefined>(undefined)
  const elapsed = useRef(0)
  const clock = useRef(0)
  const touched = useRef(false)
  const slow = useRef(0)
  const sharp = useRef(2)
  const { beat, taps, laid, missed, tries, name = '', choice } = story
  const speech = spokenLine(story)
  const { say, load, stopWord } = sound

  const act = useCallback((next: Move) => {
    touched.current = true
    move(next)
  }, [])

  useEffect(() => {
    const el = canvas.current!
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let alive = true
    const sync = () => setCalm(reduce.matches)
    sync()
    reduce.addEventListener('change', sync)
    function drop() {
      view.current?.dispose()
      view.current = undefined
      if (alive) setMode('still')
    }
    async function begin() {
      try {
        const { createStoryView } = await import('../scene/story')
        if (!alive) return
        const made = createStoryView(el)
        view.current = made
        made.resize()
        await made.ready()
        if (alive && view.current === made) setMode('live')
      } catch {
        drop()
      }
    }
    el.addEventListener('webglcontextlost', drop)
    // The picture paints first. The 3D follows once the page is quiet.
    const idle = window.requestIdleCallback?.(begin, { timeout: 900 })
    const timer = idle === undefined ? window.setTimeout(begin, 250) : undefined
    return () => {
      alive = false
      reduce.removeEventListener('change', sync)
      if (idle !== undefined) window.cancelIdleCallback(idle)
      window.clearTimeout(timer)
      el.removeEventListener('webglcontextlost', drop)
      drop()
    }
  }, [])

  // Each new moment, and each second try, starts its own time and its own line.
  useEffect(() => {
    elapsed.current = 0
    const line = spokenLine({ ...story })?.line
    // The hatching clip already carries “Hello!”.
    if (touched.current && line && beat !== 'born' && beat !== 'name') say(line)
    // A finished button leaves the page. Keep the keyboard in the story.
    if (touched.current && document.activeElement === document.body)
      tray.current
        ?.querySelector<HTMLElement>('button:not([aria-disabled=true])')
        ?.focus({ preventScroll: true })
  }, [beat, taps, laid.length, tries, say])
  useEffect(() => stopWord, [stopWord])

  const camera = useTableCamera(view, root, (thing) => {
    if (beat === 'egg') tapEgg()
    else if (thing) act({ type: 'pick', thing })
  })
  const { inRoom, state: room } = camera
  const waiting = !active || paused || (inRoom && room !== 'placed')
  useEffect(() => onCamera?.(inRoom), [onCamera, inRoom])
  useEffect(() => {
    if (!inRoom) view.current?.setting(onTable ? 'table' : 'sea')
  }, [onTable, inRoom, mode])
  // A tap on a button is not a tap on the table behind it.
  useEffect(() => {
    const el = root.current!
    const keep = (event: Event) => {
      if (event.target instanceof Element && event.target.closest('button, a, .story-tray'))
        event.preventDefault()
    }
    el.addEventListener('beforexrselect', keep)
    return () => el.removeEventListener('beforexrselect', keep)
  }, [])
  // Leaving the camera returns to the button that opened it.
  const wasInRoom = useRef(false)
  useEffect(() => {
    if (wasInRoom.current && !inRoom) opener.current?.focus({ preventScroll: true })
    wasInRoom.current = inRoom
  }, [inRoom])

  // One clock for the page and the camera. With reduced motion, each moment holds one pose.
  const watch = useEffectEvent(camera.watch)
  useEffect(() => {
    const length = beatTime[beat]
    const scene = mode === 'live' ? view.current : undefined
    const draw = (step = 0) =>
      calm
        ? scene?.render(story, restingTime(beat), 0, 0, true)
        : scene?.render(story, elapsed.current, clock.current, step)
    let timer: number | undefined
    if ((calm || !scene) && length && !waiting)
      timer = window.setTimeout(() => move({ type: 'time' }), beat === 'born' ? 900 : 1700)
    const moving = !calm && !waiting
    let frame = 0
    let last: number | undefined
    function advanceTo(now: number) {
      const step = Math.min(100, now - (last ?? now))
      last = now
      if (moving) {
        clock.current += step
        elapsed.current += step
      }
      draw(step)
      if (moving && length && elapsed.current >= length) move({ type: 'time' })
      return step
    }
    function tick(now: number) {
      // A phone that can't keep up gets fewer pixels first, then the pictures, on the same turn.
      const gap = now - (last ?? now)
      if (gap < 1000) slow.current = Math.max(0, slow.current + (gap > 48 ? 1 : -1))
      if (slow.current > 24) {
        slow.current = 0
        if (sharp.current > 1) {
          sharp.current = 1
          scene?.resize(1)
        } else if (gap > 160) {
          scene?.dispose()
          view.current = undefined
          return setMode('still')
        }
      }
      frame = requestAnimationFrame(tick)
      advanceTo(now)
    }
    if (scene && inRoom) scene.loop((now, seen) => watch(seen, advanceTo(now)))
    else if (scene && moving) frame = requestAnimationFrame(tick)
    else draw()
    const sizes = new ResizeObserver(() => {
      scene?.resize(sharp.current)
      if (!moving && !inRoom) draw()
    })
    sizes.observe(canvas.current!)
    return () => {
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
      sizes.disconnect()
      if (inRoom) scene?.halt()
    }
  }, [story, beat, mode, calm, waiting, inRoom, onTable])

  function tapEgg() {
    if (beat !== 'egg') return
    say(eggSounds[taps])
    load(eggSounds)
    act({ type: 'tap' })
  }
  // The things in the meadow answer to a finger too.
  function touch(event: PointerEvent<HTMLCanvasElement>) {
    if (beat === 'egg') return tapEgg()
    const box = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * 2 - 1
    const y = 1 - ((event.clientY - box.top) / box.height) * 2
    const thing = view.current?.pick(x, y)
    if (thing) act({ type: 'pick', thing })
  }
  function listen(line: Line) {
    sound.mute(false)
    say(line)
  }

  const picking = beat === 'nest' || beat === 'order' || beat === 'choose'
  const fill = (text: string) => text.replace('{name}', name || copies[locale].world.baby)
  const prompt =
    beat === 'egg'
      ? t.egg
      : beat === 'born'
        ? t.born
        : beat === 'name'
          ? t.names
          : beat === 'nest' || beat === 'order'
            ? missed
              ? t.hint[wanted(story)!]
              : fill(beat === 'order' ? t.order : t.nest[laid.length])
            : beat === 'lay'
              ? t.laid[laid.at(-1)!]
              : t[beat]
  const count = footprints(story)

  return (
    <div
      className="story"
      ref={root}
      data-beat={beat}
      data-mode={calm && mode === 'live' ? 'calm' : mode}
      data-place={inRoom ? 'camera' : onTable && mode === 'live' ? 'table' : 'screen'}
      data-room={room}
    >
      <div className="story-row">
        <div className="story-prints" role="img" aria-label={`${t.prints}: ${count}/3`}>
          {[1, 2, 3].map((n) => (
            <span key={n} data-done={n <= count}>
              {footprint}
            </span>
          ))}
        </div>
        {inRoom ? (
          <button type="button" className="play-back" id="exit-ar" onClick={camera.exit}>
            <Icon name="close" /> {copies[locale].arExit}
          </button>
        ) : (
          mode !== 'still' && (
            <div className="story-place" role="group" aria-label={t.where}>
              {[false, true].map((at) => (
                <button
                  type="button"
                  key={String(at)}
                  id={at ? 'on-table' : 'on-screen'}
                  aria-pressed={onTable === at}
                  onClick={() => setOnTable(at)}
                >
                  <Icon name={at ? 'table' : 'phone'} /> {at ? t.table : t.screen}
                </button>
              ))}
            </div>
          )
        )}
      </div>
      <div className="story-stage">
        {mode !== 'live' && (
          <img
            src={asset(`story-${still(story)}.webp`)}
            width="1320"
            height="840"
            alt={t.scene}
            fetchPriority="high"
            onPointerUp={tapEgg}
          />
        )}
        <canvas
          ref={canvas}
          role="img"
          aria-label={t.scene}
          aria-hidden={mode !== 'live'}
          onPointerUp={touch}
        />
        {speech && (!inRoom || room === 'placed') && (
          <button
            type="button"
            className="story-speech toy"
            data-robot={!!speech.robot}
            aria-label={t.hear + ' · ' + speech.text}
            onClick={() => listen(speech.line)}
          >
            <Icon name="volume" />
            <span lang="en">{speech.text}</span>
          </button>
        )}
        {onTable && mode === 'live' && support === 'none' && !inside && (
          <div className="ar-phone story-phone">
            <img
              src={asset('qr-' + locale.toLowerCase() + '.svg')}
              width="96"
              height="96"
              alt="QR Code"
              loading="lazy"
            />
            <p>{t.phone}</p>
          </div>
        )}
        {onTable && mode === 'live' && !inRoom && (
          <div className="story-camera">
            <p role={room === 'error' ? 'status' : undefined}>
              {room === 'error'
                ? copies[locale].arError
                : support === 'quick-look'
                  ? t.apple
                  : inside
                    ? copies[locale].front.inside[inside]
                    : t.simulation}
            </p>
            {support === 'webxr' && (
              <button
                type="button"
                id="start-ar"
                ref={opener}
                className="btn"
                aria-disabled={room === 'starting'}
                onClick={camera.start}
              >
                <Icon name="table" /> {room === 'starting' ? copies[locale].arLoading : t.camera}
              </button>
            )}
            {support === 'quick-look' && (
              <a
                className="btn quick-look"
                rel="ar"
                href={asset('lubbli-story.usdz')}
                data-label={copies[locale].arApple}
                aria-label={copies[locale].arApple}
              >
                <img src={asset('pair.webp')} alt="" width="42" height="42" />
              </a>
            )}
            {support === 'none' && inside === 'android' && (
              <a
                className="btn"
                id="open-chrome"
                href={`intent://lubbli.com${playUrl(locale)}#table#Intent;scheme=https;package=com.android.chrome;end`}
              >
                <Icon name="table" /> {copies[locale].front.chrome}
              </a>
            )}
          </div>
        )}
        {mode === 'live' && !calm && (!inRoom || room === 'placed') && (
          <button
            type="button"
            className="story-pause"
            aria-label={paused ? t.resume : t.pause}
            onClick={() => setPaused(!paused)}
          >
            <Icon name={paused ? 'play' : 'pause'} />
          </button>
        )}
      </div>
      <div className="story-tray" ref={tray}>
        <p role="status">
          {room === 'scanning' ? copies[locale].arScan : room === 'lost' ? t.lost : prompt}
        </p>
        <div className="story-moves" hidden={inRoom && room !== 'placed'}>
          {beat === 'egg' && (
            <button type="button" className="play-primary" id="story-egg" onClick={tapEgg}>
              {t.hatch[taps]}
            </button>
          )}
          {beat === 'name' &&
            babyNames.map((option) => (
              <button
                type="button"
                className="story-name toy"
                key={option}
                onClick={() => act({ type: 'name', name: option })}
              >
                {option}
              </button>
            ))}
          {picking &&
            options(story).map((thing) => (
              <button
                type="button"
                className="story-choice toy"
                key={thing}
                data-thing={thing}
                aria-label={locale === 'en' ? t[thing] : `${storyCopy.en[thing]} · ${t[thing]}`}
                onClick={() => act({ type: 'pick', thing })}
              >
                <ThingArt thing={thing} />
                <span lang="en">{storyCopy.en[thing]}</span>
              </button>
            ))}
          {beat === 'serve' && (
            <>
              <button type="button" className="story-longer" onClick={() => listen(`ask-${choice!}`)}>
                <span>{t.longer}</span>
                <strong lang="en">
                  <Icon name="volume" /> Can I have some {choice}, please?
                </strong>
              </button>
              <button
                type="button"
                className="play-primary"
                id="story-next"
                onClick={() => act({ type: 'next' })}
              >
                {t.next} <Icon name="next" />
              </button>
            </>
          )}
          {beat === 'basket' && (
            <>
              <p className="story-soon">{t.soon}</p>
              <button
                type="button"
                className="play-primary"
                id="story-again"
                onClick={() => act({ type: 'again' })}
              >
                <Icon name="replay" /> {t.again}
              </button>
            </>
          )}
        </div>
        {room === 'ready' && (
          <button type="button" className="play-primary" id="place-story" onClick={camera.place}>
            <Icon name="table" /> {branded(copies[locale].arPlace)}
          </button>
        )}
        {room === 'placed' && (
          <button type="button" className="play-link" id="move-story" onClick={camera.reset}>
            <Icon name="table" /> {copies[locale].arAgain}
          </button>
        )}
      </div>
    </div>
  )
}

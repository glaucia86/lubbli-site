import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type Ref,
} from 'react'
import { asset, copies, stopIds, stopUrl, type Locale } from '../content'
import { far, project, stops, type Layout, type Spot } from '../scene/island-map'
import type { Island } from '../scene/island'
import { Icon } from './art'
import './world-map.css'

export const words = ['Hello!', 'Water!', 'Apple!', 'Jump!', 'Dance!', 'In / On']
export function stopTitles(locale: Locale) {
  const t = copies[locale]
  return [t.world.egg, t.prompt, t.words, t.stop1, t.stop3, t.world.hide]
}

// Both layouts travel in the page, so the buttons are in place before any script runs.
const portrait = '(max-aspect-ratio: 1/1)'
function pin(spots: Record<Layout, Spot>) {
  const [wide, tall] = (['wide', 'tall'] as const).map((layout) => project(layout, spots[layout]))
  return {
    '--wide-x': wide.left + '%',
    '--wide-y': wide.top + '%',
    '--tall-x': tall.left + '%',
    '--tall-y': tall.top + '%',
  } as CSSProperties
}
const stopPins = words.map((_, i) => pin({ wide: stops.wide[i], tall: stops.tall[i] }))
const farPin = pin({
  wide: [far.wide[0][0], 0, far.wide[0][1]],
  tall: [far.tall[0][0], 0, far.tall[0][1]],
})

export type Walker = { walk: (stop: number) => number }

export function WorldMap({
  ref,
  locale,
  stars,
  next,
  flying,
  at,
  active,
  choose,
}: {
  ref?: Ref<Walker>
  locale: Locale
  stars: readonly number[]
  next?: number
  flying?: number
  at: number
  active: boolean
  choose?: (stop: number, from: HTMLButtonElement) => void
}) {
  const t = copies[locale].world
  const canvas = useRef<HTMLCanvasElement>(null)
  const island = useRef<Island | null>(null)
  const sharp = useRef(2)
  const landed = useRef(false)
  const [mode, setMode] = useState<'waiting' | 'live' | 'still'>('waiting')
  const [layout, setLayout] = useState<Layout | null>(null)
  const [calm, setCalm] = useState(false)
  const [visible, setVisible] = useState(false)
  const [seen, setSeen] = useState(false)
  // Below the opening, the picture lets the first screen finish loading.
  const [pictured, setPictured] = useState(!!choose)
  useEffect(() => {
    const show = () => setPictured(true)
    if (document.readyState === 'complete') show()
    else window.addEventListener('load', show, { once: true })
    return () => window.removeEventListener('load', show)
  }, [])
  if (visible && !seen) setSeen(true)

  useEffect(() => {
    const shape = matchMedia(portrait)
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      setLayout(shape.matches ? 'tall' : 'wide')
      setCalm(reduce.matches)
    }
    sync()
    shape.addEventListener('change', sync)
    reduce.addEventListener('change', sync)
    let inside = false
    const show = () => setVisible(inside && !document.hidden)
    const observer = new IntersectionObserver(
      (entries) => {
        inside = entries.at(-1)!.intersectionRatio >= 0.3
        show()
      },
      { threshold: [0, 0.3] },
    )
    observer.observe(canvas.current!)
    document.addEventListener('visibilitychange', show)
    return () => {
      shape.removeEventListener('change', sync)
      reduce.removeEventListener('change', sync)
      observer.disconnect()
      document.removeEventListener('visibilitychange', show)
    }
  }, [])

  const prepare = useEffectEvent((made: Island) => {
    made.stand(at)
    made.show(stars, next)
    if (!landed.current) made.drop(performance.now())
    landed.current = true
  })
  // The picture paints first. The 3D island follows once the page is quiet.
  useEffect(() => {
    if (!layout || !seen || calm) {
      if (calm) setMode('still')
      return
    }
    const el = canvas.current!
    let alive = true
    let made: Island | undefined
    function drop() {
      made?.dispose()
      made = undefined
      island.current = null
      if (alive) setMode('still')
    }
    async function load() {
      try {
        const { makeIsland } = await import('../scene/island')
        if (!alive) return
        made = makeIsland(el, layout!)
        made.resize(sharp.current)
        await made.ready()
        if (!alive || !made) return
        prepare(made)
        island.current = made
        setMode('live')
      } catch {
        drop()
      }
    }
    el.addEventListener('webglcontextlost', drop)
    const idle = window.requestIdleCallback?.(load, { timeout: 900 })
    const timer = idle === undefined ? window.setTimeout(load, 250) : undefined
    return () => {
      alive = false
      if (idle !== undefined) window.cancelIdleCallback(idle)
      window.clearTimeout(timer)
      el.removeEventListener('webglcontextlost', drop)
      drop()
    }
  }, [layout, seen, calm])

  useEffect(() => island.current?.show(stars, next), [stars, next, mode])

  const running = mode === 'live' && active && visible
  useEffect(() => {
    if (!running) return
    let frame = 0
    let last = 0
    let slow = 0
    let odd = false
    function tick(now: number) {
      frame = requestAnimationFrame(tick)
      const scene = island.current
      if (!scene) return
      // A phone that can't keep up gets fewer pixels first, then the picture.
      const gap = now - last
      last = now
      if (gap < 1000) slow = Math.max(0, slow + (gap > 48 ? 1 : -1))
      if (slow > 24) {
        slow = 0
        if (sharp.current > 1) {
          sharp.current = 1
          scene.resize(1)
        } else if (gap > 160) return setMode('still')
      }
      odd = !odd
      if (scene.busy(now) || odd) scene.render(now)
    }
    frame = requestAnimationFrame(tick)
    const sizes = new ResizeObserver(() => {
      island.current?.resize(sharp.current)
      island.current?.render(performance.now())
    })
    sizes.observe(canvas.current!)
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
    }
  }, [running])

  useImperativeHandle(ref, () => ({
    walk: (stop) => (running ? (island.current?.go(stop, performance.now()) ?? 0) : 0),
  }))

  const titles = stopTitles(locale)
  return (
    <div className="world-map" data-mode={mode}>
      <canvas ref={canvas} aria-hidden="true" />
      <div className="world-frame">
        {pictured && (
          <picture>
            <source media={portrait} srcSet={asset('map-tall.webp')} width="780" height="1418" />
            <img src={asset('map-wide.webp')} width="1600" height="930" alt="" fetchPriority="high" />
          </picture>
        )}
        {mode === 'still' && (
          <img
            className="world-baby"
            style={stopPins[at]}
            src={asset('map-baby.webp')}
            width="220"
            height="280"
            alt=""
          />
        )}
        <p className="world-soon" style={farPin}>
          {t.soon}
        </p>
        <ol>
          {words.map((word, i) => {
            const star = stars.includes(i)
            const stop = {
              className: 'world-stop',
              'data-star': star,
              'data-next': i === next,
              'aria-label': `${word} ${titles[i]}${star ? ' · ' + t.star : ''}`,
              children: (
                <span className="toy" lang="en">
                  {star && <Icon name="star" />}
                  {word}
                </span>
              ),
            }
            return (
              <li key={word} style={stopPins[i]}>
                {choose ? (
                  <button type="button" {...stop} onClick={(e) => choose(i, e.currentTarget)} />
                ) : (
                  <a {...stop} href={stopUrl(locale, stopIds[i])} />
                )}
              </li>
            )
          })}
        </ol>
        {flying !== undefined && (
          <span className="world-star" key={flying} style={stopPins[flying]} aria-hidden="true">
            <Icon name="star" />
          </span>
        )}
      </div>
    </div>
  )
}

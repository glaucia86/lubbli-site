import { useEffect, useRef, useState } from 'react'
import type { View } from '../scene/view'
import { asset, playUrl, type Copy, type Locale } from '../content'
import { Icon, wave } from './art'
import { Title } from './brand'
import { launchForms, stores } from './launch-config'
import { launchCopy } from './launch-copy'
import { StoreLinks } from './launch'
import type { Sound } from './sound'
import './hero.css'

const jumpTime = 1300
const restTime = 4200

export function Hero({
  t,
  locale,
  sound,
  blocked,
}: {
  t: Copy
  locale: Locale
  sound: Sound
  blocked: boolean
}) {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const tapped = useRef(false)
  const started = useRef(false)
  const [view, setView] = useState<View | null>(null)
  const [paused, setPaused] = useState(false)
  const [visible, setVisible] = useState(true)
  const [taps, setTaps] = useState(0)
  const [pop, setPop] = useState(false)

  useEffect(() => {
    const el = canvas.current!
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let mounted = true
    let inFrame = false
    let loading = false
    let scene: View | undefined
    const sync = () => setVisible(inFrame && !document.hidden)
    const observer = new IntersectionObserver((entries) => {
      inFrame = entries.at(-1)!.isIntersecting
      if (inFrame) wait()
      sync()
    })
    observer.observe(root.current!)
    const motion = () => setPaused(reduce.matches)
    motion()
    const offline = () => {
      scene?.dispose()
      scene = undefined
      setView(null)
    }
    // The picture tells the whole story. The 3D engine waits for a quiet page or the first touch.
    let timer: number | undefined
    const begin = () => {
      window.clearTimeout(timer)
      if (loading || !mounted) return
      loading = true
      load()
    }
    function wait() {
      if (loading || timer !== undefined) return
      const queue = () => (timer = window.setTimeout(begin, 2500))
      if (document.readyState === 'complete') queue()
      else window.addEventListener('load', queue, { once: true })
    }
    root.current!.addEventListener('pointerdown', begin, { once: true })
    const load = () =>
      import('../scene/view')
        .then(async ({ createView }) => {
          if (
            !mounted ||
            !el.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
          )
            return
          const made = createView(el, 'stage')
          scene = made
          made.pause()
          // Shaders compile in the background, so the first frame doesn't hold the page.
          await made.ready()
          if (mounted && scene === made) setView(made)
        })
        .catch(() => {
          if (mounted) offline()
        })
    el.addEventListener('webglcontextlost', offline)
    reduce.addEventListener('change', motion)
    document.addEventListener('visibilitychange', sync)
    return () => {
      mounted = false
      window.clearTimeout(timer)
      observer.disconnect()
      el.removeEventListener('webglcontextlost', offline)
      reduce.removeEventListener('change', motion)
      document.removeEventListener('visibilitychange', sync)
      scene?.dispose()
    }
  }, [])

  useEffect(() => {
    if (!pop) return
    const timer = window.setTimeout(() => setPop(false), 750)
    return () => window.clearTimeout(timer)
  }, [pop, taps])

  const playing = visible && !blocked
  useEffect(() => {
    if (!view) return
    const byTap = tapped.current
    tapped.current = false
    let timer: number | undefined
    let still = performance.now()
    const calm = paused && matchMedia('(prefers-reduced-motion: reduce)').matches
    const pose = (name: 'jump' | 'wait', lead = 0) =>
      view.motion({
        pose: name,
        actor: 'dino',
        start: performance.now() - lead,
        duration: jumpTime,
        reduced: calm,
        talking: false,
      })
    const hold = () => {
      still = performance.now()
      view.pause()
      view.renderAt(still)
    }
    const rest = () => {
      pose('wait')
      timer = window.setTimeout(() => {
        pose('jump')
        setPop(true)
        timer = window.setTimeout(rest, jumpTime)
      }, restTime)
    }
    if (calm) {
      // Poses stand in for the movement: feet on the grass, then back in the air.
      pose(byTap ? 'wait' : 'jump')
      hold()
      if (byTap)
        timer = window.setTimeout(() => {
          pose('jump')
          hold()
        }, 450)
    } else if (playing && (!paused || byTap)) {
      // The picture shows the top of the jump. Land from there when the scene takes over.
      const lead = started.current ? 0 : jumpTime / 2
      if (byTap || lead) pose('jump', lead)
      view.resume()
      if (paused) timer = window.setTimeout(hold, jumpTime)
      else if (byTap || lead) timer = window.setTimeout(rest, jumpTime - lead)
      else rest()
    } else hold()
    started.current = true
    const resize = new ResizeObserver(() => {
      view.resize()
      view.renderAt(paused || !playing ? still : performance.now())
    })
    resize.observe(canvas.current!)
    return () => {
      resize.disconnect()
      window.clearTimeout(timer)
      view.pause()
    }
  }, [view, playing, paused, taps])

  const label = paused ? t.resumeScene : t.pauseScene
  return (
    <section
      id="top"
      className="hero"
      ref={root}
      onPointerMove={(e) => {
        if (!paused && e.pointerType === 'mouse')
          view?.orient(1, (e.clientX / window.innerWidth - 0.5) * 0.9)
      }}
    >
      <div className="headline">
        <Title lines={t.front.h1} />
        <p>{t.front.subtitle}</p>
      </div>
      <div className="hero-scene">
        <div className="hero-table">
          <img
            id="table"
            width="1600"
            height="800"
            src={asset('table.webp')}
            alt=""
            fetchPriority="high"
          />
          <img
            id="art"
            width="1728"
            height="808"
            src={asset('table-pair.webp')}
            alt={t.scene}
            fetchPriority="high"
            hidden={!!view}
          />
          <canvas
            ref={canvas}
            id="cinema"
            style={{ visibility: view ? 'visible' : 'hidden' }}
            role="img"
            aria-label={t.scene}
          />
          <button
            id="hi"
            type="button"
            aria-label={'Jump! ' + t.say}
            onClick={() => {
              tapped.current = true
              setTaps(taps + 1)
              setPop(true)
              sound.say('jump')
            }}
          >
            <span lang="en" className={'bubble toy' + (pop ? ' pop' : '')}>
              <Icon name="volume" /> Jump!
            </span>
          </button>
        </div>
        <small className="hero-note">{t.illustration}</small>
        <button
          id="motion"
          type="button"
          title={label}
          aria-label={label}
          hidden={!view}
          onClick={() => setPaused(!paused)}
        >
          <Icon name={paused ? 'play' : 'pause'} />
        </button>
      </div>
      <div className="entry">
        <a id="play-map" data-measure="play_click" className="btn" href={playUrl(locale)}>
          <Icon name="play" />
          {t.front.play}
        </a>
        <a id="see-ar" data-measure="ar_click" className="hero-ar" href="#webar">
          <Icon name="table" />
          {t.front.see}
        </a>
        {stores.android || stores.iphone ? (
          <div className="hero-stores">
            <StoreLinks locale={locale} showStores />
          </div>
        ) : launchForms ? (
          <a className="hero-status" href="#launch">
            {t.appStage}. {launchCopy[locale].notify}
          </a>
        ) : (
          <a className="hero-status" href="#launch">
            {t.appStatus}
          </a>
        )}
      </div>
      {wave}
      <a className="more" href="#how" aria-label={t.how}>
        <Icon name="arrow" />
      </a>
    </section>
  )
}

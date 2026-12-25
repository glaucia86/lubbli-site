import { useEffect, useRef, useState } from 'react'
import type { Opening } from '../scene'
import { asset, type Copy, type Locale } from '../content'
import { tourCopy } from './tour-copy'
import { Icon, wave } from './art'
import { Logo } from './brand'
import { StoreLinks } from './launch'
import type { Sound } from './sound'
import './hero-stores.css'

export function Hero({
  t,
  locale,
  sound,
  openDemo,
  blocked,
}: {
  t: Copy
  locale: Locale
  sound: Sound
  openDemo: () => void
  blocked: boolean
}) {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const opening = useRef<Opening | null>(null)
  const [ready, setReady] = useState(false)
  const [paused, setPaused] = useState(false)
  const [visible, setVisible] = useState(true)
  const [pop, setPop] = useState(false)
  const timer = useRef<number>(undefined)
  const { ping, say } = sound
  useEffect(() => {
    const el = canvas.current!
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let mounted = true
    let inFrame = false
    let started = false
    const sync = () => setVisible(inFrame && !document.hidden)
    const observer = new IntersectionObserver(([item]) => {
      inFrame = item.isIntersecting
      if (inFrame && !started) {
        started = true
        loadOpening()
      }
      sync()
    })
    observer.observe(root.current!)
    const resize = () => opening.current?.resize()
    const motion = () => setPaused(reduce.matches)
    motion()
    const offline = () => {
      opening.current?.dispose()
      opening.current = null
      setReady(false)
    }
    el.addEventListener('webglcontextlost', offline)
    reduce.addEventListener('change', motion)
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('resize', resize)
    const loadOpening = () =>
      import('../scene')
        .then(({ makeOpening }) => {
          if (
            !mounted ||
            !el.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
          )
            return
          opening.current = makeOpening(el, ping)
          setReady(true)
        })
        .catch(() => {
          if (mounted) offline()
        })
    return () => {
      mounted = false
      window.clearTimeout(timer.current)
      observer.disconnect()
      reduce.removeEventListener('change', motion)
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('resize', resize)
      el.removeEventListener('webglcontextlost', offline)
      opening.current?.dispose()
      opening.current = null
    }
  }, [ping])
  useEffect(() => {
    if (!ready) return
    opening.current?.resize()
    opening.current?.show(visible && !blocked && !paused, paused)
  }, [ready, visible, paused, blocked])
  const label = paused ? t.resumeScene : t.pauseScene
  return (
    <section
      id="top"
      className="hero center"
      ref={root}
      onPointerMove={(e) => {
        if (!paused) opening.current?.point((e.clientX / window.innerWidth - 0.5) * 2)
      }}
    >
      <div hidden={!ready} className="land">
        <img id="valley" width="1586" height="992" src={asset('set.webp')} alt="" fetchPriority="high" />
      </div>
      <div hidden={ready} className="land offline">
        <img id="art" width="1585" height="992" src={asset('pair.webp')} alt={t.scene} />
      </div>
      <div className="action-frame">
        <canvas
          ref={canvas}
          id="cinema"
          style={{ visibility: ready ? 'visible' : 'hidden' }}
          role="img"
          aria-label={t.scene}
        />
        <button
          id="hi"
          aria-label={t.say}
          className={'bubble toy' + (pop ? ' pop' : '')}
          lang="en"
          onClick={() => {
            opening.current?.wave()
            say('hello')
            window.clearTimeout(timer.current)
            setPop(true)
            timer.current = window.setTimeout(() => setPop(false), 750)
          }}
        >
          <Icon name="volume" /> Hello!
        </button>
        <div className="motion-controls" hidden={!ready}>
          <button
            id="replay"
            title={t.replay}
            aria-label={t.replay}
            onClick={() => {
              opening.current?.rewind()
              setPaused(false)
              ping()
            }}
          >
            <Icon name="replay" />
          </button>
          <button id="motion" title={label} aria-label={label} onClick={() => setPaused(!paused)}>
            <span>
              <Icon name={paused ? 'play' : 'pause'} />
            </span>
          </button>
        </div>
      </div>
      <div className="headline">
        <h1>
          <span>{t.h1}</span>{' '}
          <span className="last">
            <Logo />
          </span>
        </h1>
        <p>
          <span>{t.subtitle}</span>
        </p>
      </div>
      <div className="entry">
        <button id="play-puddle" className="btn open" onClick={openDemo}>
          <Icon name="play" />
          <span>{t.cta}</span>
        </button>
        <div className="hero-stores">
          <StoreLinks locale={locale} showStores />
        </div>
        <div className="hero-links">
          <a className="release-jump" href="#journey">
            <Icon name="map" />
            <span>{t.mapTitle}</span>
          </a>
          <a className="release-jump" href="#how">
            <span>{tourCopy[locale].inside}</span>
            <Icon name="down" />
          </a>
        </div>
      </div>
      {wave}
      <a className="more" href="#how" aria-label={t.how}>
        <Icon name="arrow" />
      </a>
    </section>
  )
}

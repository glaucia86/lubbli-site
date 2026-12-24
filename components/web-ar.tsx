import { useEffect, useRef, useState } from 'react'
import type { Placement, placeOnTable } from '../scene/ar'
import { asset, type Copy } from '../content'
import { branded } from './brand'
import { Icon } from './art'
import { commands, useCommands } from './demo'
import type { Sound } from './sound'

type Support = 'checking' | 'quick-look' | 'webxr' | 'none'
type Surface = Awaited<ReturnType<typeof placeOnTable>>
type State = Placement | 'idle' | 'starting' | 'error'

export function WebAR({
  t,
  openDemo,
  sound,
  onActive,
}: {
  t: Copy
  openDemo: () => void
  sound: Sound
  onActive: (value: boolean) => void
}) {
  const [support, setSupport] = useState<Support>('checking')
  const [state, setState] = useState<State>('idle')
  const { view, act, stop, caption } = useCommands(sound)
  const overlay = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const session = useRef<XRSession | null>(null)
  const surface = useRef<Surface | null>(null)
  const startButton = useRef<HTMLButtonElement>(null)
  const mounted = useRef(false)
  const active = state !== 'idle' && state !== 'error' && state !== 'starting'
  useEffect(() => {
    mounted.current = true
    const apple = document.createElement('a').relList.supports?.('ar')
    const fallback = apple ? 'quick-look' : 'none'
    if (window.isSecureContext && navigator.xr) {
      navigator.xr
        .isSessionSupported('immersive-ar')
        .then((ok) => setSupport(ok ? 'webxr' : fallback))
        .catch(() => setSupport(fallback))
    } else setSupport(fallback)
    const exit = () => {
      session.current?.end().catch(() => {})
    }
    window.addEventListener('pagehide', exit)
    return () => {
      mounted.current = false
      window.removeEventListener('pagehide', exit)
      exit()
    }
  }, [])

  async function start() {
    if (!navigator.xr || !overlay.current || state === 'starting' || session.current) return
    setState('starting')
    let current: XRSession | undefined
    let failed = false
    function finish() {
      if (current && session.current !== current) return
      session.current = null
      surface.current?.dispose()
      surface.current = null
      view.current?.dispose()
      view.current = null
      stop()
      if (!mounted.current) return
      onActive(false)
      setState(failed ? 'error' : 'idle')
      requestAnimationFrame(() => startButton.current?.focus({ preventScroll: true }))
    }
    try {
      // Request before any await that would consume the user's browser gesture.
      current = await navigator.xr.requestSession('immersive-ar', {
        requiredFeatures: ['hit-test', 'dom-overlay'],
        domOverlay: { root: overlay.current },
      })
      if (!mounted.current) {
        await current.end()
        return
      }
      session.current = current
      current.addEventListener('end', () => queueMicrotask(finish), { once: true })
      onActive(true)
      setState('scanning')
      const [{ createView }, { placeOnTable }] = await Promise.all([
        import('../scene/view'),
        import('../scene/ar'),
      ])
      if (session.current !== current || !canvas.current) return
      const model = createView(canvas.current)
      view.current = model
      const controls = await placeOnTable(current, model, setState)
      if (session.current !== current) {
        controls.dispose()
        return
      }
      surface.current = controls
    } catch {
      failed = true
      if (current) await current.end().catch(() => {})
      finish()
    }
  }
  function place() {
    if (surface.current?.place()) act('hello')
  }
  return (
    <section id="webar" className="center" aria-labelledby="ar-heading">
      <h2 id="ar-heading">{branded(t.arCta)}</h2>
      <p className="sub">{support === 'none' ? t.arFallback : branded(t.arIntro)}</p>
      {state === 'error' && (
        <p role="status" className="ar-error">
          {t.arError}
        </p>
      )}
      <div className="ar-actions">
        {support === 'webxr' && (
          <button
            id="start-ar"
            className="btn"
            ref={startButton}
            disabled={state === 'starting' || active}
            onClick={start}
          >
            <Icon name="table" />
            {state === 'starting' ? t.arLoading : t.arStart}
          </button>
        )}
        {support === 'quick-look' && (
          <a
            className="btn quick-look"
            rel="ar"
            href={asset('lubbli.usdz')}
            data-label={t.arApple}
            aria-label={t.arApple}
          >
            <img src={asset('pair.png')} alt="" width="42" height="42" />
          </a>
        )}
        <button
          className={'open ' + (support === 'none' ? 'btn' : 'text-link')}
          disabled={state === 'starting' || active}
          onClick={openDemo}
        >
          {t.noCamera}
        </button>
      </div>
      <canvas className="ar-renderer" ref={canvas} aria-hidden="true" />
      <div id="ar-overlay" ref={overlay} hidden={!active}>
        <button id="exit-ar" onClick={() => session.current?.end().catch(() => {})}>
          <Icon name="close" />
          {t.arExit}
        </button>
        <div className="ar-tools">
          {state === 'scanning' && <p role="status">{t.arScan}</p>}
          {state === 'ready' && (
            <button className="btn" onClick={place}>
              {branded(t.arPlace)}
            </button>
          )}
          {state === 'placed' && (
            <>
              <output lang="en" aria-live="polite">
                {caption}
              </output>
              <div className="ar-words" lang="en">
                {commands.map((key) => (
                  <button key={key} className="btn" onClick={() => act(key)}>
                    {key[0].toUpperCase() + key.slice(1)}!
                  </button>
                ))}
              </div>
              <button
                onClick={() => {
                  stop()
                  surface.current?.reset()
                }}
              >
                {branded(t.arAgain)}
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

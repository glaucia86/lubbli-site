import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import type { Placement, placeOnTable } from '../scene/ar'
import { asset, home, type Copy, type Locale } from '../content'
import { branded } from './brand'
import { Icon } from './art'
import { useAdventure } from './adventure'
import { PlayButtons, Star } from './play-controls'
import { playCopy } from './play-copy'
import type { Sound } from './sound'

export type Support = 'checking' | 'quick-look' | 'webxr' | 'none'
export type Camera = { start: (from?: HTMLElement | null) => Promise<boolean> }
type Surface = Awaited<ReturnType<typeof placeOnTable>>
type State = Placement | 'idle' | 'starting' | 'error'

export function useARSupport() {
  const [support, setSupport] = useState<Support>('checking')
  useEffect(() => {
    const apple = document.createElement('a').relList.supports?.('ar')
    const fallback = apple ? 'quick-look' : 'none'
    if (window.isSecureContext && navigator.xr) {
      navigator.xr
        .isSessionSupported('immersive-ar')
        .then((ok) => setSupport(ok ? 'webxr' : fallback))
        .catch(() => setSupport(fallback))
    } else setSupport(fallback)
  }, [])
  return support
}

export function WebAR({
  ref,
  support,
  t,
  locale,
  openDemo,
  sound,
  onActive,
  bare = false,
}: {
  ref?: Ref<Camera>
  support: Support
  t: Copy
  locale: Locale
  openDemo: () => void
  sound: Sound
  onActive: (value: boolean) => void
  // The map brings its own invitation and only needs the camera session.
  bare?: boolean
}) {
  const [state, setState] = useState<State>('idle')
  const game = useAdventure(sound)
  const { player, panel, setPanel, word } = game
  const copy = playCopy[locale]
  const overlay = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const session = useRef<XRSession | null>(null)
  const surface = useRef<Surface | null>(null)
  const startButton = useRef<HTMLButtonElement>(null)
  const back = useRef<HTMLElement | null>(null)
  const mounted = useRef(false)
  const [inside, setInside] = useState<'android' | 'other' | null>(null)
  useEffect(() => {
    const agent = navigator.userAgent
    if (/Instagram|FBAN|FBAV|musical_ly|BytedanceWebview|TikTok/i.test(agent))
      setInside(/Android/.test(agent) ? 'android' : 'other')
  }, [])
  const active = state === 'scanning' || state === 'ready' || state === 'placed'

  useEffect(() => {
    mounted.current = true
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

  // Wait for the button to be enabled again. Leaving a session can also clear the focus.
  useEffect(() => {
    const target = back.current
    if (!target || (state !== 'idle' && state !== 'error')) return
    back.current = null
    const focus = () => target.focus({ preventScroll: target !== startButton.current })
    const restore = () =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (document.activeElement === document.body) focus()
        }),
      )
    focus()
    restore()
  }, [state])

  // Resolves to false if the camera was refused or could not track a table.
  async function start(from: HTMLElement | null = startButton.current) {
    if (!navigator.xr || !overlay.current || state === 'starting' || session.current) return false
    back.current = from
    setState('starting')
    let current: XRSession | undefined
    let failed = false
    function finish() {
      if (current && session.current !== current) return
      session.current = null
      surface.current?.dispose()
      surface.current = null
      player.detach()
      player.stop()
      if (!mounted.current) return
      if (current) onActive(false)
      setPanel(null)
      setState(failed ? 'error' : 'idle')
    }
    try {
      // Keep the browser gesture intact until the adult has answered the prompt.
      current = await navigator.xr.requestSession('immersive-ar', {
        requiredFeatures: ['hit-test', 'dom-overlay'],
        domOverlay: { root: overlay.current },
      })
      if (!mounted.current) {
        await current.end()
        return false
      }
      session.current = current
      current.addEventListener('end', () => queueMicrotask(finish), { once: true })
      onActive(true)
      setState('scanning')
      const [{ createView }, { placeOnTable }] = await Promise.all([
        import('../scene/view'),
        import('../scene/ar'),
      ])
      if (session.current !== current || !canvas.current) return true
      const model = createView(canvas.current, 'stage')
      player.attach(model)
      const controls = await placeOnTable(current, model, setState)
      if (session.current !== current) {
        controls.dispose()
        return true
      }
      surface.current = controls
      return true
    } catch {
      failed = true
      if (current) await current.end().catch(() => {})
      finish()
      return false
    }
  }
  useImperativeHandle(ref, () => ({ start }))
  return (
    <div id={bare ? undefined : 'webar'}>
      {!bare && (
        <>
          {support === 'none' && (
            <p className="table-tip">{inside ? t.front.inside[inside] : t.arFallback}</p>
          )}
          {support === 'none' && inside === 'android' && (
            <a
              className="btn"
              id="open-chrome"
              href={`intent://lubbli.com${home(locale)}#webar#Intent;scheme=https;package=com.android.chrome;end`}
            >
              <Icon name="table" />
              {t.front.chrome}
            </a>
          )}
          {support === 'none' && (
            <div className="ar-phone">
              <img
                src={asset('qr-' + locale.toLowerCase() + '.svg')}
                width="132"
                height="132"
                alt="QR Code"
                loading="lazy"
              />
              <p>{t.arPhone}</p>
            </div>
          )}
          {support === 'quick-look' && <p className="table-tip">{copy.apple}</p>}
          {state === 'error' && (
            <p role="status" className="table-tip">
              {t.arError}
            </p>
          )}
          <div className="table-actions">
            {support === 'webxr' && (
              <button
                id="start-ar"
                data-measure="ar_click"
                className="btn"
                ref={startButton}
                disabled={state === 'starting' || active}
                onClick={() => start()}
              >
                <Icon name="table" />
                {state === 'starting' ? t.arLoading : t.arStart}
              </button>
            )}
            {support === 'quick-look' && (
              <a
                className="btn quick-look"
                data-measure="ar_click"
                rel="ar"
                href={asset('lubbli.usdz')}
                data-label={t.arApple}
                aria-label={t.arApple}
              >
                <img src={asset('pair.webp')} alt="" width="42" height="42" />
              </a>
            )}
            <button
              className={'open ' + (support === 'none' || support === 'checking' ? 'btn' : 'play-link')}
              disabled={state === 'starting' || active}
              onClick={openDemo}
            >
              <Icon name="play" />
              {t.noCamera}
            </button>
          </div>
        </>
      )}
      <canvas className="table-renderer" ref={canvas} aria-hidden="true" />
      <div id="ar-overlay" ref={overlay} hidden={!active} data-panel={panel ?? 'playing'}>
        <div className="play-bar">
          <button
            id="exit-ar"
            className="play-back"
            onClick={() => session.current?.end().catch(() => {})}
          >
            <Icon name="close" />
            {t.arExit}
          </button>
          {state === 'placed' && <Star game={game} locale={locale} />}
        </div>
        <div className="table-tray">
          {state === 'scanning' && (
            <p className="table-caption" role="status">
              {t.arScan}
            </p>
          )}
          {state === 'ready' && (
            <button
              className="play-primary"
              onClick={() => {
                if (surface.current?.place()) player.start('stage')
              }}
            >
              <Icon name="table" />
              {branded(t.arPlace)}
            </button>
          )}
          {state === 'placed' && (
            <>
              {panel ? (
                <p className="table-caption">{panel === 'rest' ? copy.resting : copy.paused}</p>
              ) : (
                <output className="table-caption" lang="en" aria-live="polite">
                  {word === 'dance' ? 'Dance!' : word === 'jump' ? 'Jump!' : 'Hello!'}
                </output>
              )}
              <PlayButtons game={game} t={t} locale={locale} mode="stage" />
              {!panel && (
                <button
                  className="play-back"
                  aria-label={t.arAgain}
                  onClick={() => {
                    player.clear()
                    surface.current?.reset()
                  }}
                >
                  <Icon name="table" />
                  {copy.again}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Motion, View, Word } from '../scene'
import { asset, type Copy, type Locale } from '../content'
import { Icon } from './art'
import { branded } from './brand'
import type { Sound } from './sound'

const durations = { hello: 880, jump: 1120, spin: 1390, dance: 1780 }
const words = { hello: 'Hello!', jump: 'Jump!', spin: 'Spin!', dance: 'Dance!' }
export const commands = ['jump', 'spin', 'dance'] as const
export function useCommands({ say, stopWord, ping }: Sound) {
  const view = useRef<View | null>(null)
  const motion = useRef<Motion | null>(null)
  const [word, setWord] = useState<Word>('hello')
  const [busy, setBusy] = useState(false)
  const cycles = useRef({ hello: 0, jump: 0, spin: 0, dance: 0 })
  const timer = useRef<number>(undefined)
  const cheer = useRef<number>(undefined)
  const pending = useRef<Word | null>(null)
  const stop = useCallback(() => {
    window.clearTimeout(timer.current)
    window.clearTimeout(cheer.current)
    timer.current = undefined
    pending.current = null
    setBusy(false)
    stopWord()
  }, [stopWord])

  const act = useCallback(
    function play(key: Word) {
      if (timer.current !== undefined) {
        pending.current = key
        return
      }
      setWord(key)
      setBusy(true)
      say(key)
      const variant = cycles.current[key]++ % 3
      const duration = durations[key] * [1, 1.1, 0.92][variant]
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      const state: Motion = {
        pose: key,
        variant,
        start: performance.now(),
        duration,
        reduced,
        talking: true,
      }
      motion.current = state
      view.current?.motion(state)
      cheer.current = window.setTimeout(() => {
        state.talking = false
        if (key !== 'hello') ping()
      }, 680)
      timer.current = window.setTimeout(() => {
        setBusy(false)
        motion.current = {
          pose: 'wait',
          start: performance.now(),
          duration: 1000,
          talking: false,
          reduced,
        }
        view.current?.motion(motion.current)
        timer.current = undefined
        const next = pending.current
        pending.current = null
        if (next) play(next)
      }, duration)
    },
    [say, ping],
  )

  useEffect(
    () => () => {
      stop()
      view.current?.dispose()
      view.current = null
    },
    [stop],
  )
  return { act, stop, view, motion, word, caption: words[word], busy }
}

export function Demo({
  t,
  locale,
  sound,
  open,
  onClose,
}: {
  t: Copy
  locale: Locale
  sound: Sound
  open: boolean
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [fallback, setFallback] = useState(false)
  const { view, act, stop, motion, word, caption, busy } = useCommands(sound)
  useEffect(() => {
    if (!open) return
    const stage = dialog.current!
    const el = canvas.current!
    let alive = true
    stage.showModal()
    const offline = () => {
      view.current?.dispose()
      view.current = null
      setFallback(true)
    }
    if (view.current) {
      view.current.resize()
      view.current.resume()
    } else if (!el.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' }))
      offline()
    else {
      import('../scene')
        .then(({ createView }) => {
          if (!alive) return
          view.current = createView(el)
          if (motion.current) view.current.motion(motion.current)
          setFallback(false)
        })
        .catch(() => {
          if (alive) offline()
        })
    }
    act('hello')
    const hide = () => {
      if (document.hidden) stage.close()
    }
    document.addEventListener('visibilitychange', hide)
    el.addEventListener('webglcontextlost', offline)
    return () => {
      alive = false
      stop()
      view.current?.pause()
      document.removeEventListener('visibilitychange', hide)
      el.removeEventListener('webglcontextlost', offline)
    }
  }, [act, stop, open, view, motion])
  return (
    <dialog
      id="stage"
      ref={dialog}
      className="center"
      aria-labelledby="instruction"
      onClose={onClose}
      onPointerMove={(e) => {
        if (!view.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const rect = e.currentTarget.getBoundingClientRect()
        view.current.orient(1, ((e.clientX - rect.left) / rect.width - 0.5) * 0.57)
      }}
      onClick={(e) => {
        if (e.target !== e.currentTarget) return
        const box = e.currentTarget.getBoundingClientRect()
        if (
          e.clientX < box.left ||
          e.clientX > box.right ||
          e.clientY < box.top ||
          e.clientY > box.bottom
        )
          e.currentTarget.close()
      }}
    >
      <button id="close" aria-label={t.close} onClick={() => dialog.current?.close()}>
        <Icon name="close" />
      </button>
      <h2 id="instruction">{branded(t.try)}</h2>
      <p>{branded(t.howplay)}</p>
      <div className="stage">
        <canvas ref={canvas} role="img" aria-label="Lubbli" hidden={fallback} />
        <div id="static" hidden={!fallback}>
          <img src={asset('pair.png')} alt="Lubbli" width="1585" height="992" />
        </div>
        <output lang="en" aria-live="polite">
          {caption}
        </output>
      </div>
      <div id="choices" lang="en">
        {commands.map((key) => (
          <button
            key={key}
            className={'btn' + (busy && word === key ? ' active' : '')}
            data-cmd={key}
            onClick={() => act(key)}
          >
            <Icon name={key === 'dance' ? 'music' : key} />
            {words[key]}
            <small lang={locale}>{t[key]}</small>
          </button>
        ))}
      </div>
      <small id="note">{fallback ? t.still : t.got}</small>
    </dialog>
  )
}

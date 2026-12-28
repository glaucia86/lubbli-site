import { useEffect, useRef, useState } from 'react'
import { asset } from '../content'
import { hatchTime, type HatchStage } from '../scene/hatch-pose'
import type { EggSound } from './sound'
import './hatching.css'

export const babyNames = ['Pip', 'Mimi', 'Toto']
export const eggSounds: EggSound[] = ['egg-crack', 'egg-peek', 'egg-hatch']

type Props = { stage: HatchStage; running: boolean; settled: boolean; onBorn: () => void }

// The canvas is larger than the phone and sits behind its text and buttons, so the baby can
// leap past the frame. Stills tell the same story without WebGL or with reduced motion.
export function Hatching({ stage, running, settled, onBorn }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<import('../scene/hatching').Hatching>(undefined)
  const elapsed = useRef(0)
  const clock = useRef(0)
  const born = useRef(onBorn)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    born.current = onBorn
  })

  useEffect(() => {
    const el = canvas.current!
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let alive = true
    function drop() {
      scene.current?.dispose()
      scene.current = undefined
      if (alive) setReady(false)
    }
    function resize() {
      const phone = el.parentElement!.clientHeight / el.clientHeight
      scene.current?.resize(el.clientWidth, el.clientHeight, phone)
    }
    async function load() {
      if (reduce.matches) return drop()
      if (scene.current) return
      try {
        const { makeHatching } = await import('../scene/hatching')
        if (!alive || reduce.matches || scene.current) return
        const made = makeHatching(el)
        scene.current = made
        resize()
        await made.ready()
        if (alive && scene.current === made) setReady(true)
      } catch {
        drop()
      }
    }
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.at(-1)!.isIntersecting) return
        near.disconnect()
        load()
      },
      { rootMargin: '400px' },
    )
    near.observe(el)
    const sizes = new ResizeObserver(resize)
    sizes.observe(el)
    el.addEventListener('webglcontextlost', drop)
    reduce.addEventListener('change', load)
    return () => {
      alive = false
      near.disconnect()
      sizes.disconnect()
      el.removeEventListener('webglcontextlost', drop)
      reduce.removeEventListener('change', load)
      drop()
    }
  }, [])

  useEffect(() => {
    elapsed.current = settled ? hatchTime[stage] : 0
  }, [stage, settled])

  useEffect(() => {
    const draw = () => scene.current?.render(stage, elapsed.current, clock.current)
    let frame = 0
    let last = performance.now()
    const limit = ready ? hatchTime[3] : 700
    function tick(now: number) {
      const step = Math.min(1000, now - last)
      last = now
      clock.current += step
      elapsed.current += step
      if (ready) draw()
      if (stage === 3 && !settled && elapsed.current >= limit) return born.current()
      frame = requestAnimationFrame(tick)
    }
    if (running) frame = requestAnimationFrame(tick)
    else if (ready) draw()
    return () => cancelAnimationFrame(frame)
  }, [stage, running, ready, settled])

  return (
    <>
      <div className="hatch-sky" aria-hidden="true">
        <img src={asset('set.webp')} width="1586" height="992" alt="" loading="lazy" />
        {!ready && (
          <img src={asset(`egg-${stage}.webp`)} width="512" height="992" alt="" loading="lazy" />
        )}
      </div>
      <canvas ref={canvas} className="hatch-stage" aria-hidden="true" data-ready={ready} />
    </>
  )
}

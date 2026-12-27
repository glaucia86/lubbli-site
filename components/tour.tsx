import { useEffect, useRef, useState } from 'react'
import { activityUrl, asset, type Locale } from '../content'
import { Icon } from './art'
import { Logo } from './brand'
import { Hatching } from './hatching'
import type { HatchStage } from '../scene/hatch-pose'
import type { EggSound, Sound } from './sound'
import { StoreLinks } from './launch'
import { tourCopy } from './tour-copy'
import './tour.css'

function JumpPreview({ crossing, running }: { crossing: boolean; running: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const view = useRef<import('../scene/view').View | null>(null)
  useEffect(() => {
    let alive = true
    const el = canvas.current!
    const lost = () => {
      alive = false
      view.current?.dispose()
      view.current = null
      setReady(false)
    }
    el.addEventListener('webglcontextlost', lost)
    import('../scene/view')
      .then(({ createView }) => {
        if (
          !alive ||
          !el.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
        )
          return
        view.current = createView(el, 'puddle')
        setReady(true)
      })
      .catch(lost)
    return () => {
      alive = false
      el.removeEventListener('webglcontextlost', lost)
      view.current?.dispose()
      view.current = null
    }
  }, [])
  useEffect(() => {
    const scene = view.current
    if (!scene) return
    scene.motion({
      pose: 'jump',
      actor: crossing ? 'dino' : 'teacher',
      duration: 1550,
      start: performance.now(),
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
      talking: false,
    })
  }, [ready, crossing])
  useEffect(() => {
    const scene = view.current
    if (!scene) return
    if (running) scene.resume()
    else {
      scene.pause()
      scene.renderAt(performance.now() + 760)
    }
  }, [ready, running, crossing])
  return (
    <div className="tour-stage">
      <canvas ref={canvas} aria-hidden="true" hidden={!ready} />
      {!ready && <img alt="" src={asset(crossing ? 'jump.webp' : 'pair.webp')} />}
    </div>
  )
}

const names = ['Pip', 'Mimi', 'Toto']
const eggSounds: EggSound[] = ['egg-crack', 'egg-peek', 'egg-hatch']
const icons = ['star', 'heart', 'jump', 'book'] as const

export function Tour({ locale, sound, blocked }: { locale: Locale; sound: Sound; blocked: boolean }) {
  const t = tourCopy[locale]
  const screen = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const [hatch, setHatch] = useState<HatchStage>(0)
  const [open, setOpen] = useState(false)
  const picks = useRef<HTMLDivElement>(null)
  const [name, setName] = useState(names[0])
  const [visible, setVisible] = useState(false)
  const [auto, setAuto] = useState(false)
  const [jumping, setJumping] = useState(false)
  const [frozen, setFrozen] = useState(false)
  const active = visible && !blocked && !frozen
  useEffect(() => {
    const el = screen.current!
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let seen = false
    function sync() {
      setVisible(seen && !document.hidden)
    }
    const observe = new IntersectionObserver(
      (entries) => {
        // A fast scroll can report several positions at once. Only the last one is current.
        seen = entries.at(-1)!.intersectionRatio >= 0.45
        sync()
      },
      { threshold: [0, 0.45] },
    )
    observe.observe(el)
    const motion = () => {
      if (reduce.matches) setAuto(false)
    }
    reduce.addEventListener('change', motion)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observe.disconnect()
      reduce.removeEventListener('change', motion)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])
  useEffect(() => {
    if (!active || (!auto && !jumping) || step === 3) return
    // The hatching scene itself reports when the baby is out.
    if (step === 0) {
      if (hatch === 3) return
      const wait = window.setTimeout(() => setHatch((hatch + 1) as HatchStage), [900, 1400, 1700][hatch])
      return () => window.clearTimeout(wait)
    }
    const timeout = window.setTimeout(
      () => {
        if (step === 2 && !jumping) {
          setJumping(true)
          return
        }
        setJumping(false)
        if (step === 2) setAuto(false)
        setStep(step + 1)
      },
      jumping ? 1900 : step === 2 ? 3200 : 3800,
    )
    return () => window.clearTimeout(timeout)
  }, [active, auto, step, jumping, hatch])
  // Extra taps from the hatching must not pick a name. Then keep the keyboard in the phone.
  useEffect(() => {
    if (step !== 1) return
    const timer = window.setTimeout(() => setOpen(true), 450)
    return () => {
      window.clearTimeout(timer)
      setOpen(false)
    }
  }, [step])
  useEffect(() => {
    if (open && document.activeElement === document.body)
      picks.current?.querySelector('button')?.focus({ preventScroll: true })
  }, [open])
  function visit(i: number) {
    sound.stopWord()
    setAuto(false)
    setFrozen(false)
    setJumping(false)
    setStep(i)
    setHatch(i === 0 ? 0 : 3)
  }
  function tapEgg() {
    if (hatch === 3) return
    setAuto(false)
    setFrozen(false)
    setHatch((hatch + 1) as HatchStage)
    sound.say(eggSounds[hatch])
    sound.load(eggSounds)
  }
  function toggle() {
    sound.stopWord()
    if (step === 3) {
      visit(0)
      setAuto(true)
    } else if (auto) {
      setAuto(false)
      setFrozen(true)
    } else {
      setAuto(true)
      setFrozen(false)
    }
  }
  const label = step === 3 ? t.again : auto ? t.pause : t.play
  return (
    <section id="how" className="showcase">
      <div className="wrap">
        <div className="tour-title">
          <span className="tag">
            <Icon name="table" />
            {t.inside}
          </span>
          <h2>{t.title}</h2>
          <p>{t.intro}</p>
        </div>
        <div className="tour-guide">
          <div className="tour-options" role="group" aria-label={t.inside}>
            {t.steps.map((title, i) => (
              <button
                key={title}
                aria-controls="sample-screen"
                aria-pressed={step === i}
                onClick={() => (i === 0 && step === 0 ? tapEgg() : visit(i))}
              >
                <i>
                  <Icon name={icons[i]} />
                </i>
                <span className="toy">{title}</span>
              </button>
            ))}
          </div>
          <p className="tour-note" aria-live={auto ? 'off' : 'polite'}>
            {t.notes[step]}
          </p>
          <StoreLinks locale={locale} />
        </div>
        <div className="display-case">
          <div className="handset" ref={screen}>
            {step < 2 && (
              <Hatching stage={hatch} running={active} settled={step === 1} onBorn={() => setStep(1)} />
            )}
            <div id="sample-screen" data-scene={step} data-auto={auto && active} data-jump={jumping}>
              <div className="tour-chrome">
                <Logo />
                <button onClick={toggle} aria-label={label} title={label} className="tour-toggle">
                  <Icon name={step === 3 ? 'replay' : auto ? 'pause' : 'play'} />
                </button>
              </div>
              <div className="glass" key={step}>
                {step === 0 && (
                  <button className="nest" data-hatch={hatch} onClick={tapEgg}>
                    <span lang="en" className="toy">
                      Magic Nest
                    </span>
                    <span className="tap-here" aria-hidden="true" />
                    <strong>
                      {t.hatch[Math.min(hatch, 2)]}
                      <Icon name="next" />
                    </strong>
                  </button>
                )}
                {step === 1 && (
                  <div className="adopt">
                    <span className="toy" lang="en">
                      Hello!
                    </span>
                    <p>{t.name}</p>
                    <div ref={picks}>
                      {names.map((n) => (
                        <button
                          className="toy"
                          key={n}
                          disabled={!open}
                          onClick={() => {
                            setName(n)
                            visit(2)
                          }}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {step === 2 && (
                  <div className="tutor">
                    <span className="toy" lang="en">
                      Jump!
                    </span>
                    <JumpPreview crossing={jumping} running={active} />
                    <p>{jumping ? name + '!' : t.ask}</p>
                    <button
                      className="toy"
                      disabled={jumping && !frozen}
                      onClick={() => {
                        setAuto(false)
                        setFrozen(false)
                        setJumping(true)
                        sound.say('jump')
                      }}
                    >
                      <Icon name="jump" />
                      Jump!
                    </button>
                  </div>
                )}
                {step === 3 && (
                  <div className="memory">
                    <strong className="toy">{name}</strong>
                    <p>{t.book}</p>
                    <img alt="" src={asset('leap.webp')} />
                    <button aria-label={t.listen} className="toy" onClick={() => sound.say('jump')}>
                      <Icon name="volume" /> Jump!
                    </button>
                    <a className="toy" href={activityUrl(locale)}>
                      {t.home}
                      <Icon name="next" />
                    </a>
                  </div>
                )}
              </div>
              <span className="hatch-status" role="status">
                {step < 2 && !auto && t.hatched[hatch]}
              </span>
              <div className="tour-progress" aria-hidden="true">
                {icons.map((icon, i) => (
                  <i key={icon} data-lit={i <= step} />
                ))}
              </div>
            </div>
          </div>
          <span className="preview-label">{t.preview}</span>
        </div>
      </div>
    </section>
  )
}

export function Benefits({ locale }: { locale: Locale }) {
  const t = tourCopy[locale]
  return (
    <section className="parent-cases wrap">
      <h2>{t.who}</h2>
      <div>
        {['wave', 'leap', 'buddies'].map((img, i) => (
          <article key={img}>
            <figure>
              <img src={asset(img + '.webp')} loading="lazy" alt="" width="900" height="900" />
            </figure>
            <span>{t.contexts[i]}</span>
            <h3>{t.questions[i]}</h3>
            <p>{t.answers[i]}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

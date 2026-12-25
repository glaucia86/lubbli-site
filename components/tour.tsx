import { useEffect, useRef, useState } from 'react'
import { activityUrl, asset, type Locale } from '../content'
import { Icon } from './art'
import { Logo } from './brand'
import type { Sound } from './sound'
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
const icons = ['star', 'heart', 'jump', 'book'] as const

export function Tour({ locale, sound, blocked }: { locale: Locale; sound: Sound; blocked: boolean }) {
  const t = tourCopy[locale]
  const screen = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const [name, setName] = useState(names[0])
  const [visible, setVisible] = useState(false)
  const [auto, setAuto] = useState(false)
  const [jumping, setJumping] = useState(false)
  const [frozen, setFrozen] = useState(false)
  const active = visible && !blocked && !frozen
  useEffect(() => {
    const el = screen.current!
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    setAuto(!reduce.matches)
    let seen = false
    function sync() {
      setVisible(seen && !document.hidden)
    }
    const observe = new IntersectionObserver(
      ([entry]) => {
        seen = entry.intersectionRatio >= 0.45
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
  }, [active, auto, step, jumping])
  function visit(i: number) {
    setAuto(false)
    setFrozen(false)
    setJumping(false)
    setStep(i)
  }
  function toggle() {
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
                onClick={() => visit(i)}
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
            <div id="sample-screen" data-scene={step} data-auto={auto && active} data-jump={jumping}>
              <div className="tour-chrome">
                <Logo />
                <button onClick={toggle} aria-label={label} title={label} className="tour-toggle">
                  <Icon name={step === 3 ? 'replay' : auto ? 'pause' : 'play'} />
                </button>
              </div>
              <div className="glass" key={step}>
                {step === 0 && (
                  <button
                    className="nest"
                    onClick={() => {
                      visit(1)
                      sound.say('hello')
                    }}
                  >
                    <img alt="" fetchPriority="low" src={asset('egg.webp')} />
                    <span lang="en" className="toy">
                      Magic Nest
                    </span>
                    <span className="tap-here" aria-hidden="true" />
                    <strong>
                      {t.hatch}
                      <Icon name="next" />
                    </strong>
                  </button>
                )}
                {step === 1 && (
                  <div className="adopt">
                    <span className="toy" lang="en">
                      Hello!
                    </span>
                    <img src={asset('buddies.webp')} alt="" />
                    <p>{t.name}</p>
                    <div>
                      {names.map((n) => (
                        <button
                          className="toy"
                          key={n}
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

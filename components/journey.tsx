import { useEffect, useRef, useState } from 'react'
import { asset, playUrl, type Copy, type Locale } from '../content'
import type { View } from '../scene/view'
import type { Sound } from './sound'
import { Icon } from './art'
import './journey.css'

const words = ['Jump!', 'Water!', 'Dance!']
const symbols = ['jump', 'water', 'music'] as const

const journeyCopy = {
  en: {
    map: 'Map',
    preview: 'AR preview',
    camera: 'Camera off',
    invite: 'Pick a word and watch the little dinosaur move on a pretend table.',
    stage: 'The robot and little dinosaur on a miniature island in a playroom.',
    jump: 'Watch the dinosaur jump on the table. At home, say “Jump!” and make a toy hop, too.',
    dance: 'Try “Dance!” and “Jump!” in a different order. Can you and your child follow along?',
    planned:
      'AR for this adventure is in development. Play the illustrated version together here on the site.',
    try: 'Explore AR with a grown-up',
  },
  'pt-BR': {
    map: 'Mapa',
    preview: 'Prévia em RA',
    camera: 'Câmera desligada',
    invite: 'Escolha uma palavra e veja o dinossaurinho se mexer na mesa de faz de conta.',
    stage: 'O robô e o dinossaurinho numa ilha em miniatura sobre a mesa de uma brinquedoteca.',
    jump: 'Veja o dinossaurinho pular na mesa. Em casa, diga “Jump!” e faça um brinquedo pular também.',
    dance: 'Alterne entre “Dance!” e “Jump!”. Vocês conseguem acompanhar os movimentos juntos?',
    planned:
      'A versão desta aventura em RA está em desenvolvimento. Já dá para brincar juntos na prévia ilustrada.',
    try: 'Explorar a RA com um adulto',
  },
  es: {
    map: 'Mapa',
    preview: 'Vista en RA',
    camera: 'Cámara apagada',
    invite: 'Elige una palabra para ver cómo se mueve el dinosaurio en una mesa imaginaria.',
    stage: 'El robot y el dinosaurio en una isla en miniatura sobre una mesa en la sala de juegos.',
    jump: 'Mira cómo salta el dinosaurio en la mesa. En casa, di “Jump!” y haz saltar un juguete.',
    dance: 'Combina “Dance!” y “Jump!” en distinto orden. ¿Pueden seguir juntos los movimientos?',
    planned:
      'La versión de esta aventura en RA está en desarrollo. Ya pueden jugar juntos en la vista ilustrada.',
    try: 'Explorar la RA con un adulto',
  },
}

function Playroom() {
  return (
    <svg className="journey-room" viewBox="0 0 560 340" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="desk" x2="0.2" y2="1">
          <stop stopColor="#ffd8a1" />
          <stop offset="1" stopColor="#f5ad67" />
        </linearGradient>
        <linearGradient id="wall">
          <stop stopColor="#fff4cc" />
          <stop offset="1" stopColor="#ffcdad" />
        </linearGradient>
      </defs>
      <path fill="url(#wall)" d="M0 0h560v340H0z" />
      <g stroke="white" strokeWidth="9">
        <rect x="-20" y="-30" width="198" height="166" rx="8" fill="#97e6ff" />
        <path d="M0 112Q16 70 49 100Q93 60 132 107Q154 83 174 87V132H0" fill="#9ed263" stroke="none" />
        <path d="M0 55h176M87 0v136M0 137h192" />
      </g>
      <path d="M393 129h167v80H393z" fill="#c7865a" />
      <path d="M425 72h18v55h-18z" fill="#9754ca" />
      <path d="M445 64h17v63h-17z" fill="#4daba4" />
      <path d="M465 81h17v46h-17z" transform="rotate(-12 480 127)" fill="#e47d58" />
      <path d="M385 122h175v14H385z" fill="#eea869" />
      <path d="M512 79Q477 34 512 46Q491 7 524 32Q546 -3 542 50Q586 24 543 79" fill="#60a661" />
      <path d="M501 74H556L547 116Q528 124 511 116Z" fill="#fff9ed" />
      <path d="M0 186Q280 154 560 186V340H0Z" fill="url(#desk)" />
      <path
        d="M0 220Q280 199 560 220M0 266Q280 249 560 266M0 318Q280 305 560 318"
        stroke="#b967413b"
        strokeWidth="2"
        fill="none"
      />
      <path d="M0 139L181 139L435 340H154Z" fill="#fffad531" />
      <ellipse
        cx="280"
        cy="268"
        rx="208"
        ry="41"
        fill="none"
        stroke="white"
        strokeWidth="3"
        strokeDasharray="10 7"
      />
    </svg>
  )
}

// The preview uses the same models as WebXR. It never requests a camera or an XR session.
function TablePreview({
  stop,
  locale,
  choose,
  sound,
}: {
  stop: number
  locale: Locale
  choose: (index: number) => void
  sound: Sound
}) {
  const copy = journeyCopy[locale]
  const canvas = useRef<HTMLCanvasElement>(null)
  const [stage, setStage] = useState<View | null>(null)
  const [take, setTake] = useState(0)
  useEffect(() => {
    let disposed = false
    let scene: View | undefined
    const el = canvas.current!
    const clear = () => {
      disposed = true
      scene?.dispose()
      scene = undefined
    }
    const fallback = () => {
      clear()
      setStage(null)
    }
    el.addEventListener('webglcontextlost', fallback)
    import('../scene/view')
      .then(({ createView }) => {
        if (
          disposed ||
          !el.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
        )
          return
        scene = createView(el, 'stage')
        scene.pause()
        setStage(scene)
      })
      .catch(fallback)
    return () => {
      el.removeEventListener('webglcontextlost', fallback)
      clear()
    }
  }, [])

  useEffect(() => {
    if (!stage) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration = stop === 2 ? 1900 : 1300
    const start = performance.now()
    stage.motion({
      pose: stop === 0 ? 'jump' : stop === 2 ? 'dance' : 'hello',
      actor: 'dino',
      start,
      duration,
      reduced,
      talking: false,
    })
    // Render on demand after the cue ends, including when a phone rotates.
    const resize = new ResizeObserver(() => stage.renderAt(performance.now()))
    resize.observe(canvas.current!)
    if (!reduced) stage.resume()
    const done = window.setTimeout(() => stage.pause(), duration + 100)
    return () => {
      resize.disconnect()
      window.clearTimeout(done)
      stage.pause()
    }
  }, [stage, stop, take])
  return (
    <div className="journey-preview">
      <div className="journey-device" role="img" aria-label={copy.stage + ' ' + words[stop]}>
        <Playroom />
        <canvas ref={canvas} hidden={!stage} aria-hidden="true" />
        {!stage && (
          <div className="journey-picture">
            {stop === 0 ? (
              <>
                <img alt="" src={asset('wave.webp')} />
                <img alt="" src={asset('leap.webp')} />
              </>
            ) : (
              <>
                {stop === 2 && <Icon name="music" />}
                <img alt="" src={asset('buddies.webp')} />
                {stop === 2 && <Icon name="music" />}
              </>
            )}
          </div>
        )}
        <span className="journey-caption toy" key={take} lang="en">
          <Icon name={symbols[stop]} /> {words[stop]}
        </span>
      </div>
      <span className="journey-camera">
        <Icon name="shield" />
        {copy.camera}
      </span>
      <div className="journey-commands" role="group" aria-label={copy.invite}>
        {([0, 2] as const).map((i) => (
          <button
            className="toy"
            key={i}
            type="button"
            lang="en"
            aria-pressed={i === stop}
            onClick={() => {
              choose(i)
              setTake(take + 1)
              sound.say(i === 0 ? 'jump' : 'dance')
            }}
          >
            <Icon name={symbols[i]} />
            {words[i]}
          </button>
        ))}
      </div>
    </div>
  )
}

function Island() {
  return (
    <svg viewBox="0 0 560 480" aria-hidden="true" className="island">
      <defs>
        <linearGradient id="grass" x2="0" y2="1">
          <stop stopColor="#c9ed86" />
          <stop offset="1" stopColor="#98da63" />
        </linearGradient>
        <g id="palm">
          <ellipse rx="25" ry="9" fill="#428b6560" />
          <path d="M3 0Q-10-18 1-49" stroke="#905633" strokeWidth="9" fill="none" />
          <path
            d="M0-46Q-20-75-41-44Q-18-48 0-41Q-40-43-32-14Q-19-31 1-42Q21-34 25-13Q42-41 4-46Q29-55 42-42Q27-76 5-49Q9-70-4-75Q-15-60 0-46"
            fill="#178960"
            stroke="#14775b"
            strokeWidth="3"
          />
          <path d="M0-46q-20-28-37 0Q-11-56 0-46Q21-70 38-46Q22-53 0-46" fill="#54c365" />
          <circle cy="-41" r="6" fill="#ffad37" />
          <circle cx="9" cy="-40" r="5" fill="#ff7c46" />
        </g>
        <path
          id="land"
          d="M34 261Q24 173 98 143Q150 21 244 53Q343-8 421 61Q512 92 496 175Q592 273 492 367Q427 452 310 421Q180 501 83 402Q1 374 34 261"
        />
      </defs>
      <use href="#land" fill="#35bdcc" transform="translate(0 24)" stroke="#c6fbff" strokeWidth="12" />
      <use href="#land" fill="#efab56" transform="translate(0 13)" />
      <use href="#land" fill="#ffdf8e" />
      <use href="#land" fill="url(#grass)" transform="translate(30 28) scale(.89 .86)" />
      <path
        d="M94 222q82-16 112 3t-52 36q-66-6-60-39M358 305q117-33 94 12t-130 28q-45-29 36-40"
        fill="#4ecdea"
        stroke="#fff6b6"
        strokeWidth="5"
      />
      <path
        d="M213 145C315 86 273 264 390 203S323 228 323 263S198 231 185 328"
        fill="none"
        stroke="#64a758"
        strokeWidth="27"
        strokeLinecap="round"
      />
      <path
        d="M213 145C315 86 273 264 390 203S323 228 323 263S198 231 185 328"
        fill="none"
        stroke="#fffad4"
        strokeWidth="13"
        strokeDasharray="1 23"
        strokeLinecap="round"
      />
      <use href="#palm" x="330" y="110" />
      <use href="#palm" transform="translate(375 118) scale(.7)" />
      <use href="#palm" transform="translate(95 320) scale(.8)" />
      <use href="#palm" x="351" y="399" />
      <use href="#palm" transform="translate(300 405) scale(.7)" />
      <path
        d="M11 111q11 10 22 0t22 0M471 416q11 10 22 0t22 0M481 29q11 10 22 0t22 0M95 452q11 10 22 0t22 0M347 326q9 6 18 0t18 0"
        stroke="#fff"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      {[
        [91, 197],
        [206, 85],
        [266, 366],
        [442, 115],
        [400, 373],
        [233, 262],
        [96, 360],
        [458, 288],
      ].map(([x, y]) => (
        <g key={x} transform={'translate(' + x + ' ' + y + ')'}>
          <path d="M0-8V8M-8 0H8" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
          <circle r="5" fill="#ffaf32" />
        </g>
      ))}
    </svg>
  )
}

export function Journey({
  t,
  play,
  locale,
  sound,
}: {
  t: Copy
  play: () => void
  locale: Locale
  sound: Sound
}) {
  const [stop, select] = useState(0)
  const [stamps, collect] = useState<number[]>([])
  const [preview, setPreview] = useState(false)
  const copy = journeyCopy[locale]
  const choose = (i: number) => {
    select(i)
    collect((prev) => (prev.includes(i) ? prev : [...prev, i]))
  }
  return (
    <section id="journey" className="sea">
      <div className="wrap">
        <div className="directions">
          <h2>{t.mapTitle}</h2>
          <p>{preview ? copy.invite : t.mapSub}</p>
          <a className="btn" id="open-map" href={playUrl(locale)}>
            <Icon name="map" />
            {t.world.open}
          </a>
        </div>
        <div className="journey-view">
          <div className="journey-mode" role="group" aria-label={t.mapTitle}>
            <button
              type="button"
              aria-controls="journey-scene"
              aria-pressed={!preview}
              onClick={() => setPreview(false)}
            >
              <Icon name="map" /> {copy.map}
            </button>
            <button
              type="button"
              aria-controls="journey-scene"
              aria-pressed={preview}
              onClick={() => setPreview(true)}
            >
              <Icon name="table" /> {copy.preview}
            </button>
          </div>
          <div id="journey-scene">
            {preview ? (
              <TablePreview locale={locale} stop={stop} choose={choose} sound={sound} />
            ) : (
              <div className="atlas">
                <Island />
                {words.map((word, i) => (
                  <button
                    key={word}
                    className="place toy"
                    aria-pressed={i === stop}
                    aria-controls="moment"
                    onClick={() => choose(i)}
                  >
                    <Icon name={symbols[i]} />
                    <span lang="en">{word}</span>
                    {stamps.includes(i) && (
                      <i>
                        <Icon name="check" />
                      </i>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div id="moment" aria-live="polite">
          <div className="souvenirs">
            <span>
              {t.stamps} · {stamps.length}/3
            </span>
            {symbols.map((name, i) => (
              <i key={name} data-found={stamps.includes(i)}>
                <Icon name={name} />
              </i>
            ))}
          </div>
          <div className="mission">
            <span className="tag">
              <Icon name={preview ? 'table' : 'play'} />
              {preview ? (stop === 1 ? t.planned : copy.preview) : t.available}
            </span>
            <h3>{[t.stop1, t.prompt, t.stop3][stop]}</h3>
            <p>
              {preview
                ? [copy.jump, copy.planned, copy.dance][stop]
                : [t.story1, t.story2, t.story3][stop]}
            </p>
            {preview && stop !== 1 ? (
              <a className="forward" href="#demo">
                {copy.try}
                <Icon name="next" />
              </a>
            ) : stop === 0 ? (
              <button className="forward" onClick={play}>
                {t.cta}
                <Icon name="next" />
              </button>
            ) : (
              <a className="forward" href={stop === 1 ? '#family' : '#demo'}>
                {stop === 1 ? t.playCups : t.arHeading}
                <Icon name="next" />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

import { useEffect, useRef, useState } from 'react'
import type { Locale } from '../content'
import { Icon } from './art'
import './hiding-place.css'

const copy = {
  en: {
    sample: 'Illustration of a planned lesson',
    scene: 'Setting',
    island: 'Island',
    table: 'AR simulation',
    word: 'Where does the leaf go?',
    in: 'The leaf is inside the box.',
    on: 'The leaf is on the lid.',
    hint: 'Sentence clue',
    camera: 'Illustrated table · No camera',
    guide: 'Family practice',
    skills: [
      [
        'Listening',
        'Say “Put it in the box.” Let your child point to the hiding place before you move the leaf.',
      ],
      ['Speaking', 'Offer a choice. “In or on?” Accept a gesture, one word or “On the box!”'],
      ['Reading', 'Read the clue aloud together. Which word changes?'],
      ['Grammar', 'Switch from “in” to “on”. Where is the leaf now?'],
      ['Lessons', 'Try “Put it in the box” with a real box and a paper leaf.'],
      ['Interaction', 'Switch roles. Your child tells you where to put the leaf.'],
    ],
  },
  'pt-BR': {
    sample: 'Exemplo de uma lição planejada',
    scene: 'Cenário',
    island: 'Ilha',
    table: 'Simulação de RA',
    word: 'Onde vai a folha?',
    in: 'A folha está dentro da caixa.',
    on: 'A folha está em cima da tampa.',
    hint: 'Pista escrita',
    camera: 'Mesa ilustrada · Sem câmera',
    guide: 'Prática em família',
    skills: [
      [
        'Escuta',
        'Diga “Put it in the box.” Antes de mover a folha, espere a criança apontar o esconderijo.',
      ],
      ['Fala', 'Pergunte “In or on?” Vale responder com um gesto, uma palavra ou “On the box!”'],
      ['Leitura', 'Leia a pista em voz alta. Qual palavra muda?'],
      ['Gramática', 'Troque “in” por “on”. Onde a folha foi parar?'],
      ['Lições', 'Brinquem de “Put it in the box” com uma caixa e uma folha de papel.'],
      ['Interação', 'Troquem de papel. A criança indica onde você deve colocar a folha.'],
    ],
  },
  es: {
    sample: 'Ejemplo de una lección prevista',
    scene: 'Escenario',
    island: 'Isla',
    table: 'Simulación de RA',
    word: '¿Dónde va la hoja?',
    in: 'La hoja está dentro de la caja.',
    on: 'La hoja está sobre la tapa.',
    hint: 'Pista escrita',
    camera: 'Mesa ilustrada · Sin cámara',
    guide: 'Práctica en familia',
    skills: [
      [
        'Escucha',
        'Di “Put it in the box.” Antes de mover la hoja, espera a que tu peque señale el escondite.',
      ],
      ['Habla', 'Pregunta “In or on?” Vale responder con un gesto, una palabra o “On the box!”'],
      ['Lectura', 'Lee la pista en voz alta. ¿Qué palabra cambia?'],
      ['Gramática', 'Cambia “in” por “on”. ¿Dónde está la hoja ahora?'],
      ['Lecciones', 'Jueguen a “Put it in the box” con una caja y una hoja de papel.'],
      ['Interacción', 'Intercambien los papeles. Tu peque te indica dónde poner la hoja.'],
    ],
  },
}

type Position = 'in' | 'on'
type Scene = ReturnType<typeof import('../scene/hiding-place').makeHidingPlace>

function Box({ position }: { position: Position }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const toy = useRef<Scene>(undefined)
  const latest = useRef(position)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    latest.current = position
    toy.current?.show(position)
  }, [position])
  useEffect(() => {
    const node = canvas.current!
    let active = true
    function fallback() {
      setReady(false)
      toy.current?.dispose()
      toy.current = undefined
    }
    node.addEventListener('webglcontextlost', fallback)
    import('../scene/hiding-place')
      .then(({ makeHidingPlace }) => {
        if (!active) return
        toy.current = makeHidingPlace(node)
        toy.current?.show(latest.current, true)
        setReady(!!toy.current)
      })
      .catch(() => {
        if (active) fallback()
      })
    return () => {
      active = false
      node.removeEventListener('webglcontextlost', fallback)
      toy.current?.dispose()
      toy.current = undefined
    }
  }, [])
  return (
    <>
      <canvas ref={canvas} className="hiding-canvas" style={{ opacity: ready ? 1 : 0 }} />
      {!ready && (
        <svg
          className="hiding-picture"
          viewBox="0 0 280 175"
          fill="none"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path fill="#d78032" d="M72 92h136l-8 51q-1 8-10 8H90q-9 0-10-8Z" />
          <path fill="#ffcd55" d="M73 94h134l-9 45q-1 7-10 7H92q-9 0-10-7Z" />
          {position === 'in' ? (
            <>
              <path
                d="M89 68 75 31Q73 26 80 26H200Q207 26 205 31L191 68Z"
                fill="#9961f5"
                stroke="#6639c9"
                strokeWidth="5"
              />
              <path d="M75 94 91 67H189L205 94Z" fill="#914825" stroke="#ffda84" strokeWidth="8" />
            </>
          ) : (
            <>
              <path d="M70 86 86 60H194L210 86V100Q210 105 204 105H76Q70 105 70 99Z" fill="#6433cc" />
              <path d="M70 86 86 60H194L210 86Z" fill="#a680fc" />
              <ellipse cx="141" cy="74" rx="40" ry="6" fill="#7447d8" />
            </>
          )}
          <g transform={position === 'in' ? 'translate(0 24)' : 'translate(0 -9)'}>
            <path
              d="M104 76C104 40 136 21 174 31C172 65 145 90 104 76Z"
              fill="#62d433"
              stroke="#1c913c"
              strokeWidth="4"
            />
            <path d="M104 76Q146 85 174 31Q129 48 104 76Z" fill="#29b857" />
            <path
              d="M92 82Q126 62 162 39M119 65L121 46M132 57L150 60"
              stroke="#146b41"
              strokeWidth="4"
            />
          </g>
          {position === 'in' && (
            <>
              <path d="M76 94H204L201 110H79Z" fill="#ffcd55" />
              <path d="M76 95H204" stroke="#ffe196" strokeWidth="7" />
            </>
          )}
          <path
            d="M140 107L146 117 158 119 149 128 151 139 140 134 129 139 131 128 122 119 134 117Z"
            fill="#ffb210"
            stroke="#fff5d6"
            strokeWidth="4"
          />
        </svg>
      )}
    </>
  )
}

const skillIcons = [
  <svg key="listen" className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 10a7 7 0 1 1 12 5c-2 2-2 6-6 6a4 4 0 0 1-4-4M9 10a3 3 0 1 1 5 2l-2 2" />
  </svg>,
  <Icon key="speak" name="heart" />,
  <Icon key="read" name="book" />,
  <Icon key="grammar" name="help" />,
  <Icon key="lesson" name="map" />,
  <Icon key="swap" name="replay" />,
]

function Where({ position }: { position: Position }) {
  return (
    <svg width="34" height="30" viewBox="0 0 34 30" aria-hidden="true" fill="none">
      <path d="M4 16L8 10H26L30 16V26H4Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      {position === 'on' && <path d="M4 16H30" stroke="currentColor" strokeWidth="2" />}
      <g transform={position === 'in' ? 'translate(0 10)' : undefined}>
        <path d="M11 10Q11 1 23 2Q23 11 11 10" fill="#8ae776" stroke="currentColor" strokeWidth="1.5" />
        <path d="M9 12L20 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </g>
    </svg>
  )
}

export function HidingPlace({ locale }: { locale: Locale }) {
  const t = copy[locale]
  const [scene, setScene] = useState<'island' | 'table'>('island')
  const [word, setWord] = useState<Position>('in')
  const [clue, setClue] = useState(false)
  const [skill, setSkill] = useState(0)
  return (
    <section id="hiding-place" aria-label={t.sample} data-position={word} data-setting={scene}>
      <div className="hiding-stage">
        <div className="hiding-label">{t.sample}</div>
        <div className="hiding-switch" role="group" aria-label={t.scene}>
          {(['island', 'table'] as const).map((s) => (
            <button
              key={s}
              type="button"
              data-scene={s}
              aria-pressed={scene === s}
              onClick={() => setScene(s)}
            >
              <Icon name={s === 'table' ? 'table' : 'map'} />
              {t[s]}
            </button>
          ))}
        </div>
        <div className="hiding-landscape" aria-hidden="true">
          <svg className="hiding-setting" viewBox="0 0 440 228" preserveAspectRatio="xMidYMid slice">
            {scene === 'island' ? (
              <>
                <g fill="white" opacity=".82">
                  <path d="M30 62a16 16 0 0 1 15-16 22 22 0 0 1 44-1 15 15 0 0 1 20 17Z" />
                  <path d="M298 45a16 16 0 0 1 17-11 19 19 0 0 1 37 1 12 12 0 0 1 18 10Z" />
                </g>
                <path d="M0 144Q78 68 155 128T316 122Q390 60 440 128V228H0Z" fill="#68cbab" />
                <path d="M0 150Q45 111 160 147T327 138T440 149V228H0Z" fill="#c7ed7e" />
                <path d="M0 187Q220 133 440 186V228H0Z" fill="#96d464" />
                {[25, 88, 344, 386].map((x, i) => (
                  <g key={x} transform={'translate(' + x + ' ' + (i % 2 ? 196 : 167) + ')'}>
                    <path d="M0 17Q-14-4-17 11Q-16 17 0 17Q15-8 18 9Q16 18 0 17" fill="#3baf69" />
                    <path
                      d="M0-5C-9-19-15-2-6 1C-19 7-7 18 0 7C10 19 18 3 7 0C19-10 4-15 0-5"
                      fill={i % 2 ? '#fffaf0' : '#ff8191'}
                    />
                    <circle r="5" fill="#ffbe21" />
                  </g>
                ))}
              </>
            ) : (
              <>
                <path d="M0 0h440v228H0Z" fill="#ffecce" />
                <path d="M0 76H440V228H0Z" fill="#efb575" />
                <path
                  d="M0 123H440M0 195H440M70 76L28 228M371 76L422 228M200 76L204 228"
                  stroke="#d99960"
                  strokeWidth="3"
                />
                <path
                  d="M74 57V27H106M334 27H366V57M366 170V200H334M106 200H74V170"
                  fill="none"
                  stroke="white"
                  strokeLinecap="round"
                  strokeWidth="6"
                />
              </>
            )}
            <path
              d="M86 108V90M77 99H95M328 95V85M323 90H333"
              stroke="#fff9cd"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>
          <Box position={word} />
        </div>
        <div className="hiding-prompt">{scene === 'table' ? t.camera : t.word}</div>
        <div className="hiding-words" role="group" aria-label={t.word}>
          {(['in', 'on'] as const).map((w) => (
            <button
              key={w}
              type="button"
              data-word={w}
              lang="en"
              className="toy"
              aria-pressed={word === w}
              onClick={() => setWord(w)}
            >
              <Where position={w} />
              {w}
              {word === w && <Icon name="check" />}
            </button>
          ))}
        </div>
        <div className="hiding-feedback" role="status" aria-atomic="true">
          <span>{t[word]}</span>
          <div id="hiding-sentence" lang="en" className="toy" hidden={!clue}>
            Put it <b>{word}</b> the box.
          </div>
        </div>
        <button
          type="button"
          className="hiding-clue"
          aria-expanded={clue}
          aria-controls="hiding-sentence"
          onClick={() => setClue(!clue)}
        >
          <Icon name="book" />
          {t.hint}
          <Icon name="down" />
        </button>
      </div>
      <div className="hiding-guide">
        <h3>{t.guide}</h3>
        <div className="hiding-skills" role="group" aria-label={t.guide}>
          {t.skills.map(([name], i) => (
            <button
              key={name}
              type="button"
              aria-controls="hiding-tip"
              aria-pressed={i === skill}
              onClick={() => setSkill(i)}
            >
              {skillIcons[i]}
              {name}
            </button>
          ))}
        </div>
        <div id="hiding-tip" aria-live="polite">
          {t.skills[skill][1].split(/(“[^”]+”)/).map((s, i) =>
            i % 2 ? (
              <b key={i} lang="en">
                {s}
              </b>
            ) : (
              s
            ),
          )}
        </div>
      </div>
    </section>
  )
}

import { useRef, useState } from 'react'
import { asset, copies, type Locale } from '../content'
import type { Sound } from './sound'
import { Icon } from './art'
import './two-cups.css'

const instructions = {
  'pt-BR': {
    serve: 'Toque no copo que o filhote pediu.',
    hint: {
      water: 'Water é água. Vamos procurar o copo com bolhinhas?',
      juice: 'Juice é suco. Onde está o copo com a laranja?',
    },
    served: 'O filhote agradeceu! Agora você vai perguntar e a criança vai escolher.',
    choose: 'Pergunte o que a criança quer beber. Ela pode apontar, tocar ou falar.',
    finish: 'Sirva o copo de faz de conta e diga “Here you are!”',
    swap: 'Trocar de papel',
    replay: 'Brincar de novo',
    listen: 'Ouvir em inglês',
    drinks: { water: 'Água', juice: 'Suco' },
  },
  en: {
    serve: 'Tap the drink the little dinosaur asked for.',
    hint: {
      water: 'Can you spot the bubbles in the water?',
      juice: 'Which cup has an orange slice on the rim?',
    },
    served: 'The dinosaur said thank you! Now you ask and your child chooses.',
    choose: 'Ask your child what they’d like to drink. They can point, tap or say it.',
    finish: 'Hand your child the pretend cup and say “Here you are!”',
    swap: 'Switch roles',
    replay: 'Play again',
    listen: 'Listen in English',
    drinks: { water: 'Water', juice: 'Juice' },
  },
  es: {
    serve: 'Toca el vaso que pidió el dinosaurio.',
    hint: {
      water: 'Water significa agua. ¿Dónde están las burbujas?',
      juice: 'Juice significa zumo. ¿Dónde está el vaso con la naranja?',
    },
    served: '¡El dinosaurio te dio las gracias! Ahora tú preguntas y tu peque elige.',
    choose: 'Pregunta qué quiere beber. Tu peque puede señalar, tocar o decirlo.',
    finish: 'Ofrécele el vaso imaginario y di “Here you are!”',
    swap: 'Cambiar de turno',
    replay: 'Volver a jugar',
    listen: 'Escuchar en inglés',
    drinks: { water: 'Agua', juice: 'Zumo' },
  },
}

type Drink = 'water' | 'juice'
const names = { water: 'Water', juice: 'Juice' }

function Cup({ drink }: { drink: Drink }) {
  const water = drink === 'water'
  return (
    <svg className="picnic-cup" viewBox="0 0 108 108" aria-hidden="true">
      <ellipse cx="53" cy="99" rx="37" ry="5" fill="#39217125" />
      <path d="M20 26h66l-7 62q-1 12-25 12T28 88z" fill="#ebfbff" stroke="#74a9ce" strokeWidth="3" />
      <path
        d="M48 69L36 12 18 7"
        fill="none"
        stroke={water ? '#8256ed' : '#ee4760'}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="8"
      />
      <path d="M25 9l7 2m6 8 1 6" stroke="white" strokeWidth="8" />
      <path d="M26 45q25-11 55 0l-6 42q-1 8-22 8T32 87z" fill={water ? '#28bafa' : '#ff970f'} />
      <ellipse cx="53.5" cy="45" rx="27.5" ry="6.5" fill={water ? '#8aefff' : '#ffdd49'} />
      <path d="M23 26h61" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
      <path d="M31 36l6 43" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".6" />
      {water ? (
        <g fill="#97efff" stroke="#edffff" strokeWidth="2">
          <circle cx="52" cy="73" r="6" />
          <circle cx="65" cy="60" r="4" />
          <circle cx="49" cy="56" r="2.5" />
          <circle cx="64" cy="84" r="2" />
        </g>
      ) : (
        <g>
          <circle cx="81" cy="30" r="20" fill="#ff970f" />
          <circle cx="81" cy="30" r="16" fill="#ffd54e" stroke="#fff5cd" strokeWidth="3" />
          <path d="M81 15v30M66 30h30M70 19l22 22m0-22L70 41" stroke="#fff5cd" strokeWidth="2.5" />
          <path d="M81 11Q68 15 61 3Q77-1 81 11" fill="#238558" />
        </g>
      )}
    </svg>
  )
}

type Turn = 'serve' | 'served' | 'choose' | 'finish'

export function TwoCups({
  locale,
  sound,
  titleId = 'picnic-title',
  onDone,
}: {
  locale: Locale
  sound: Sound
  titleId?: string
  onDone?: () => void
}) {
  const t = instructions[locale]
  const [round, setRound] = useState(0)
  const [turn, setTurn] = useState<Turn>('serve')
  const [hint, showHint] = useState(false)
  const [choice, select] = useState<Drink>('water')
  const speaker = useRef<HTMLButtonElement>(null)
  // Vary the request and cup position independently across replays.
  const order: Drink = round % 2 ? 'juice' : 'water'
  const cups: Drink[] = round % 4 < 2 ? ['water', 'juice'] : ['juice', 'water']
  const drink = turn === 'finish' ? choice : order
  const line =
    turn === 'choose'
      ? 'What would you like?'
      : names[drink] + (turn === 'served' ? '! Thank you!' : ', please.')
  const cue =
    turn === 'choose'
      ? 'which-drink'
      : turn === 'served'
        ? (`${drink}-thanks` as const)
        : (`${drink}-please` as const)

  function next(step: Turn) {
    sound.stopWord()
    showHint(false)
    setTurn(step)
    speaker.current?.focus({ preventScroll: true })
  }
  function pick(value: Drink) {
    if (turn === 'serve') {
      if (value !== order) return showHint(true)
      next('served')
    } else {
      select(value)
      next('finish')
      onDone?.()
    }
  }
  function listen(clip: Parameters<Sound['say']>[0]) {
    sound.mute(false)
    sound.say(clip)
  }

  return (
    <div className="picnic" role="group" aria-labelledby={titleId} data-turn={turn}>
      <div className="picnic-scene" style={{ backgroundImage: `url("${asset('set.webp')}")` }}>
        <div className="picnic-friends">
          <img src={asset('buddies.webp')} alt="" loading="lazy" width="900" height="900" />
          {turn === 'served' && <Cup drink={order} />}
        </div>
        <button
          type="button"
          className="picnic-speech toy"
          ref={speaker}
          onClick={() => listen(cue)}
          aria-label={t.listen + ' · ' + line}
        >
          <Icon name="volume" />
          <span lang="en">{line}</span>
        </button>
      </div>
      <div className="picnic-table">
        {turn === 'serve' || turn === 'choose' ? (
          cups.map((value) => (
            <button
              key={value}
              type="button"
              className="picnic-choice toy"
              onClick={() => pick(value)}
              aria-label={locale === 'en' ? names[value] : names[value] + ' · ' + t.drinks[value]}
            >
              <Cup drink={value} />
              <span lang="en">{names[value]}</span>
            </button>
          ))
        ) : (
          <>
            <Cup drink={drink} />
            <button
              type="button"
              className="picnic-next toy"
              onClick={() => {
                if (turn === 'served') next('choose')
                else {
                  setRound(round + 1)
                  next('serve')
                }
              }}
            >
              <Icon name={turn === 'served' ? 'next' : 'replay'} />
              {turn === 'served' ? t.swap : t.replay}
            </button>
          </>
        )}
      </div>
      <div className="picnic-guide" role="status" aria-atomic="true">
        <span className="picnic-reader" lang="en">
          {line}{' '}
        </span>
        {hint ? t.hint[order] : t[turn]}
      </div>
      {turn === 'finish' && (
        <button className="picnic-phrase" type="button" onClick={() => listen(`ask-${choice}`)}>
          <span>{copies[locale].nextTime}</span>
          <strong lang="en">
            <Icon name="volume" /> Can I have some {choice}, please?
          </strong>
        </button>
      )}
    </div>
  )
}

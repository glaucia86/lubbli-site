import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { activityUrl, asset, copies, hasAudioAsset, type Locale } from '../content'
import type { PicnicLine, Sound } from './sound'
import { Icon } from './art'
import { Banana, Basket } from './picnic-art'
import { TopicArt } from './topic-art'
import './fruit-basket.css'

const labels = {
  'pt-BR': {
    preview: 'Prévia da aventura 04',
    hear: 'Ouvir a frase',
    listenAudio: 'Toque no balão para ouvir o pedido. A criança escolhe a fruta.',
    listen: 'Leia o pedido em inglês e deixe a criança escolher a fruta.',
    hint: 'Procure a fruta vermelha e redonda.',
    ready: 'A maçã chegou à cesta! Agora a criança pode fazer o pedido.',
    choose: 'Agora é a sua vez. Aponte para a fruta ou faça o pedido em inglês.',
    give: 'É a vez do adulto. Entregue a fruta e diga',
    done: 'Vocês trocaram de papel! Veja como repetir a brincadeira no próximo lanche.',
    next: 'Continuar o piquenique',
    deliver: { apple: 'Entregar a maçã', banana: 'Entregar a banana' },
    repeat: 'Brincar de novo',
    hub: 'Ver no Parent Hub',
    basket: [
      'Cesta vazia',
      'Uma maçã na cesta',
      'Duas maçãs na cesta',
      'Uma maçã e uma banana na cesta',
    ],
    turns: ['O pedido do filhote', 'Que fruta você quer?', 'Hora de servir', 'Lanche servido!'],
  },
  en: {
    preview: 'Adventure 04 preview',
    hear: 'Hear the phrase',
    listenAudio: 'Tap the speech bubble to hear the request. Let your child pick the fruit.',
    listen: 'Read the request aloud and let your child pick the fruit.',
    hint: 'Look for the round, red fruit.',
    ready: 'The apple is in the basket! Now your child gets to ask for a fruit.',
    choose: 'Your turn! Point to a fruit or ask for it in English.',
    give: 'Grown-ups, hand over the fruit and say',
    done: 'You switched roles! See how to play again at snack time.',
    next: 'Continue the picnic',
    deliver: { apple: 'Give the apple', banana: 'Give the banana' },
    repeat: 'Play again',
    hub: 'See the Parent Hub',
    basket: [
      'Empty basket',
      'One apple in the basket',
      'Two apples in the basket',
      'An apple and a banana in the basket',
    ],
    turns: ['A hungry dinosaur', 'Which fruit would you like?', 'Time to serve', 'Snack time!'],
  },
  es: {
    preview: 'Avance de la aventura 04',
    hear: 'Escuchar la frase',
    listenAudio: 'Toca el globo para oír el pedido. Deja que tu peque elija la fruta.',
    listen: 'Lee el pedido en inglés y deja que tu peque elija la fruta.',
    hint: 'Busca la fruta roja y redonda.',
    ready: '¡La manzana está en la cesta! Ahora tu peque puede pedir una fruta.',
    choose: 'Te toca. Señala una fruta o pídela en inglés.',
    give: 'Le toca al adulto. Entrega la fruta y di',
    done: '¡Cambiaron de papel! Descubran cómo volver a jugar en la merienda.',
    next: 'Continuar el pícnic',
    deliver: { apple: 'Entregar la manzana', banana: 'Entregar la banana' },
    repeat: 'Volver a jugar',
    hub: 'Ver el Parent Hub',
    basket: [
      'Cesta vacía',
      'Una manzana en la cesta',
      'Dos manzanas en la cesta',
      'Una manzana y una banana en la cesta',
    ],
    turns: ['El pedido del dinosaurio', '¿Qué fruta quieres?', 'Hora de servir', '¡Merienda lista!'],
  },
}

type Fruit = 'apple' | 'banana'
type Turn = { stage: 'listen' | 'hint' | 'ready' | 'choose' } | { stage: 'give' | 'done'; fruit: Fruit }
type Props = { locale: Locale; sound: Sound; onHub?: () => void; continued?: boolean }
const speech: Record<PicnicLine, string> = {
  'apple-please': 'Apple, please!',
  'banana-please': 'Banana, please!',
  'which-fruit': 'Apple or banana?',
  'fruit-thanks': 'Thank you!',
}

function Piece({ fruit }: { fruit: Fruit }) {
  return fruit === 'apple' ? <TopicArt topic="food" /> : <Banana />
}

// The normal, shareable link always starts at the beginning. Only an intentional
// same-tab continuation uses the transient destination, consumed on arrival.
export const continuePicnic = '#continue-picnic'
function carryBasket(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  const url = new URL(event.currentTarget.href)
  url.hash = continuePicnic
  location.assign(url)
}

export function FruitBasket({ locale, sound, onHub, continued }: Props) {
  const t = labels[locale]
  const [turn, setTurn] = useState<Turn>({ stage: continued ? 'choose' : 'listen' })
  const prompt = useRef<HTMLDivElement>(null)
  const focusAfterTurn = useRef(false)
  const [unavailable, setUnavailable] = useState<PicnicLine[]>([])
  const { stage } = turn
  const first = stage === 'listen' || stage === 'hint'
  const picking = first || stage === 'choose'
  const request = 'fruit' in turn ? turn.fruit : 'apple'
  const line: PicnicLine =
    first || stage === 'give' ? `${request}-please` : stage === 'choose' ? 'which-fruit' : 'fruit-thanks'
  const phrase = speech[line]
  const playable = hasAudioAsset(line + '.wav') && !unavailable.includes(line)
  const bubble = (
    <>
      {(first || stage === 'give') && <Piece fruit={request} />}
      {phrase}
    </>
  )
  const basket: Fruit[] = first ? [] : stage === 'done' ? ['apple', request] : ['apple']
  const contents = stage === 'done' ? t.basket[request === 'banana' ? 3 : 2] : t.basket[basket.length]
  const heading = t.turns[first ? 0 : stage === 'give' ? 2 : stage === 'done' ? 3 : 1]
  const titleId = onHub ? 'family-heading' : 'words-title'

  useLayoutEffect(() => {
    if (!focusAfterTurn.current) return
    focusAfterTurn.current = false
    prompt.current?.focus({ preventScroll: true })
  }, [turn])

  function move(next: Turn) {
    focusAfterTurn.current = true
    sound.stopWord()
    setTurn(next)
  }

  function pick(fruit: Fruit) {
    if (first) move({ stage: fruit === 'banana' ? 'hint' : onHub ? 'choose' : 'ready' })
    else move({ stage: 'give', fruit })
  }

  return (
    <section className="fruit-section" id={onHub ? 'fruit-basket' : 'words'} aria-labelledby={titleId}>
      <div className="fruit-heading">
        <span className="toy">
          <Icon name="star" />
          {t.preview}
        </span>
        <h2 id={titleId}>{copies[locale].words}</h2>
      </div>
      <div
        className="fruit-game"
        data-stage={stage}
        data-basket={basket.join(',')}
        onClickCapture={(event) => {
          // A double click must not choose the next turn or follow a newly shown link.
          if (event.detail > 1) {
            event.preventDefault()
            event.stopPropagation()
          }
        }}
      >
        <div className="fruit-scene">
          <img
            className="fruit-field"
            src={asset('set.webp')}
            width="1586"
            height="992"
            alt=""
            loading="lazy"
          />
          {playable ? (
            <button
              type="button"
              className="fruit-say toy"
              aria-label={t.hear + ' · ' + phrase}
              onClick={async () => {
                if ((await sound.say(line)) === false) setUnavailable((prev) => [...prev, line])
              }}
            >
              <Icon name="volume" />
              <span lang="en">{bubble}</span>
            </button>
          ) : (
            <div className="fruit-say toy" lang="en" aria-hidden="true">
              {bubble}
            </div>
          )}
          <img
            className="fruit-friends"
            src={asset('buddies.webp')}
            width="900"
            height="900"
            alt=""
            loading="lazy"
          />
          <div className="fruit-cloth" />
          <div className="fruit-hamper" aria-hidden="true">
            {basket.map((fruit, i) => (
              <span key={i}>
                <Piece fruit={fruit} />
              </span>
            ))}
            <Basket />
          </div>
        </div>
        <div className="fruit-panel">
          <div ref={prompt} tabIndex={-1} className="fruit-prompt" aria-live="polite" aria-atomic="true">
            <span className="fruit-sr" lang="en">
              {phrase}
            </span>
            <span className="fruit-sr">{contents}</span>
            <h3>{heading}</h3>
            <p>
              {stage === 'listen' && playable ? t.listenAudio : t[stage]}
              {stage === 'give' && (
                <>
                  {' '}
                  <strong lang="en">“Here you are!”</strong>
                </>
              )}
            </p>
          </div>
          {picking && (
            <div className="fruit-options">
              {(['apple', 'banana'] as const).map((fruit) => (
                <button
                  type="button"
                  className="toy"
                  lang="en"
                  data-fruit={fruit}
                  key={fruit}
                  onClick={() => pick(fruit)}
                >
                  <Piece fruit={fruit} />
                  {fruit === 'apple' ? 'Apple' : 'Banana'}
                </button>
              ))}
            </div>
          )}
          {stage === 'ready' && (
            <a
              className="btn fruit-continue"
              href={activityUrl(locale) + '#family-heading'}
              onClick={carryBasket}
            >
              {t.next} <Icon name="next" />
            </a>
          )}
          {stage === 'give' && (
            <button
              className="btn fruit-give"
              type="button"
              onClick={() => move({ stage: 'done', fruit: request })}
            >
              <Piece fruit={request} />
              {t.deliver[request]}
            </button>
          )}
          {stage === 'done' && (
            <div className="fruit-end">
              <a href="#parent-hub" className="btn fruit-hub" onClick={onHub}>
                {t.hub}
                <Icon name="next" />
              </a>
              <button
                type="button"
                className="fruit-repeat toy"
                onClick={() => move({ stage: 'listen' })}
              >
                <Icon name="replay" />
                {t.repeat}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

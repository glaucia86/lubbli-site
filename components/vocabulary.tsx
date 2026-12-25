import { useState } from 'react'
import { activityUrl, type Locale } from '../content'
import { Icon } from './art'
import { TopicArt } from './topic-art'
import { topics } from './topic-copy'
import './vocabulary.css'

type Topic = keyof typeof topics
const clues = {
  animals: ['Look for the puppy.', 'Procure o cachorrinho.', 'Busca al perrito.'],
  family: [
    'Look for two faces and a heart.',
    'Procure dois rostos e um coração.',
    'Busca dos caras y un corazón.',
  ],
  food: ['Find the apple.', 'Procure a maçã.', 'Busca la manzana.'],
  colors: ['Find the paint palette.', 'Procure a paleta de tintas.', 'Busca la paleta de pintura.'],
  home: ['Look for the roof.', 'Procure o telhado.', 'Busca el tejado.'],
  actions: [
    'Look for the moving shoe.',
    'Procure o tênis em movimento.',
    'Busca la zapatilla en movimiento.',
  ],
}
const choices: Topic[] = ['animals', 'family', 'food', 'colors', 'home', 'actions']
const language = { en: 0, 'pt-BR': 1, es: 2 } as const
const copy = {
  en: {
    title: 'Extra word games for families',
    intro:
      'These six topics are for playing together on this website. Pick a word and try the sentence with your child.',
    topics: 'Topics',
    words: 'Example words',
    together: 'Try it together',
    game: 'Play the word game',
    invite: 'Read the English word aloud. Let your child choose the picture that matches its group.',
    right: 'You found it!',
    next: 'Next word',
    actions: 'Act it out together',
    sounds: 'Play with sound',
  },
  'pt-BR': {
    title: 'Mais palavras para brincar em família',
    intro:
      'Estes seis temas são atividades extras do site. Escolha uma palavra e experimente a frase com a criança.',
    topics: 'Temas',
    words: 'Exemplos de palavras',
    together: 'Para brincar juntos',
    game: 'Jogar com as palavras',
    invite:
      'Leia a palavra em inglês em voz alta. Deixe a criança tocar no desenho do grupo a que ela pertence.',
    right: 'Acertou!',
    next: 'Próxima palavra',
    actions: 'Hora de se mexer',
    sounds: 'Brincar com som',
  },
  es: {
    title: 'Más palabras para jugar en familia',
    intro:
      'Estos seis temas son juegos extra de la web. Elige una palabra y prueba la frase con tu peque.',
    topics: 'Temas',
    words: 'Palabras de ejemplo',
    together: 'Para jugar juntos',
    game: 'Jugar con las palabras',
    invite:
      'Lee la palabra en inglés en voz alta. Deja que tu peque toque el dibujo del grupo al que pertenece.',
    right: '¡Lo encontraste!',
    next: 'Otra palabra',
    actions: 'A movernos juntos',
    sounds: 'Jugar con sonido',
  },
}

function TopicButtons({
  locale,
  active,
  onPick,
}: {
  locale: Locale
  active?: Topic
  onPick: (topic: Topic) => void
}) {
  return (
    <div className="topic-list" role="group" aria-label={copy[locale].topics}>
      {choices.map((key) => (
        <button
          type="button"
          key={key}
          className="toy"
          aria-pressed={active === key}
          onClick={() => onPick(key)}
        >
          <TopicArt topic={key} />
          {topics[key].label[language[locale]]}
        </button>
      ))}
    </div>
  )
}

function Example({ locale, topic, index }: { locale: Locale; topic: Topic; index: number }) {
  const lang = language[locale]
  const entry = topics[topic].words[index]
  const phrase = entry[3]
  const start = phrase.toLowerCase().indexOf(entry[0])
  return (
    <div className="example-line">
      <strong className="toy" lang="en">
        {start < 0 ? (
          phrase
        ) : (
          <>
            {phrase.slice(0, start)}
            <mark>{phrase.slice(start, start + entry[0].length)}</mark>
            {phrase.slice(start + entry[0].length)}
          </>
        )}
      </strong>
      {lang !== 0 && <p>{entry[lang + 3]}</p>}
    </div>
  )
}

export function Vocabulary({ locale }: { locale: Locale }) {
  const [topic, setTopic] = useState<Topic>('food')
  const [index, setIndex] = useState(0)
  const t = copy[locale]
  const lang = language[locale]
  const group = topics[topic]
  return (
    <section id="words" className="vocabulary" aria-labelledby="words-title">
      <div className="wrap">
        <h2 id="words-title">{t.title}</h2>
        <p>{t.intro}</p>
        <TopicButtons
          locale={locale}
          active={topic}
          onPick={(key) => {
            setTopic(key)
            setIndex(0)
          }}
        />
        <div className="word-page">
          <div className="word-buttons" role="group" aria-label={t.words}>
            {group.words.map(([word], i) => (
              <button
                className="toy"
                type="button"
                lang="en"
                key={word}
                aria-pressed={index === i}
                aria-controls="word-phrase"
                onClick={() => setIndex(i)}
              >
                {word}
              </button>
            ))}
          </div>
          <div className="word-example" id="word-phrase" aria-live="polite" aria-atomic="true">
            <Example locale={locale} topic={topic} index={index} />
            <div className="word-tip">
              <h3>
                <Icon name="heart" />
                {t.together}
              </h3>
              <p>{group.prompt[lang]}</p>
            </div>
          </div>
        </div>
        <a className="forward" href={activityUrl(locale)}>
          {t.game} <Icon name="next" />
        </a>
      </div>
    </section>
  )
}

export function WordGame({ locale }: { locale: Locale }) {
  const [round, setRound] = useState(0)
  const [picked, setPicked] = useState<Topic>()
  const t = copy[locale]
  const lang = language[locale]
  const topic = choices[(round + Math.floor(round / choices.length)) % choices.length]
  const index = Math.floor(round / choices.length)
  const entry = topics[topic].words[index]
  const right = picked === topic
  return (
    <div className="topic-game">
      <p>{t.invite}</p>
      <div className="game-paper">
        <div className="word-prompt" aria-live="polite" aria-atomic="true">
          <strong className="toy" lang="en">
            {entry[0]}
          </strong>
          {lang !== 0 && <span>{entry[lang]}</span>}
        </div>
        <TopicButtons locale={locale} active={picked} onPick={setPicked} />
        <div className="word-feedback" data-solved={right}>
          <div aria-live="polite" aria-atomic="true">
            {picked && (
              <span className="toy">
                <Icon name={right ? 'star' : 'help'} />{' '}
                {right ? t.right + ' ' + topics[topic].label[lang] : clues[topic][lang]}
              </span>
            )}
            <Example locale={locale} topic={topic} index={index} />
          </div>
          <button
            type="button"
            className="toy"
            onClick={() => {
              setPicked(undefined)
              setRound((round + 1) % (choices.length * topics.food.words.length))
            }}
          >
            {t.next}
            <Icon name="next" />
          </button>
        </div>
      </div>
      <a href="#actions" className="forward">
        <Icon name="volume" />
        {t.sounds}
        <Icon name="arrow" />
      </a>
    </div>
  )
}

export function ActionsHeading({ locale }: { locale: Locale }) {
  return <h2 id="actions">{copy[locale].actions}</h2>
}

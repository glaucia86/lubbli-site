import { useState } from 'react'
import { asset, copies, type Locale } from '../content'
import { Icon } from './art'
import { chapters } from './lessons'
import { TopicArt } from './topic-art'
import './learning-path.css'

const copy = {
  en: {
    island: 'English on the island',
    title: 'What will my child learn?',
    intro:
      'The first 12 adventures follow a little dinosaur from hatching to a party. Pick a chapter and an adventure to see what your child might say.',
    phases: 'Chapters',
    lessons: 'Adventures',
    adventure: 'Adventure',
    formats: ['First words', 'Putting words together', 'Conversation'],
    note: 'Your child can point, tap or speak. The examples change with what they already know in each situation.',
    pilot: 'Planned for the first family pilot',
    pilotText:
      'Adventures 01, 02, 03 and 07, plus a short visit inspired by 12. The full island party comes later.',
    demo: 'Try the movement preview',
    tag: 'In development',
  },
  'pt-BR': {
    island: 'Inglês na ilha',
    title: 'O que a criança vai aprender?',
    intro:
      'As 12 aventuras do primeiro ciclo vão do nascimento do filhote à festa da ilha. Escolha uma parte e uma aventura para conhecer as falas.',
    phases: 'Partes',
    lessons: 'Aventuras',
    adventure: 'Aventura',
    formats: ['Primeiras palavras', 'Combinações', 'Já conversa'],
    note: 'A criança pode apontar, tocar ou falar. As frases são exemplos e variam com o que ela já sabe em cada situação.',
    pilot: 'Previsão para o primeiro piloto com famílias',
    pilotText:
      'Aventuras 01, 02, 03 e 07, mais uma visita curta inspirada na 12. A festa completa vem depois.',
    demo: 'Experimentar os movimentos',
    tag: 'Em desenvolvimento',
  },
  es: {
    island: 'Inglés en la isla',
    title: '¿Qué aprenderá mi peque?',
    intro:
      'Las 12 aventuras del primer ciclo van desde el nacimiento del dinosaurio hasta la fiesta de la isla. Elige una parte y una aventura para descubrir las frases.',
    phases: 'Partes',
    lessons: 'Aventuras',
    adventure: 'Aventura',
    formats: ['Primeras palabras', 'Combinaciones', 'Conversación'],
    note: 'Tu peque puede señalar, tocar o hablar. Las frases son ejemplos y se adaptan a lo que ya sabe en cada situación.',
    pilot: 'Primer piloto previsto con familias',
    pilotText:
      'Aventuras 01, 02, 03 y 07, más una visita breve inspirada en la 12. La fiesta completa llegará después.',
    demo: 'Probar los movimientos',
    tag: 'En desarrollo',
  },
}

function ChapterPicture({ index }: { index: number }) {
  if (index === 1 || index === 3) return <TopicArt topic={index === 1 ? 'food' : 'colors'} />
  return (
    <img
      src={asset(index === 0 ? 'buddies.webp' : 'leap.webp')}
      width="900"
      height="900"
      loading="lazy"
      alt=""
    />
  )
}

export function LearningPath({ locale }: { locale: Locale }) {
  const t = copy[locale]
  const lang = { en: 0, 'pt-BR': 1, es: 2 }[locale]
  const [chapter, setChapter] = useState(0)
  const [selected, select] = useState(0)
  const current = chapters[chapter]
  const lesson = current.lessons[selected]
  const number = (index: number) => String(chapter * 3 + index + 1).padStart(2, '0')
  return (
    <section id="lessons" className="wrap learning-path" aria-labelledby="island-title">
      <p className="tag">
        <Icon name="book" />
        {t.island} · {t.tag}
      </p>
      <h2 id="island-title">{t.title}</h2>
      <p>{t.intro}</p>
      <div className="chapter-picker" role="group" aria-label={t.phases}>
        {chapters.map((item, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={chapter === i}
            aria-controls="island-book"
            className="toy"
            onClick={() => {
              setChapter(i)
              select(0)
            }}
          >
            <ChapterPicture index={i} />
            <span>{item.title[lang]}</span>
          </button>
        ))}
      </div>
      <div id="island-book">
        <div className="lesson-picker" role="group" aria-label={t.lessons}>
          {current.lessons.map((item, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={selected === i}
              aria-controls="island-lesson"
              onClick={() => select(i)}
            >
              <strong className="toy">{number(i)}</strong>
              <span>{item.title[lang]}</span>
            </button>
          ))}
        </div>
        <article id="island-lesson" aria-live="polite" aria-atomic="true">
          <div>
            <span className="lesson-number">
              {t.adventure} {number(selected)}
            </span>
            <h3 lang="en">{lesson.terms}</h3>
            <p>{lesson.scene[lang]}</p>
            {number(selected) === '03' && (
              <a href="#family" className="forward">
                {copies[locale].playCups}
                <Icon name="next" />
              </a>
            )}
            {number(selected) === '07' && (
              <a href="#demo" className="forward">
                {t.demo}
                <Icon name="next" />
              </a>
            )}
          </div>
          <dl key={number(selected)}>
            {lesson.examples.map((phrase, i) => (
              <div key={i}>
                <dt>{t.formats[i]}</dt>
                <dd lang="en" className="toy">
                  {phrase}
                </dd>
              </div>
            ))}
          </dl>
        </article>
        <p className="island-note">{t.note}</p>
      </div>
      <details>
        <summary>
          {t.pilot}
          <Icon name="down" />
        </summary>
        <p>{t.pilotText}</p>
      </details>
    </section>
  )
}

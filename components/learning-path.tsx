import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { HidingPlace } from './hiding-place'
import { activityUrl, asset, copies, type Locale } from '../content'
import { Icon } from './art'
import { chapters } from './lessons'
import { TopicArt } from './topic-art'
import './learning-path.css'

const copy = {
  en: {
    title: '12 English adventures',
    intro:
      'Four chapters introduce 22 words and expressions. Your child can listen, point, speak or read a clue.',
    open: 'See all 12 adventures',
    close: 'Hide the adventures',
    sample: 'Explore “in” and “on”',
    review: 'Review',
    phases: 'Chapters',
    lessons: 'Adventures',
    adventure: 'Adventure',
    formats: ['First words', 'Putting words together', 'Conversation'],
    note: 'The examples vary with what your child already knows in each situation.',
    pilot: 'Planned for the first family pilot',
    pilotText:
      'Adventures 01, 02, 03 and 07, plus a short visit inspired by 12. The full island party comes later.',
    demo: 'Try the movement preview',
    tag: 'In development',
  },
  'pt-BR': {
    title: '12 aventuras em inglês',
    intro:
      'Quatro capítulos apresentam 22 palavras e expressões. A criança pode ouvir, apontar, falar ou ler uma pista.',
    open: 'Ver as 12 aventuras',
    close: 'Recolher as aventuras',
    sample: 'Explorar “in” e “on”',
    review: 'Revisão',
    phases: 'Capítulos',
    lessons: 'Aventuras',
    adventure: 'Aventura',
    formats: ['Primeiras palavras', 'Combinações', 'Já conversa'],
    note: 'Os exemplos variam com o que a criança já sabe em cada situação.',
    pilot: 'Previsão para o primeiro piloto com famílias',
    pilotText:
      'Aventuras 01, 02, 03 e 07, mais uma visita curta inspirada na 12. A festa completa vem depois.',
    demo: 'Experimentar os movimentos',
    tag: 'Em desenvolvimento',
  },
  es: {
    title: '12 aventuras en inglés',
    intro:
      'Cuatro capítulos presentan 22 palabras y expresiones. Tu peque puede escuchar, señalar, hablar o leer una pista.',
    open: 'Ver las 12 aventuras',
    close: 'Ocultar las aventuras',
    sample: 'Explorar “in” y “on”',
    review: 'Repaso',
    phases: 'Capítulos',
    lessons: 'Aventuras',
    adventure: 'Aventura',
    formats: ['Primeras palabras', 'Combinaciones', 'Conversación'],
    note: 'Los ejemplos varían según lo que tu peque ya sabe en cada situación.',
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
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const reveal = () => {
      if (location.hash === '#lessons') setOpen(true)
    }
    const click = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest('a[href="#lessons"]')) setOpen(true)
    }
    reveal()
    document.addEventListener('click', click)
    window.addEventListener('hashchange', reveal)
    return () => {
      document.removeEventListener('click', click)
      window.removeEventListener('hashchange', reveal)
    }
  }, [])
  const [chapter, setChapter] = useState(0)
  const [selected, select] = useState(0)
  const sampleButton = useRef<HTMLButtonElement>(null)
  const openingSample = useRef(false)
  const current = chapters[chapter]
  const lesson = current.lessons[selected]
  const number = (index: number) => String(chapter * 3 + index + 1).padStart(2, '0')
  const id = number(selected)

  function focusSample() {
    sampleButton.current?.focus({ preventScroll: true })
    sampleButton.current?.scrollIntoView({ block: 'start' })
  }

  // Move focus with the new chapter, before the next keystroke can reach the lesson.
  useLayoutEffect(() => {
    if (id === '11' && openingSample.current) {
      openingSample.current = false
      focusSample()
    }
  }, [id])

  return (
    <section id="lessons" className="wrap learning-path" aria-labelledby="island-title">
      <p className="lesson-status">{t.tag}</p>
      <h2 id="island-title">{t.title}</h2>
      <p>{t.intro}</p>
      <button
        type="button"
        className="lesson-toggle toy"
        aria-expanded={open}
        aria-controls="lesson-catalog"
        onClick={() => setOpen(!open)}
      >
        {open ? t.close : t.open}
        <Icon name="down" />
      </button>
      <div id="lesson-catalog" hidden={!open}>
        <button
          type="button"
          className="lesson-sample toy"
          aria-controls="island-book"
          onClick={() => {
            if (id === '11') return focusSample()
            openingSample.current = true
            setChapter(3)
            select(1)
          }}
        >
          {t.sample}
          <Icon name="down" />
        </button>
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
                ref={i === 1 ? sampleButton : undefined}
                aria-pressed={selected === i}
                aria-controls="island-lesson"
                onClick={() => select(i)}
              >
                <strong className="toy">{number(i)}</strong>
                <span>{item.title[lang]}</span>
              </button>
            ))}
          </div>
          {id === '11' && <HidingPlace locale={locale} />}
          <article id="island-lesson" aria-live="polite" aria-atomic="true">
            <div>
              <span className="lesson-number">
                {t.adventure} {id}
              </span>
              {id === '12' && <span className="lesson-review">{t.review}</span>}
              <h3 lang="en">{lesson.terms}</h3>
              <p>{lesson.scene[lang]}</p>
              {id === '03' && (
                <a href="#family" className="forward">
                  {copies[locale].playCups}
                  <Icon name="next" />
                </a>
              )}
              {id === '04' && (
                <a href={activityUrl(locale) + '#family-heading'} className="forward">
                  {copies[locale].playFruit}
                  <Icon name="next" />
                </a>
              )}
              {id === '07' && (
                <a href="#demo" className="forward">
                  {t.demo}
                  <Icon name="next" />
                </a>
              )}
            </div>
            <dl key={id}>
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
      </div>
    </section>
  )
}

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { HidingPlace } from './hiding-place'
import { asset, copies, stopUrl, type Locale } from '../content'
import { Icon } from './art'
import { branded, spoken } from './brand'
import { chapters } from './lessons'
import { TopicArt } from './topic-art'
import './learning-path.css'

const copy = {
  en: {
    title: 'Lubbli’s first island',
    intro:
      'We’re creating 12 adventures in four chapters, with 22 words and expressions in focus. Each adventure has several lessons and can take several visits, at your child’s own pace.',
    steps: [
      [
        'Listen and point',
        'The little dinosaur says “Water, please!” Your child chooses water or juice.',
      ],
      [
        'Make the request',
        'You switch roles. Your child can point, say “Juice!” or use the whole sentence.',
      ],
      ['Look after a guest', 'At the party that ends the island, it’s their turn to serve a friend.'],
    ],
    planned: 'Planned',
    practice:
      'The first two steps already work in the preview. At home, swap the cups around and say “Juice, please!” One right answer can be luck. See if the choice changes when the request does.',
    open: 'See all 12 adventures',
    close: 'Hide the adventures',
    sample: 'Explore “in” and “on”',
    review: 'Review',
    phases: 'Chapters',
    lessons: 'Adventures',
    adventure: 'Adventure',
    formats: ['First words', 'Putting words together', 'Conversation'],
    note: 'One word, two words or a whole sentence. Each child joins in their own way.',
    pilot: 'Planned for the first family pilot',
    pilotText:
      'This will be a free, supervised test, separate from the website preview and the app’s free plan. It covers adventures 01, 02, 03 and 07, plus a short visit inspired by 12. The full island party comes later. Signups aren’t open.',
    next: 'The adventures will work in 3D on your screen. The camera will be optional. The next part of the story is being planned.',
    demo: 'Try the movement preview',
    tag: 'In development',
  },
  'pt-BR': {
    title: 'A primeira ilha do Lubbli',
    intro:
      'Estamos preparando 12 aventuras em quatro capítulos, com 22 palavras e expressões em foco. Cada aventura reúne várias lições e pode ocupar várias visitas, no ritmo da criança.',
    steps: [
      ['Ouvir e apontar', 'O filhote pede “Water, please!” A criança escolhe entre água e suco.'],
      ['Fazer o pedido', 'Vocês trocam de papel. Vale apontar, dizer “Juice!” ou usar a frase inteira.'],
      ['Atender um convidado', 'Na festa do fim da ilha, é a vez de servir quem chegou.'],
    ],
    planned: 'Planejado',
    practice:
      'Os dois primeiros passos já funcionam na prévia. Em casa, troquem os copos de lugar e peçam “Juice, please!” Um acerto pode ser sorte. Repare se a escolha muda quando o pedido muda.',
    open: 'Ver as 12 aventuras',
    close: 'Recolher as aventuras',
    sample: 'Explorar “in” e “on”',
    review: 'Revisão',
    phases: 'Capítulos',
    lessons: 'Aventuras',
    adventure: 'Aventura',
    formats: ['Primeiras palavras', 'Combinações', 'Já conversa'],
    note: 'Uma palavra, duas ou uma frase inteira. Cada criança entra na conversa do seu jeito.',
    pilot: 'Previsão para o primeiro piloto com famílias',
    pilotText:
      'Será um teste gratuito e supervisionado, separado da prévia do site e do plano gratuito do app. Inclui as aventuras 01, 02, 03 e 07, mais uma visita curta inspirada na 12. A festa completa vem depois. Não há inscrições abertas.',
    next: 'As aventuras funcionarão em 3D, na tela, com câmera opcional. A continuação da história está em planejamento.',
    demo: 'Experimentar os movimentos',
    tag: 'Em desenvolvimento',
  },
  es: {
    title: 'La primera isla de Lubbli',
    intro:
      'Estamos preparando 12 aventuras en cuatro capítulos, centradas en 22 palabras y expresiones. Cada aventura reúne varias lecciones y puede ocupar varias visitas, al ritmo de tu peque.',
    steps: [
      ['Escuchar y señalar', 'El dinosaurio pide “Water, please!” Tu peque elige entre agua y zumo.'],
      [
        'Hacer el pedido',
        'Ustedes cambian de papel. Vale señalar, decir “Juice!” o usar la frase entera.',
      ],
      ['Atender a un invitado', 'En la fiesta del final de la isla, le toca servir a quien llegó.'],
    ],
    planned: 'Previsto',
    practice:
      'Los dos primeros pasos ya funcionan en la vista previa. En casa, cambien los vasos de lugar y pidan “Juice, please!” Un acierto puede ser suerte. Fíjate si la elección cambia cuando cambia el pedido.',
    open: 'Ver las 12 aventuras',
    close: 'Ocultar las aventuras',
    sample: 'Explorar “in” y “on”',
    review: 'Repaso',
    phases: 'Capítulos',
    lessons: 'Aventuras',
    adventure: 'Aventura',
    formats: ['Primeras palabras', 'Combinaciones', 'Conversación'],
    note: 'Una palabra, dos o una frase entera. Cada peque participa a su manera.',
    pilot: 'Primer piloto previsto con familias',
    pilotText:
      'Será una prueba gratuita y supervisada, separada de la vista previa del sitio y del plan gratuito de la app. Incluye las aventuras 01, 02, 03 y 07, más una visita breve inspirada en la 12. La fiesta completa llegará después. No hay inscripciones abiertas.',
    next: 'Las aventuras funcionarán en 3D, en la pantalla, con cámara opcional. La continuación de la historia está en planificación.',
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
      <h2 id="island-title">{branded(t.title)}</h2>
      <p>{t.intro}</p>
      <div className="lesson-example">
        <h3>{copies[locale].prompt}</h3>
        <ol>
          {t.steps.map(([title, text], i) => (
            <li key={title}>
              <strong>{title}</strong>
              {i === t.steps.length - 1 && <span className="lesson-planned">{t.planned}</span>}
              <p>{spoken(text)}</p>
            </li>
          ))}
        </ol>
        <p>{spoken(t.practice)}</p>
        <a className="forward" href={stopUrl(locale, 'water')}>
          {copies[locale].playCups}
          <Icon name="next" />
        </a>
      </div>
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
                <a href={stopUrl(locale, 'water')} className="forward">
                  {copies[locale].playCups}
                  <Icon name="next" />
                </a>
              )}
              {id === '04' && (
                <a href={stopUrl(locale, 'apple')} className="forward">
                  {copies[locale].playFruit}
                  <Icon name="next" />
                </a>
              )}
              {id === '07' && (
                <a href={stopUrl(locale, 'dance')} className="forward">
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
        <p className="island-next">{t.next}</p>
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

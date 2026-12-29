'use client'

import { activityUrl, stopUrl, type Locale } from '../content'
import { Icon } from './art'
import { chapters } from './lessons'
import { TopicArt } from './topic-art'
import './parent-hub.css'

const copy = {
  en: {
    sample: 'Sample tip · In development',
    title: 'Asking for a drink',
    snack: (
      <>
        At snack time, ask for <strong lang="en">Water, please!</strong> Then switch roles. Your child
        can point to a cup or say <strong lang="en">Juice, please!</strong>
      </>
    ),
    open: 'See a sample week',
    week: 'Weekly summary',
    intro: 'See what your child practiced and try a game together at home.',
    example: 'Planned feature · Fictional examples',
    activities: 'This week’s adventures',
    idea: 'At your next snack',
    back: 'Back to “Water or juice?”',
    cups: {
      first: 'Monday · Listening',
      heard: (
        <>
          The dinosaur asked for <strong lang="en">water</strong>. The child picked the cup with bubbles.
        </>
      ),
      next: 'Thursday · Ordering',
      tried: (
        <>
          This time, the child pointed to the juice and heard <strong lang="en">Juice, please!</strong>
        </>
      ),
      try: 'Let your child pick a drink. Say their choice out loud, then let them serve you.',
    },
    fruit: {
      first: 'Tuesday · Listening',
      heard: (
        <>
          The child heard <strong lang="en">apple</strong> and put an apple in the picnic basket.
        </>
      ),
      next: 'Friday · Taking the lead',
      tried: (
        <>
          The child picked the next snack and said <strong lang="en">Banana, please!</strong>
        </>
      ),
      try: 'Draw both fruits. Take turns asking for one and handing over the drawing.',
    },
  },
  'pt-BR': {
    sample: 'Exemplo · Em desenvolvimento',
    title: 'Como pedir uma bebida',
    snack: (
      <>
        No lanche, peça <strong lang="en">Water, please!</strong> Depois troquem de papel. Vale apontar
        para o copo ou pedir <strong lang="en">Juice, please!</strong>
      </>
    ),
    open: 'Ver uma semana de exemplo',
    week: 'Resumo semanal',
    intro: 'Veja o que a criança praticou e experimente uma brincadeira em casa.',
    example: 'Recurso planejado · Demonstração com dados fictícios',
    activities: 'Aventuras da semana',
    idea: 'Para o próximo lanche',
    back: 'Voltar para “Água ou suco?”',
    cups: {
      first: 'Segunda · Ouvir',
      heard: (
        <>
          O filhote pediu <strong lang="en">water</strong>. A criança escolheu o copo com bolhinhas.
        </>
      ),
      next: 'Quinta · Fazer um pedido',
      tried: (
        <>
          Na vez de escolher, a criança apontou para o suco e ouviu{' '}
          <strong lang="en">Juice, please!</strong>
        </>
      ),
      try: 'Espere a criança escolher a bebida. Diga o nome em inglês e depois deixe que ela sirva você.',
    },
    fruit: {
      first: 'Terça · Ouvir',
      heard: (
        <>
          A criança ouviu <strong lang="en">apple</strong> e colocou a maçã na cesta do piquenique.
        </>
      ),
      next: 'Sexta · Escolher o lanche',
      tried: (
        <>
          A criança escolheu o lanche e fez o pedido em inglês.{' '}
          <strong lang="en">Banana, please!</strong>
        </>
      ),
      try: 'Desenhem as duas frutas. Revezem quem faz o pedido e quem entrega o desenho.',
    },
  },
  es: {
    sample: 'Ejemplo · En desarrollo',
    title: 'Cómo pedir una bebida',
    snack: (
      <>
        En la merienda, pide <strong lang="en">Water, please!</strong> Luego cambien de papel. Tu peque
        puede señalar el vaso o pedir <strong lang="en">Juice, please!</strong>
      </>
    ),
    open: 'Ver una semana de ejemplo',
    week: 'Resumen semanal',
    intro: 'Descubre qué practicó tu peque y prueben un juego en casa.',
    example: 'Función prevista · Demostración con datos ficticios',
    activities: 'Aventuras de la semana',
    idea: 'Para la próxima merienda',
    back: 'Volver a «¿Agua o zumo?»',
    cups: {
      first: 'Lunes · Escucha',
      heard: (
        <>
          El dinosaurio pidió <strong lang="en">water</strong>. La niña eligió el vaso con burbujas.
        </>
      ),
      next: 'Jueves · Hacer un pedido',
      tried: (
        <>
          Cuando le tocó elegir, señaló el vaso de zumo y escuchó{' '}
          <strong lang="en">Juice, please!</strong>
        </>
      ),
      try: 'Espera a que elija una bebida. Di el nombre en inglés y luego deja que te sirva a ti.',
    },
    fruit: {
      first: 'Martes · Escucha',
      heard: (
        <>
          La niña escuchó <strong lang="en">apple</strong> y puso una manzana en la cesta del pícnic.
        </>
      ),
      next: 'Viernes · Elegir la merienda',
      tried: (
        <>
          La niña eligió su merienda y la pidió en inglés. <strong lang="en">Banana, please!</strong>
        </>
      ),
      try: 'Dibujen las dos frutas y túrnense para pedir y entregar el dibujo.',
    },
  },
}

function Cups() {
  return (
    <svg
      className="hub-cups"
      viewBox="0 0 148 105"
      aria-hidden="true"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="75" cy="93" rx="65" ry="8" fill="#27846533" />
      <path d="m34 34-5-20-15-5" stroke="#7145d9" strokeWidth="7" />
      <path d="m109 33 8-22 15-4" stroke="#ef5a6a" strokeWidth="7" />
      <path d="m9 28 8 58q1 8 9 8h25q8 0 9-8l8-58z" fill="#e4faff" stroke="#fff" strokeWidth="5" />
      <path d="m14 46q11-5 24 0t25-1l-7 40q0 5-6 5H27q-6 0-6-5Z" fill="#42baf5" />
      <path d="m81 28 8 58q1 8 9 8h25q8 0 9-8l8-58z" fill="#fff5ce" stroke="#fff" strokeWidth="5" />
      <path d="m86 42q11-5 24 0t25-1l-7 44q0 5-6 5H99q-6 0-6-5Z" fill="#ffad30" />
      <path d="M10 29h57m14 0h58" stroke="#fff" strokeWidth="9" />
      <path d="M29 63v3m19-3v3m53-3v3m19-3v3" stroke="#192651" strokeWidth="4.5" />
      <path d="M34 71q5 6 9 0m63 0q5 6 9 0" stroke="#192651" strokeWidth="2.7" />
      <path
        d="m67 3 3 7 8 2-6 5v7l-6-4-7 3 2-7-5-6 8-1Z"
        fill="#ffce32"
        stroke="#fff"
        strokeWidth="2.5"
      />
    </svg>
  )
}

function HubLabel() {
  return (
    <span className="hub-label" lang="en">
      Parent Hub · Premium
    </span>
  )
}

export function ParentTeaser({ locale }: { locale: Locale }) {
  const t = copy[locale]
  return (
    <aside id="parent-teaser" aria-labelledby="parent-teaser-title">
      <Cups />
      <div>
        <HubLabel />
        <small>{t.sample}</small>
        <h3 id="parent-teaser-title">{t.title}</h3>
        <p>{t.snack}</p>
      </div>
      <a href={activityUrl(locale) + '#parent-hub'} className="hub-link">
        {t.open} <Icon name="next" />
      </a>
    </aside>
  )
}

const samples = [
  { id: 'cups', number: '03', lesson: chapters[0].lessons[2], prompt: 'Water or juice?' },
  { id: 'fruit', number: '04', lesson: chapters[1].lessons[0], prompt: 'Apple or banana?' },
] as const

export function ParentHub({
  locale,
  selected,
  onSelect,
  fromBasket,
}: {
  locale: Locale
  selected: 'cups' | 'fruit'
  onSelect: (choice: 'cups' | 'fruit') => void
  fromBasket: boolean
}) {
  const sample = samples[selected === 'cups' ? 0 : 1]
  const lang = { en: 0, 'pt-BR': 1, es: 2 }[locale]
  const t = copy[locale]
  const notes = t[sample.id]
  return (
    <section id="parent-hub" aria-labelledby="parent-hub-title">
      <HubLabel />
      <h2 id="parent-hub-title">{t.week}</h2>
      <p>{t.intro}</p>
      <small>{t.example}</small>
      <div className="hub-book">
        <div className="hub-picker" role="group" aria-label={t.activities}>
          {samples.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={sample.id === item.id}
              aria-controls="hub-week"
              onClick={() => onSelect(item.id)}
            >
              <span>{item.number}</span>
              {item.lesson.title[lang]}
            </button>
          ))}
        </div>
        <div id="hub-week" aria-live="polite" aria-atomic="true">
          <ol className="hub-timeline">
            <li>
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 10a8 8 0 1 1 13 6.3q-2 1.4-2.6 3A4 4 0 0 1 7 18" />
                <path d="M8 10a4 4 0 1 1 8 0m-8 1a3 3 0 0 1 4 4" />
              </svg>
              <h3>{notes.first}</h3>
              <p>{notes.heard}</p>
            </li>
            <li>
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 14V5a1.8 1.8 0 0 1 3.6 0v5l6.1 1.4A3 3 0 0 1 21 15l-1.4 6H9L3 14q-1-2 1-2.5 1-.2 5 2.5Z" />
                <path d="m3 4 2 1m11-2 2-1" />
              </svg>
              <h3>{notes.next}</h3>
              <p>{notes.tried}</p>
            </li>
          </ol>
          <div className="hub-idea">
            <h3>{t.idea}</h3>
            <div className="hub-dialogue">
              {sample.id === 'cups' ? <Cups /> : <TopicArt topic="food" />}
              <strong lang="en">{sample.prompt}</strong>
            </div>
            <p>{notes.try}</p>
          </div>
        </div>
      </div>
      <a className="hub-link" href={fromBasket ? '#family-heading' : stopUrl(locale, 'water')}>
        <Icon name="replay" /> {fromBasket ? samples[1].lesson.title[lang] : t.back}
      </a>
    </section>
  )
}

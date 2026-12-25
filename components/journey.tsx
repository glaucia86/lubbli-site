import { useState } from 'react'
import type { Copy } from '../content'
import { Icon } from './art'

const words = ['Jump!', 'Water!', 'Dance!']
const symbols = ['jump', 'water', 'music'] as const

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

export function Journey({ t, play }: { t: Copy; play: () => void }) {
  const [stop, select] = useState(0)
  const [stamps, collect] = useState<number[]>([])
  return (
    <section id="journey" className="sea">
      <div className="wrap">
        <div className="directions">
          <h2>{t.mapTitle}</h2>
          <p>{t.mapSub}</p>
        </div>
        <div className="atlas">
          <Island />
          {words.map((word, i) => (
            <button
              key={word}
              className="place toy"
              aria-pressed={i === stop}
              aria-controls="moment"
              onClick={() => {
                select(i)
                collect((prev) => (prev.includes(i) ? prev : [...prev, i]))
              }}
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
              <Icon name={stop === 1 ? 'book' : 'play'} />
              {stop === 1 ? t.planned : t.available}
            </span>
            <h3>{[t.stop1, t.stop2, t.stop3][stop]}</h3>
            <p>{[t.story1, t.story2, t.story3][stop]}</p>
            {stop === 0 ? (
              <button className="forward" onClick={play}>
                {t.cta}
                <Icon name="next" />
              </button>
            ) : (
              <a className="forward" href={stop === 1 ? '#family' : '#demo'}>
                {stop === 1 ? t.home : t.arHeading}
                <Icon name="next" />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

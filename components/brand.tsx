import { Fragment } from 'react'
import { asset } from '../content'

export function Logo() {
  return <img className="wordmark" src={asset('lubbli.svg')} width="171" height="62" alt="Lubbli" />
}

export function Title({ lines: [first, last] }: { lines: string[] }) {
  return (
    <h1>
      <span>{first}</span>{' '}
      <span className="last">
        {last} <Logo />
      </span>
    </h1>
  )
}

export function branded(text: string) {
  const parts = text.split('Lubbli')
  if (parts.length === 1) return text
  return (
    <span>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {i > 0 && <Logo />}
          {part}
        </Fragment>
      ))}
    </span>
  )
}

// Quoted lines are the English a child hears or says, in every interface language.
export function spoken(text: string) {
  return text.split(/(“[^”]+”)/).map((part, i) =>
    i % 2 ? (
      <b key={i} lang="en">
        {part}
      </b>
    ) : (
      part
    ),
  )
}

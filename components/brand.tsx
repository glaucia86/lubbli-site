import { Fragment } from 'react'
import { asset } from '../content'

export function Logo() {
  return <img className="wordmark" src={asset('lubbli.svg')} width="171" height="62" alt="Lubbli" />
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

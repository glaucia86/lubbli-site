import { useEffect, useRef, useState, type ReactNode } from 'react'
import { copies, type Locale } from '../content'
import { Icon } from './art'
import { useGameDialog } from './game-dialog'
import { Box, hidingCopy, Setting, Where, type Position } from './hiding-place'
import { backArrow, Volume } from './play-controls'
import { playCopy } from './play-copy'
import type { Sound } from './sound'

export function MissionDialog({
  locale,
  sound,
  title,
  earned,
  onClose,
  children,
}: {
  locale: Locale
  sound: Sound
  title: string
  earned: boolean
  onClose: () => void
  children: ReactNode
}) {
  const { dialog, exit } = useGameDialog(onClose)
  const finish = useRef<HTMLButtonElement>(null)
  const { stopWord } = sound
  useEffect(() => stopWord, [stopWord])
  // The last choice can leave the page with its button. Keep the keyboard in the game.
  useEffect(() => {
    const here = document.activeElement
    if (earned && (here === document.body || here === dialog.current))
      finish.current?.focus({ preventScroll: true })
  }, [earned, dialog])
  return (
    <dialog
      ref={dialog}
      className="play-dialog mission-dialog"
      aria-labelledby="mission-title"
      onCancel={(e) => {
        e.preventDefault()
        exit()
      }}
    >
      <div className="play-bar">
        <button type="button" className="play-back" onClick={exit}>
          {backArrow}
          <span>{playCopy[locale].back}</span>
        </button>
        <Volume sound={sound} locale={locale} />
      </div>
      <h2 id="mission-title">{title}</h2>
      <div className="mission-stage">{children}</div>
      <div className="mission-end">
        {earned && (
          <button type="button" id="to-map" ref={finish} className="play-primary" onClick={exit}>
            <Icon name="star" />
            {copies[locale].world.back}
          </button>
        )}
      </div>
    </dialog>
  )
}

// Each request moves the leaf, so tapping the same word twice never solves both turns.
const requests: Position[] = ['in', 'on']
export function HideMission({ locale, onDone }: { locale: Locale; onDone: () => void }) {
  const t = hidingCopy[locale]
  const [turn, setTurn] = useState(0)
  const [leaf, setLeaf] = useState<Position>('on')
  const wanted = requests[turn]
  function pick(position: Position) {
    setLeaf(position)
    if (position !== wanted) return
    if (turn === requests.length - 1) onDone()
    setTurn(turn + 1)
  }
  return (
    <div className="hide-mission">
      <div className="hiding-landscape" aria-hidden="true">
        <Setting scene="island" />
        <Box position={leaf} />
      </div>
      <p className="hide-request" role="status">
        {wanted ? (
          <>
            <strong className="toy" lang="en">
              Put it <b>{wanted}</b> the box.
            </strong>
            <span>{copies[locale].world.put}</span>
          </>
        ) : (
          <>
            <strong className="toy">{copies[locale].world.found}</strong>
            <span>{t[leaf]}</span>
          </>
        )}
      </p>
      <div className="hiding-words" role="group" aria-label={t.word}>
        {requests.map((position) => (
          <button
            key={position}
            type="button"
            lang="en"
            className="toy"
            data-word={position}
            aria-pressed={leaf === position}
            onClick={() => pick(position)}
          >
            <Where position={position} />
            {position}
          </button>
        ))}
      </div>
    </div>
  )
}

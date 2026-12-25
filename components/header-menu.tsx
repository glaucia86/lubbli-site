import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { Locale } from '../content'
import { Icon } from './art'

// Treat the trigger and its panel as one focus area, even in the mobile nav.
export function useHeaderMenu<T extends HTMLElement>() {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<T>(null)
  function dismiss() {
    setOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }
  useEffect(() => {
    if (!open) return
    const first = panel.current?.querySelector<HTMLElement>('a, [aria-pressed="true"]')
    first?.focus({ preventScroll: true })
    const outside = (e: Event) => {
      if (
        e.target instanceof Node &&
        !trigger.current?.contains(e.target) &&
        !panel.current?.contains(e.target)
      ) {
        setOpen(false)
      }
    }
    const escape = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') dismiss()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])
  return { open, setOpen, trigger, panel, dismiss }
}

function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  const options = Array.from(event.currentTarget.querySelectorAll('button'))
  const index = options.findIndex((item) => item === event.target)
  const positions: Record<string, number> = {
    ArrowDown: (index + 1) % options.length,
    ArrowUp: (index + options.length - 1) % options.length,
    Home: 0,
    End: options.length - 1,
  }
  const next = options[positions[event.key]]
  if (!next) return
  event.preventDefault()
  next.focus()
}

export function HeaderPicker<T extends string>({
  id,
  label,
  value,
  names,
  change,
}: {
  id: 'lang' | 'family-lang' | 'song-list'
  label: string
  value: T
  names: Record<T, string>
  change: (value: T) => void
}) {
  const { open, setOpen, trigger, panel, dismiss } = useHeaderMenu<HTMLDivElement>()
  const music = id === 'song-list'
  const code = value.slice(0, 2).toUpperCase()
  const listId = music ? 'tracks' : 'languages'
  return (
    <div className={music ? 'tracks' : 'languages'}>
      <button
        id={id}
        ref={trigger}
        type="button"
        className={music ? undefined : 'lang'}
        aria-expanded={open}
        aria-controls={listId}
        aria-label={music ? label : code + ' · ' + label + ', ' + names[value]}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            setOpen(true)
          }
        }}
      >
        {!music && (
          <>
            <Icon name="globe" />
            <b id="code">{code}</b>
          </>
        )}
        <Icon name="down" />
      </button>
      <div
        id={listId}
        ref={panel}
        role="group"
        aria-label={label}
        className="header-options"
        hidden={!open}
        onKeyDown={moveFocus}
      >
        {(Object.keys(names) as T[]).map((key) => (
          <button
            type="button"
            key={key}
            data-track={music ? key : undefined}
            lang={music ? 'en' : key}
            aria-pressed={key === value}
            onClick={() => {
              dismiss()
              if (music || value !== key) change(key)
            }}
          >
            <Icon name={music ? 'music' : 'globe'} />
            {names[key]}
            {key === value && <Icon name="check" />}
          </button>
        ))}
      </div>
    </div>
  )
}

const languages = { en: 'English', 'pt-BR': 'Português', es: 'Español' }

export function LanguageMenu({
  locale,
  label,
  change,
  id = 'lang',
}: {
  locale: Locale
  label: string
  change: (locale: Locale) => void
  id?: 'lang' | 'family-lang'
}) {
  return <HeaderPicker id={id} label={label} names={languages} value={locale} change={change} />
}

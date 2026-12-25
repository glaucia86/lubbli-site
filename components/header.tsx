import { useEffect, useRef, useState } from 'react'
import type { Locale, Copy } from '../content'
import { tourCopy } from './tour-copy'
import { Icon } from './art'
import { Logo } from './brand'
import { tracks, type Sound } from './sound'

export function Header({
  t,
  locale,
  change,
  sound,
}: {
  t: Copy
  locale: Locale
  change: (locale: Locale) => void
  sound: Sound
}) {
  const [panel, open] = useState<'menu' | 'songs' | null>(null)
  const hamburger = useRef<HTMLButtonElement>(null)
  const songs = useRef<HTMLButtonElement>(null)
  const firstLink = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    if (!panel) return
    if (panel === 'menu') firstLink.current?.focus({ preventScroll: true })
    const outside = (e: Event) => {
      if (e.target instanceof Element && !e.target.closest(panel === 'menu' ? '.hamb,#nav' : '.tracks'))
        open(null)
    }
    const keydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        open(null)
        const trigger = panel === 'menu' ? hamburger : songs
        trigger.current?.focus({ preventScroll: true })
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', keydown)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', keydown)
    }
  }, [panel])
  return (
    <header className="nav">
      <a className="brand" href="#top">
        <Logo />
      </a>
      <nav id="nav" className={panel === 'menu' ? 'show' : ''} onClick={() => open(null)}>
        <a href="#how" ref={firstLink}>
          {tourCopy[locale].inside}
        </a>
        <a href="#family">{t.family}</a>
        <a href="#demo">{t.ar}</a>
        <a className="nav-launch" href="#launch">
          {t.availability}
        </a>
        <a href="#about">{t.about}</a>
        {(['grove', 'song2'] as const).map((track) => (
          <button
            className="menu-track"
            key={track}
            aria-pressed={sound.active && sound.track === track}
            onClick={() => {
              if (sound.active && sound.track === track) sound.stopMusic()
              else sound.playMusic(track)
              hamburger.current?.focus()
            }}
          >
            <Icon name={sound.active && sound.track === track ? 'pause' : 'music'} />
            {tracks[track]}
          </button>
        ))}
      </nav>
      <div className="actions">
        <a className="parents-shortcut" href="#family">
          <Icon name="heart" />
          {t.family}
        </a>
        <button
          id="sound"
          aria-pressed={sound.active}
          aria-label={t.sound}
          title={t.sound}
          onClick={() => (sound.active ? sound.stopMusic() : sound.playMusic(sound.track))}
        >
          <span>
            <Icon name={sound.active ? 'volume' : 'muted'} />
          </span>
          <span className="sound-label">{t.music}</span>
        </button>
        <div className="tracks">
          <button
            ref={songs}
            id="song-list"
            aria-controls="tracks"
            aria-expanded={panel === 'songs'}
            aria-label={t.track}
            onClick={() => open(panel === 'songs' ? null : 'songs')}
          >
            <Icon name="down" />
          </button>
          <div id="tracks" hidden={panel !== 'songs'}>
            {(['grove', 'song2'] as const).map((key) => (
              <button
                key={key}
                data-track={key}
                aria-pressed={key === sound.track}
                onClick={() => {
                  sound.playMusic(key)
                  open(null)
                  songs.current?.focus({ preventScroll: true })
                }}
              >
                <Icon name="music" />
                {tracks[key]}
              </button>
            ))}
          </div>
        </div>
        <label className="lang">
          <Icon name="globe" />
          <b id="code">{locale.slice(0, 2).toUpperCase()}</b>
          <Icon name="down" />
          <select
            id="lang"
            aria-label={t.lang}
            value={locale}
            onChange={(e) => change(e.target.value as Locale)}
          >
            <option value="en">English</option>
            <option value="pt-BR">Português</option>
            <option value="es">Español</option>
          </select>
        </label>
        <button
          ref={hamburger}
          className="hamb"
          aria-expanded={panel === 'menu'}
          aria-controls="nav"
          aria-label={t.menu}
          onClick={() => open(panel === 'menu' ? null : 'menu')}
        >
          <Icon name="menu" />
        </button>
      </div>
    </header>
  )
}

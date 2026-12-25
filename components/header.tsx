import type { Locale, Copy } from '../content'
import { tourCopy } from './tour-copy'
import { Icon } from './art'
import { Logo } from './brand'
import { tracks, type Sound } from './sound'
import { HeaderPicker, LanguageMenu, useHeaderMenu } from './header-menu'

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
  const menu = useHeaderMenu<HTMLElement>()
  return (
    <header className="nav">
      <a className="brand" href="#top">
        <Logo />
      </a>
      <nav
        id="nav"
        ref={menu.panel}
        className={menu.open ? 'show' : ''}
        onClick={() => menu.setOpen(false)}
      >
        <a href="#how">{tourCopy[locale].inside}</a>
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
              menu.dismiss()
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
        <HeaderPicker
          id="song-list"
          label={t.track}
          value={sound.track}
          names={tracks}
          change={sound.playMusic}
        />
        <LanguageMenu locale={locale} label={t.lang} change={change} />
        <button
          ref={menu.trigger}
          className="hamb"
          aria-expanded={menu.open}
          aria-controls="nav"
          aria-label={t.menu}
          onClick={() => menu.setOpen(!menu.open)}
        >
          <Icon name={menu.open ? 'close' : 'menu'} />
        </button>
      </div>
    </header>
  )
}

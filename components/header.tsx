import { activityUrl, home, playUrl, storyUrl, type Locale, type Copy } from '../content'
import { Icon } from './art'
import { Logo } from './brand'
import { tracks, type Sound } from './sound'
import { MusicToggle } from './music-toggle'
import { HeaderPicker, LanguageMenu, useHeaderMenu } from './header-menu'

const hints = [
  ['pt-BR', 'Ver em português'],
  ['en', 'View in English'],
  ['es', 'Ver en español'],
] as const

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
      {hints.map(([lang, label]) => (
        <a
          key={lang}
          className="language-hint"
          lang={lang}
          hrefLang={lang}
          href={home(lang)}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
            e.preventDefault()
            change(lang)
            document.getElementById('lang')?.focus({ preventScroll: true })
          }}
        >
          {label}
          <Icon name="next" />
        </a>
      ))}
      <a className="brand" href="#top">
        <Logo />
      </a>
      <nav
        id="nav"
        ref={menu.panel}
        className={menu.open ? 'show' : ''}
        onClick={() => menu.setOpen(false)}
      >
        <a href={playUrl(locale)}>{t.mapTitle}</a>
        <a href="#demo">{t.ar}</a>
        <a href={activityUrl(locale) + '#family-guide'}>{t.family}</a>
        <a href={activityUrl(locale) + '#plans'}>{t.plansLabel}</a>
        <a href={storyUrl(locale)}>{t.about}</a>
        <a className="nav-launch" href="#launch">
          {t.availability}
        </a>
        {(Object.keys(tracks) as (keyof typeof tracks)[]).map((track) => (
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
        <a
          className="parents-shortcut"
          href={activityUrl(locale) + '#family-guide'}
          aria-label={t.family}
        >
          <Icon name="heart" />
          {t.family}
        </a>
        <MusicToggle sound={sound} t={t} />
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

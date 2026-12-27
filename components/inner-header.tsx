'use client'

import { cancelUrl, copies, home, privacyUrl, storyUrl, type Locale } from '../content'
import { Icon } from './art'
import { Logo } from './brand'
import { LanguageMenu } from './header-menu'
import { MusicToggle } from './music-toggle'
import { useSound } from './sound'
import './inner-header.css'

export function InnerHeader({ locale, page }: { locale: Locale; page: 'story' | 'privacy' | 'cancel' }) {
  const sound = useSound()
  const t = copies[locale]
  const path = { privacy: privacyUrl, story: storyUrl, cancel: cancelUrl }[page]
  return (
    <header className="story-head wrap" id="top">
      <a className="brand" href={home(locale)}>
        <Logo />
      </a>
      <a className="story-home" href={home(locale)}>
        <Icon name="next" /> {t.story.back}
      </a>
      <MusicToggle sound={sound} t={t} />
      <LanguageMenu
        locale={locale}
        label={t.lang}
        change={(lang) => location.assign(path(lang) + location.search + location.hash)}
      />
    </header>
  )
}

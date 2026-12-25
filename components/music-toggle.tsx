import type { Copy } from '../content'
import { Icon } from './art'
import { tracks, type Sound } from './sound'

export function MusicToggle({ sound, t }: { sound: Sound; t: Copy }) {
  return (
    <button
      type="button"
      id="sound"
      aria-pressed={sound.active}
      aria-label={t.sound}
      title={`${t.music} · ${tracks[sound.track]}`}
      onClick={() => (sound.active ? sound.stopMusic() : sound.playMusic(sound.track))}
    >
      <Icon name={sound.active ? 'volume' : 'muted'} />
      <span className="sound-label">{t.music}</span>
    </button>
  )
}

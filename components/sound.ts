import { useEffect, useRef, useState, useCallback } from 'react'
import type { Word } from '../scene'
import { audioAsset } from '../content'

export const tracks = { grove: 'A Little Hello', song2: 'Hello Grove' }
type Track = keyof typeof tracks
type Drink = 'water' | 'juice'
type Line = Word | `${Drink}-please` | `${Drink}-thanks` | `ask-${Drink}` | 'which-drink'
type Clip = Track | Line | 'sprout'
function clip(key: Clip) {
  const source =
    key === 'song2'
      ? 'hello-grove.mp3'
      : key === 'grove'
        ? 'loop.wav'
        : key === 'sprout'
          ? 'sprout.mp3'
          : key + '.wav'
  const audio = new Audio(audioAsset(source))
  audio.loop = key in tracks
  return audio
}
export function useSound() {
  const bank = useRef(new Map<Clip, HTMLAudioElement>())
  const word = useRef<HTMLAudioElement | null>(null)
  const music = useRef<HTMLAudioElement | null>(null)
  const [track, setTrack] = useState<Track>('grove')
  const [active, setActive] = useState(false)
  const [muted, setMuted] = useState(false)
  const quiet = useRef(false)
  const get = useCallback((key: Clip) => {
    if (!bank.current.has(key)) {
      const audio = clip(key)
      audio.muted = quiet.current
      bank.current.set(key, audio)
    }
    return bank.current.get(key)!
  }, [])
  const mute = useCallback((value: boolean) => {
    quiet.current = value
    setMuted(value)
    for (const audio of bank.current.values()) audio.muted = value
  }, [])
  const hold = useCallback(() => {
    const playing = [word.current, music.current].filter(
      (audio): audio is HTMLAudioElement => !!audio && !audio.paused,
    )
    for (const audio of bank.current.values()) audio.pause()
    return () => {
      for (const audio of playing) {
        if (audio === word.current || audio === music.current) audio.play().catch(() => {})
      }
    }
  }, [])
  const ping = useCallback(() => {
    if (!music.current) return
    const fx = get('sprout')
    fx.volume = 0.32
    fx.currentTime = 0
    fx.play().catch(() => {})
  }, [get])
  const stopMusic = useCallback(() => {
    music.current?.pause()
    music.current = null
    bank.current.get('sprout')?.pause()
    setActive(false)
  }, [])
  const stopWord = useCallback(() => {
    if (word.current) {
      word.current.onended = null
      word.current.onerror = null
      word.current.pause()
    }
    word.current = null
    bank.current.get('sprout')?.pause()
    if (music.current) music.current.volume = 0.2
  }, [])
  const say = useCallback(
    (key: Line) => {
      stopWord()
      const audio = get(key)
      word.current = audio
      audio.currentTime = 0
      if (music.current) music.current.volume = 0.04
      const finish = () => {
        if (word.current !== audio) return
        word.current = null
        if (music.current) music.current.volume = 0.2
      }
      audio.onended = finish
      audio.onerror = finish
      audio.play().catch((error) => {
        if (error.name !== 'AbortError') finish()
      })
    },
    [get, stopWord],
  )
  function playMusic(key: Track) {
    stopMusic()
    mute(false)
    const song = get(key)
    setTrack(key)
    setActive(true)
    music.current = song
    song.volume = word.current ? 0.04 : 0.2
    song.play().catch((error) => {
      if (error.name !== 'AbortError' && music.current === song) stopMusic()
    })
    ping()
  }
  useEffect(() => {
    const hide = () => {
      if (document.hidden) {
        stopMusic()
        stopWord()
      }
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      stopWord()
      stopMusic()
    }
  }, [stopMusic, stopWord])
  return {
    track,
    active: active && !muted,
    ping,
    say,
    playMusic,
    stopMusic,
    stopWord,
    muted,
    mute,
    hold,
  }
}
export type Sound = ReturnType<typeof useSound>

import { useEffect, useRef, useState, useCallback } from 'react'
import type { Word } from '../scene'
import { audioAsset } from '../content'

export const tracks = { song2: 'Hello Grove', grove: 'A Little Hello' }
type Track = keyof typeof tracks
const firstTrack: Track = 'song2'
const disabledKey = 'lubbli-site:music-off'
const playbackKey = 'lubbli-site:playback'

function rememberMusic(enabled: boolean) {
  try {
    if (enabled) localStorage.removeItem(disabledKey)
    else localStorage.setItem(disabledKey, '1')
  } catch {
    // Private browsing may disallow storage. The in-page control still works.
  }
}

type Drink = 'water' | 'juice'
export type PicnicLine = 'apple-please' | 'banana-please' | 'which-fruit' | 'fruit-thanks'
type Line = Word | PicnicLine | `${Drink}-please` | `${Drink}-thanks` | `ask-${Drink}` | 'which-drink'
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
  const [track, setTrack] = useState<Track>(firstTrack)
  const selected = useRef<Track>(firstTrack)
  const resumeTime = useRef<number | undefined>(undefined)
  const enabled = useRef(true)
  const blocked = useRef(false)
  const held = useRef(false)
  const request = useRef(0)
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
  const pauseMusic = useCallback(() => {
    request.current++
    music.current?.pause()
    bank.current.get('sprout')?.pause()
    setActive(false)
  }, [])

  const startMusic = useCallback(() => {
    if (!enabled.current || quiet.current || held.current || document.hidden) return
    const song = get(selected.current)
    if (resumeTime.current !== undefined) {
      song.currentTime = resumeTime.current
      resumeTime.current = undefined
    }
    if (song === music.current && !song.paused) return
    const attempt = ++request.current
    blocked.current = false
    music.current = song
    song.volume = word.current ? 0.04 : 0.2
    song
      .play()
      .then(() => {
        if (request.current === attempt) setActive(!song.paused)
      })
      .catch((error) => {
        if (request.current !== attempt) return
        blocked.current = error.name === 'NotAllowedError'
        setActive(false)
      })
  }, [get])

  const mute = useCallback(
    (value: boolean) => {
      quiet.current = value
      setMuted(value)
      for (const audio of bank.current.values()) audio.muted = value
      if (value) pauseMusic()
      else startMusic()
    },
    [pauseMusic, startMusic],
  )

  const hold = useCallback(() => {
    held.current = true
    pauseMusic()
    word.current?.pause()
  }, [pauseMusic])

  const release = useCallback(() => {
    if (!held.current) return
    held.current = false
    startMusic()
    const speech = word.current
    if (speech && !document.hidden)
      speech.play().catch(() => {
        if (word.current === speech) {
          word.current = null
          if (music.current) music.current.volume = 0.2
        }
      })
  }, [startMusic])
  const ping = useCallback(() => {
    if (!music.current || music.current.paused || !enabled.current) return
    const fx = get('sprout')
    fx.volume = 0.32
    fx.currentTime = 0
    fx.play().catch(() => {})
  }, [get])
  const stopMusic = useCallback(() => {
    enabled.current = false
    blocked.current = false
    rememberMusic(false)
    pauseMusic()
  }, [pauseMusic])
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
    async (key: Line, player?: HTMLAudioElement) => {
      stopWord()
      const audio = player ?? get(key)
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
      try {
        await audio.play()
        return true
      } catch (error) {
        // Changing turns can interrupt playback while the clip is still loading.
        if (error instanceof DOMException && error.name === 'AbortError') return
        finish()
        return false
      }
    },
    [get, stopWord],
  )
  function playMusic(key: Track) {
    if (selected.current !== key) {
      resumeTime.current = undefined
      pauseMusic()
    }
    selected.current = key
    setTrack(key)
    enabled.current = true
    rememberMusic(true)
    mute(false)
  }
  useEffect(() => {
    function restore() {
      try {
        enabled.current = localStorage.getItem(disabledKey) !== '1'
        const saved = JSON.parse(sessionStorage.getItem(playbackKey) ?? 'null')
        if (saved && Object.hasOwn(tracks, saved.track) && Number.isFinite(saved.time)) {
          selected.current = saved.track
          setTrack(saved.track)
          resumeTime.current = saved.time
        }
      } catch {
        // Use the defaults if the browser has no saved playback state.
      }
      if (enabled.current) startMusic()
      else pauseMusic()
    }
    function leave() {
      try {
        const time = resumeTime.current ?? bank.current.get(selected.current)?.currentTime ?? 0
        sessionStorage.setItem(playbackKey, JSON.stringify({ track: selected.current, time }))
      } catch {
        // Moving between pages still works without session storage.
      }
      pauseMusic()
      stopWord()
    }
    function visibility() {
      if (document.hidden) {
        pauseMusic()
        word.current?.pause()
        if (!held.current) stopWord()
      } else startMusic()
    }
    function interact(event: Event) {
      if (!blocked.current || !event.isTrusted) return
      if (
        event instanceof KeyboardEvent &&
        (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.key === 'Escape')
      )
        return
      if (
        event.target instanceof Element &&
        event.target.closest('#sound, .menu-track, #tracks, #song-list, .play-volume')
      )
        return
      startMusic()
    }
    function show(event: PageTransitionEvent) {
      if (event.persisted) restore()
    }
    function syncPreference(event: StorageEvent) {
      if (event.key !== disabledKey || event.storageArea !== localStorage) return
      enabled.current = event.newValue !== '1'
      if (enabled.current) startMusic()
      else pauseMusic()
    }
    restore()
    document.addEventListener('click', interact, true)
    document.addEventListener('keydown', interact, true)
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pagehide', leave)
    window.addEventListener('pageshow', show)
    window.addEventListener('storage', syncPreference)
    return () => {
      document.removeEventListener('click', interact, true)
      document.removeEventListener('keydown', interact, true)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pagehide', leave)
      window.removeEventListener('pageshow', show)
      window.removeEventListener('storage', syncPreference)
      stopWord()
      pauseMusic()
    }
  }, [pauseMusic, startMusic, stopWord])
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
    release,
  }
}
export type Sound = ReturnType<typeof useSound>

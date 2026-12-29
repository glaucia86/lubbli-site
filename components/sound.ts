import { useEffect, useRef, useState, useCallback } from 'react'
import type { Word } from '../scene'
import { audioAsset } from '../content'

export const tracks = { song2: 'Hello Grove', grove: 'A Little Hello' }
type Track = keyof typeof tracks
const firstTrack: Track = 'song2'
const musicKey = 'lubbli-site:music-on'
const mutedKey = 'lubbli-site:muted'
const playbackKey = 'lubbli-site:playback'

function remember(key: string, on: boolean) {
  try {
    if (on) localStorage.setItem(key, '1')
    else localStorage.removeItem(key)
  } catch {
    // Private browsing may disallow storage. The in-page control still works.
  }
}

type Drink = 'water' | 'juice'
export type PicnicLine = 'apple-please' | 'banana-please' | 'which-fruit' | 'fruit-thanks'
// The hatching clip carries both the shell and “Hello!”, so one tap starts them together.
export type EggSound = 'egg-crack' | 'egg-peek' | 'egg-hatch'
type NestLine = `${'leaf' | 'flower'}-${'please' | 'thanks'}`
export type Line =
  | Word
  | PicnicLine
  | EggSound
  | NestLine
  | `${Drink}-please`
  | `${Drink}-thanks`
  | `ask-${Drink}`
  | 'which-drink'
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
  const enabled = useRef(false)
  const blocked = useRef(false)
  const held = useRef(false)
  const resting = useRef(false)
  const fading = useRef(0)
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
  const fade = useCallback((to: number, duration: number, done?: () => void) => {
    window.clearInterval(fading.current)
    const song = music.current
    if (!song) return
    const from = song.volume
    const start = performance.now()
    fading.current = window.setInterval(() => {
      const progress = Math.min(1, (performance.now() - start) / duration)
      song.volume = progress === 1 ? to : from + (to - from) * progress
      if (progress < 1) return
      window.clearInterval(fading.current)
      done?.()
    }, 25)
  }, [])
  // The music stays under a voice. An adventure fades it out completely.
  const settle = useCallback(
    (duration = 150) => {
      if (!resting.current) fade(word.current ? 0.04 : 0.2, duration)
    },
    [fade],
  )
  const pauseMusic = useCallback(() => {
    window.clearInterval(fading.current)
    request.current++
    music.current?.pause()
    bank.current.get('sprout')?.pause()
    setActive(false)
  }, [])

  const startMusic = useCallback(() => {
    if (!enabled.current || quiet.current || held.current || resting.current || document.hidden) return
    const song = get(selected.current)
    if (resumeTime.current !== undefined) {
      song.currentTime = resumeTime.current
      resumeTime.current = undefined
    }
    if (song === music.current && !song.paused) return settle()
    const attempt = ++request.current
    blocked.current = false
    music.current = song
    song.volume = 0
    settle(300)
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
  }, [get, settle])

  const mute = useCallback(
    (value: boolean) => {
      quiet.current = value
      setMuted(value)
      remember(mutedKey, value)
      for (const audio of bank.current.values()) audio.muted = value
      if (value) pauseMusic()
      else startMusic()
    },
    [pauseMusic, startMusic],
  )

  const rest = useCallback(
    (value: boolean) => {
      resting.current = value
      if (value) fade(0, 150, pauseMusic)
      else startMusic()
    },
    [fade, pauseMusic, startMusic],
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
          settle()
        }
      })
  }, [settle, startMusic])
  const ping = useCallback(() => {
    if (!enabled.current || quiet.current) return
    const fx = get('sprout')
    fx.volume = 0.32
    fx.currentTime = 0
    fx.play().catch(() => {})
  }, [get])
  const load = useCallback((keys: Line[]) => keys.forEach(get), [get])
  const stopMusic = useCallback(() => {
    enabled.current = false
    blocked.current = false
    remember(musicKey, false)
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
    settle()
  }, [settle])
  const say = useCallback(
    async (key: Line, player?: HTMLAudioElement) => {
      stopWord()
      const audio = player ?? get(key)
      word.current = audio
      audio.currentTime = 0
      settle()
      const finish = () => {
        if (word.current !== audio) return
        word.current = null
        settle()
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
    [get, settle, stopWord],
  )
  function playMusic(key: Track) {
    if (selected.current !== key) {
      resumeTime.current = undefined
      pauseMusic()
    }
    selected.current = key
    setTrack(key)
    enabled.current = true
    remember(musicKey, true)
    mute(false)
  }
  useEffect(() => {
    function restore() {
      try {
        enabled.current = localStorage.getItem(musicKey) === '1'
        quiet.current = localStorage.getItem(mutedKey) === '1'
        setMuted(quiet.current)
        for (const audio of bank.current.values()) audio.muted = quiet.current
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
      if (event.key !== musicKey || event.storageArea !== localStorage) return
      enabled.current = event.newValue === '1'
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
    load,
    playMusic,
    stopMusic,
    stopWord,
    muted,
    mute,
    rest,
    hold,
    release,
  }
}
export type Sound = ReturnType<typeof useSound>

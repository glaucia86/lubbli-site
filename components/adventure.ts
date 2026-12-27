import { useState } from 'react'
import type { Motion, View, Word } from '../scene'
import type { Sound } from './sound'

export type Mode = 'puddle' | 'stage'
export type Action = 'jump' | 'dance'
export type Step =
  | 'loading'
  | 'intro'
  | 'example'
  | 'turn'
  | 'cross'
  | 'cheer'
  | 'finish'
  | 'again'
  | 'hello'
  | 'idle'
  | 'jump'
  | 'dance'
  | 'hint'
type Cue = {
  pose: Motion['pose']
  actor?: 'teacher' | 'dino' | 'both'
  word?: Word
  duration?: number
  landed?: boolean
  next?: Step
}
const cues: Record<Step, Cue> = {
  loading: { pose: 'wait' },
  intro: { pose: 'hello', word: 'hello', duration: 1150, next: 'example' },
  example: { pose: 'jump', actor: 'teacher', word: 'jump', duration: 1500, next: 'turn' },
  turn: { pose: 'wait', actor: 'dino' },
  cross: { pose: 'jump', actor: 'dino', word: 'jump', duration: 1500, next: 'cheer' },
  cheer: { pose: 'cheer', duration: 1300, next: 'finish' },
  finish: { pose: 'wait' },
  again: { pose: 'jump', actor: 'dino', word: 'jump', duration: 1300, landed: true, next: 'finish' },
  hello: { pose: 'hello', word: 'hello', duration: 950, next: 'idle' },
  idle: { pose: 'wait' },
  jump: { pose: 'jump', actor: 'dino', word: 'jump', duration: 1300, next: 'idle' },
  dance: { pose: 'dance', actor: 'dino', word: 'dance', duration: 1900, next: 'idle' },
  hint: { pose: 'jump', actor: 'teacher', word: 'jump', duration: 1500, next: 'idle' },
}

// One clock for the scene, the spoken cue and the hand-off to the child.
// A pause freezes that clock, including halfway through a jump.
function createPlayer(sound: Sound, update: (step: Step) => void, caption: (word: Word) => void) {
  let view: View | undefined
  let pausedAt: number | undefined
  let offset = 0
  let resumeAudio: (() => void) | undefined
  let timer: number | undefined
  let step: Step = 'loading'
  let motion: Motion | undefined
  let pending: Action | undefined
  let last: Action = 'jump'
  const now = () => (pausedAt ?? performance.now()) - offset

  function schedule() {
    window.clearTimeout(timer)
    if (pausedAt !== undefined || !motion) return
    const { next } = cues[step]
    const duration = motion.duration
    if (!next || !duration) return
    const elapsed = now() - motion.start
    if (motion.talking && elapsed >= 650) motion.talking = false
    if (elapsed < duration) {
      timer = window.setTimeout(schedule, (motion.talking ? 650 : duration) - elapsed)
      return
    }
    if (step === 'cross') sound.ping()
    const target = !pending ? next : step === 'again' ? 'again' : pending
    pending = undefined
    play(target)
  }

  function play(target: Step) {
    step = target
    if (step === 'jump' || step === 'dance') last = step
    const cue =
      step === 'hint' && last === 'dance' ? { ...cues.dance, actor: 'teacher' as const } : cues[step]
    motion = {
      pose: cue.pose,
      actor: cue.actor ?? 'both',
      start: now(),
      duration: cue.duration,
      landed: cue.landed,
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
      talking: !!cue.word,
    }
    view?.motion(motion)
    const word = cue.word
    if (word) {
      caption(word)
      if (pausedAt === undefined) sound.say(word)
      else resumeAudio = () => sound.say(word)
    }
    update(step)
    schedule()
  }

  function pause() {
    if (pausedAt !== undefined) return
    pausedAt = performance.now()
    window.clearTimeout(timer)
    sound.hold()
  }

  function resume() {
    if (pausedAt === undefined) return
    offset += performance.now() - pausedAt
    pausedAt = undefined
    sound.release()
    resumeAudio?.()
    resumeAudio = undefined
    schedule()
  }

  function clear() {
    window.clearTimeout(timer)
    pending = undefined
    last = 'jump'
    step = 'loading'
    motion = undefined
    pausedAt = undefined
    resumeAudio = undefined
    sound.stopWord()
    sound.release()
  }

  return {
    attach(model: View) {
      view = model
      model.setClock(now)
      if (motion) model.motion(motion)
    },
    detach() {
      view?.dispose()
      view = undefined
    },
    start(mode: Mode) {
      pending = undefined
      play(mode === 'puddle' ? 'intro' : 'hello')
    },
    command(action: Action, mode: Mode) {
      if (pausedAt !== undefined) return
      if (mode === 'puddle') {
        if (step === 'turn') play('cross')
        else if (step === 'finish') play('again')
        else if (step === 'again') pending = action
      } else if (step === 'idle' || step === 'hello') play(action)
      else if (step === 'jump' || step === 'dance' || step === 'hint') pending = action
    },
    help(mode: Mode) {
      pending = undefined
      sound.stopWord()
      resume()
      play(mode === 'puddle' ? 'example' : 'hint')
    },
    pause,
    resume,
    clear,
    stop: clear,
  }
}

export function useAdventure(sound: Sound) {
  const [step, setStep] = useState<Step>('loading')
  const [word, setWord] = useState<Word>('hello')
  const [panel, setPanel] = useState<'menu' | 'rest' | null>(null)
  const [player] = useState(() => createPlayer(sound, setStep, setWord))
  return { step, word, panel, setPanel, player, sound }
}
export type Adventure = ReturnType<typeof useAdventure>

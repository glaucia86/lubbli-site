import { hatchTime, type HatchStage } from './hatch-pose'

// The story without pictures or sound. The screen, the table and the stills read the same turn,
// so moving from one to another never starts it over.
export type Item = 'leaf' | 'flower'
export type Drink = 'water' | 'juice'
export type Thing = Item | Drink
export type Beat =
  'egg' | 'born' | 'name' | 'nest' | 'lay' | 'order' | 'drink' | 'choose' | 'serve' | 'basket'
export type Story = {
  beat: Beat
  round: number
  taps: HatchStage
  laid: Item[]
  tries: number
  name?: string
  choice?: Drink
  missed?: Thing
}
export type Move =
  | { type: 'tap' | 'time' | 'next' | 'again' }
  | { type: 'name'; name: string }
  | { type: 'pick'; thing: Thing }

export const beginning: Story = { beat: 'egg', round: 0, taps: 0, laid: [], tries: 0 }
// A link to the drinks finds the nest already made.
export const atDrinks: Story = { ...beginning, beat: 'order', taps: 3, laid: ['leaf', 'flower'] }

// These beats play and move on. Every other one waits for the child.
export const beatTime: Partial<Record<Beat, number>> = { born: hatchTime[3], lay: 2600, drink: 3300 }

// What the dinosaur asks for changes with each round, and so does the right answer.
export function wanted({ beat, round, laid }: Story): Thing | undefined {
  if (beat === 'nest') return (round + laid.length) % 2 ? 'flower' : 'leaf'
  if (beat === 'order' || beat === 'drink') return round % 2 ? 'juice' : 'water'
}

// Left and right. Neither side is right every time.
export function options({ beat, round, laid }: Story): readonly [Thing, Thing] {
  if (beat === 'nest' || beat === 'lay') {
    const turn = beat === 'lay' ? laid.length - 1 : laid.length
    return (Math.floor(round / 2) + turn) % 2 ? ['flower', 'leaf'] : ['leaf', 'flower']
  }
  return round % 4 === 1 || round % 4 === 2 ? ['juice', 'water'] : ['water', 'juice']
}

export function advance(story: Story, move: Move): Story {
  const { beat, taps, laid, tries } = story
  if (move.type === 'again') return { ...beginning, round: story.round + 1, name: story.name }
  if (move.type === 'tap' && beat === 'egg') {
    const next = (taps + 1) as HatchStage
    return { ...story, taps: next, beat: next === 3 ? 'born' : 'egg' }
  }
  if (move.type === 'name' && beat === 'name') return { ...story, name: move.name, beat: 'nest' }
  if (move.type === 'time') {
    if (beat === 'born') return { ...story, beat: 'name' }
    if (beat === 'lay') return { ...story, beat: laid.length < 2 ? 'nest' : 'order' }
    if (beat === 'drink') return { ...story, beat: 'choose' }
  }
  if (move.type === 'next' && beat === 'serve') return { ...story, beat: 'basket' }
  if (move.type !== 'pick' || !options(story).includes(move.thing)) return story
  const { thing } = move
  if (beat === 'choose') return { ...story, beat: 'serve', choice: thing as Drink }
  if (beat !== 'nest' && beat !== 'order') return story
  if (thing !== wanted(story)) return { ...story, missed: thing, tries: tries + 1 }
  const done = { ...story, missed: undefined }
  return beat === 'nest'
    ? { ...done, beat: 'lay', laid: [...laid, thing as Item] }
    : { ...done, beat: 'drink' }
}

// One footprint for each finished moment: the egg, the nest and the drink.
export function footprints({ beat }: Story) {
  if (beat === 'basket') return 3
  if (beat === 'egg' || beat === 'born' || beat === 'name') return 0
  return beat === 'nest' || beat === 'lay' ? 1 : 2
}

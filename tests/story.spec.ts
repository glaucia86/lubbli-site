import { expect, test } from '@playwright/test'
import { storyCopy } from '../components/story-copy'
import { locales, playUrl } from '../content'
import {
  advance,
  beginning,
  footprints,
  options,
  wanted,
  type Move,
  type Story,
  type Thing,
} from '../scene/story-steps'

const play = (story: Story, ...moves: Move[]) => moves.reduce(advance, story)
const pick = (thing: Thing): Move => ({ type: 'pick', thing })
const tap: Move = { type: 'tap' }
const time: Move = { type: 'time' }
const born = (story: Story) => play(story, tap, tap, tap, time, { type: 'name', name: 'Mimi' })

test('the story goes from the egg to the basket and keeps what the child built', () => {
  let story = born(beginning)
  expect(story).toMatchObject({ beat: 'nest', name: 'Mimi', laid: [] })
  story = play(story, pick('leaf'), time, pick('flower'), time)
  expect(story).toMatchObject({ beat: 'order', laid: ['leaf', 'flower'] })
  story = play(story, pick('water'), time)
  expect(story.beat).toBe('choose')
  // Both drinks are right when the child is the one who orders.
  for (const drink of ['water', 'juice'] as const) {
    const served = play(story, pick(drink))
    expect(served).toMatchObject({ beat: 'serve', choice: drink })
    expect(footprints(play(served, { type: 'next' }))).toBe(3)
  }
})

test('the request decides the right answer, and a wrong one only asks again', () => {
  const seen = new Set<string>()
  let story = beginning
  for (let round = 0; round < 4; round++) {
    story = born(story)
    for (const beat of ['nest', 'nest', 'order']) {
      expect(story.beat).toBe(beat)
      const right = wanted(story)!
      const sides = options(story)
      const wrong = sides.find((thing) => thing !== right)!
      seen.add(right + (sides[0] === right ? ' left' : ' right'))
      const missed = play(story, pick(wrong))
      expect(missed).toMatchObject({ beat, missed: wrong, laid: story.laid })
      expect(wanted(missed)).toBe(right)
      story = play(missed, pick(right), time)
      expect(story.missed).toBeUndefined()
    }
    story = play(story, pick('juice'), { type: 'next' }, { type: 'again' })
  }
  expect([...seen].sort()).toEqual(
    ['flower', 'juice', 'leaf', 'water'].flatMap((thing) => [thing + ' left', thing + ' right']),
  )
})

test('taps out of turn change nothing', () => {
  expect(play(beginning, pick('leaf'), time, { type: 'next' })).toEqual(beginning)
  const nest = born(beginning)
  expect(play(nest, tap, time, pick('water'))).toEqual(nest)
})

for (const locale of locales) {
  test(
    'a family plays from the egg to the basket by keyboard and hears each request · ' + locale,
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript(() => {
        HTMLCanvasElement.prototype.getContext = () => null
        HTMLMediaElement.prototype.play = function () {
          const { dataset } = document.documentElement
          dataset.played = (dataset.played ?? '') + ' ' + this.src.split('/').pop()!.split('.')[0]
          return Promise.resolve()
        }
      })
      const t = storyCopy[locale]
      await page.goto(playUrl(locale))
      const story = page.locator('.story')
      const thing = (name: string) => story.locator(`[data-thing=${name}]`)
      const status = story.getByRole('status')
      await expect(story).toHaveAttribute('data-mode', 'still')
      for (let i = 0; i < 3; i++) await page.locator('#story-egg').press('Enter')
      await story.getByRole('button', { name: 'Mimi' }).press('Enter')

      await expect(story.locator('.story-speech')).toHaveText('A leaf, please!')
      await expect(status).toContainText('Mimi')
      await thing('flower').press('Enter')
      await expect(status).toHaveText(t.hint.leaf)
      await thing('leaf').press('Enter')
      await expect(status).toHaveText(t.laid.leaf)
      await expect(story.locator('.story-speech')).toHaveText('A flower, please!')
      await thing('flower').press('Enter')
      await expect(story).toHaveAttribute('data-beat', 'order')
      await thing('water').press('Enter')
      await expect(story).toHaveAttribute('data-beat', 'choose')
      await thing('juice').press('Enter')
      await story.locator('.story-longer').press('Enter')
      await page.locator('#story-next').press('Enter')
      await expect(status).toHaveText(t.basket)
      await expect(story.locator('.story-prints')).toHaveAccessibleName(`${t.prints}: 3/3`)
      await expect(page.locator('html')).toHaveAttribute(
        'data-played',
        ' egg-crack egg-peek egg-hatch leaf-please leaf-please leaf-thanks flower-please flower-thanks' +
          ' water-please water-thanks which-drink juice-please ask-juice',
      )
      // The game has no prices, forms or links for parents inside it.
      await expect(story.locator('a, input, form')).toHaveCount(0)
      await expect(story).not.toContainText('R$')
      // Another round asks for the flower first.
      await page.locator('#story-again').press('Enter')
      for (let i = 0; i < 3; i++) await page.locator('#story-egg').press('Enter')
      await story.getByRole('button', { name: 'Pip' }).press('Enter')
      await expect(story.locator('.story-speech')).toHaveText('A flower, please!')
    },
  )
}

test('the link to the drinks finds the nest ready, and changing languages keeps the turn', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('pt-br/jogar/#water')
  const story = page.locator('.story')
  await expect(story).toHaveAttribute('data-beat', 'order')
  await story.locator('[data-thing=juice]').click()
  await page.locator('#lang').press('Enter')
  await page.locator('#languages button[lang="es"]').press('Enter')
  await expect(page).toHaveURL('es/jugar/')
  await expect(story.getByRole('status')).toHaveText(storyCopy.es.hint.water)
  await expect(story).toHaveAttribute('data-beat', 'order')
})

test('a phone that can’t keep up gets the pictures and keeps the turn', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Headless WebGL is only guaranteed in Chromium.')
  // Report five frames per second without slowing the test down.
  await page.addInitScript(() => {
    let time = 0
    window.requestAnimationFrame = (draw) => window.setTimeout(() => draw((time += 200)), 4)
    window.cancelAnimationFrame = (id) => window.clearTimeout(id)
  })
  await page.goto('pt-br/jogar/')
  const story = page.locator('.story')
  await page.locator('#story-egg').click()
  await expect(story).toHaveAttribute('data-mode', 'live', { timeout: 30_000 })
  await expect(story).toHaveAttribute('data-mode', 'still', { timeout: 30_000 })
  await expect(story.locator('canvas')).toBeHidden()
  const picture = story.locator('.story-stage > img')
  await expect(picture).toHaveAttribute('src', '/assets/story-egg-1.webp')
  // The egg in the picture answers too, and the story goes on.
  await picture.click()
  await expect(picture).toHaveAttribute('src', '/assets/story-egg-2.webp')
  await page.locator('#story-egg').click()
  await story.getByRole('button', { name: 'Mimi' }).click()
  await story.locator('[data-thing=leaf]').click()
  await expect(story.locator('.story-speech')).toHaveText('A flower, please!')
})

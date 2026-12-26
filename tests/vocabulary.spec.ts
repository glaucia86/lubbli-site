import { expect, test, type Locator, type Page } from '@playwright/test'
import { copies, type Locale } from '../content'

test.use({ reducedMotion: 'reduce' })

async function changeLanguage(page: Page, locale: Locale) {
  await page.locator('#lang, #family-lang').press('Enter')
  await page.locator(`#languages button[lang="${locale}"]`).press('Enter')
  await expect(page.locator('html')).toHaveAttribute('lang', locale)
}

async function expectBasket(game: Locator, stage: string, fruit: string) {
  await expect(game).toHaveAttribute('data-stage', stage)
  await expect(game).toHaveAttribute('data-basket', fruit)
}

async function expectLayout(game: Locator) {
  await expect(game).toBeVisible()
  const controls = game.locator('button:visible, a:visible')
  await expect(controls.first()).toBeVisible()
  for (const control of await controls.all()) {
    await expect(control).toHaveAccessibleName(/\S/)
    const size = await control.evaluate((el) => {
      const { width, height } = el.getBoundingClientRect()
      return Math.min(width, height)
    })
    expect(size, await control.innerText()).toBeGreaterThanOrEqual(44)
  }
  await expect
    .poll(() =>
      game.evaluate(
        (el) =>
          el.scrollWidth <= el.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    )
    .toBe(true)
}

test('the home picnic continues in Families by keyboard and opens example 04', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = async function () {
      await play.call(this)
      if (this.src.includes('.wav?v=')) document.documentElement.dataset.spoken = this.src
    }
  })
  async function hear(phrase: string, file: string) {
    const button = page.locator('button.fruit-say')
    await expect(button).toHaveText(phrase)
    await button.press('Enter')
    const clip = new RegExp('/' + file + '[.]wav[?]v=')
    await expect(page.locator('html')).toHaveAttribute('data-spoken', clip)
  }

  await page.goto('pt-br.html#words')
  await expect(page.locator('#motion')).toHaveAttribute('aria-label', copies['pt-BR'].resumeScene)
  const game = page.locator('.fruit-game')
  const apple = game.locator('[data-fruit="apple"]')
  const banana = game.locator('[data-fruit="banana"]')
  await expect(page.locator('#words .topic-list')).toHaveCount(0)
  await expectBasket(game, 'listen', '')
  await expectLayout(game)
  await hear('Apple, please!', 'apple-please')
  await banana.press('Enter')
  await expectBasket(game, 'hint', '')
  await expect(game.locator('.fruit-prompt')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(apple).toBeFocused()
  await changeLanguage(page, 'es')
  await expect(page).toHaveURL('es.html#words')
  await expectBasket(game, 'hint', '')
  await apple.press('Space')
  await expectBasket(game, 'ready', 'apple')
  await changeLanguage(page, 'en')
  await expect(page).toHaveURL('./#words')
  await expectBasket(game, 'ready', 'apple')
  await expectLayout(game)
  await game.locator('.fruit-continue').press('Enter')

  await expect(page).toHaveURL(
    (url) => url.pathname.endsWith('/familias.html') && url.searchParams.get('lang') === 'en',
  )
  await expectBasket(game, 'choose', 'apple')
  await hear('Apple or banana?', 'which-fruit')
  await expect(game).toBeInViewport()
  await expect(page.locator('#back')).toHaveAttribute('href', /#words$/)
  const sharedUrl = page.url()

  await changeLanguage(page, 'pt-BR')
  await expectBasket(game, 'choose', 'apple')
  await banana.press('Enter')
  await expectBasket(game, 'give', 'apple')
  const give = game.locator('.fruit-give')
  await expect(give).toContainText(/banana/i)
  const before = await give.innerText()
  await changeLanguage(page, 'es')
  await expectBasket(game, 'give', 'apple')
  await expect(give).not.toHaveText(before)
  await expect(give).toContainText(/banana/i)
  await hear('Banana, please!', 'banana-please')
  await give.press('Enter')
  await expectBasket(game, 'done', 'apple,banana')
  await hear('Thank you!', 'fruit-thanks')
  await changeLanguage(page, 'en')
  await expectBasket(game, 'done', 'apple,banana')
  await expectLayout(game)
  await game.locator('.fruit-hub').press('Enter')
  const hub = page.locator('#parent-hub')
  await expect(hub).toBeInViewport()
  await expect(hub.getByRole('button', { pressed: true })).toContainText('04')
  await expect(hub.locator('#hub-week')).toContainText('Apple or banana?')

  // A shared link must not carry over the first family's turn.
  const visitor = await page.context().newPage()
  await visitor.goto(sharedUrl)
  const firstRound = visitor.locator('.fruit-game')
  await expectBasket(firstRound, 'listen', '')
  await firstRound.locator('[data-fruit="banana"]').press('Enter')
  await expectBasket(firstRound, 'hint', '')
  await visitor.close()
})

test('a direct visit starts both rounds, even without audio or sensors', async ({ page, hasTouch }) => {
  await page.addInitScript(() => {
    let interrupted = false
    HTMLMediaElement.prototype.play = async function () {
      if (!interrupted && this.src.includes('apple-please.wav')) {
        interrupted = true
        throw new DOMException('Playback interrupted', 'AbortError')
      }
      throw new DOMException('Missing audio', 'NotSupportedError')
    }
    if (navigator.mediaDevices) {
      Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
        value() {
          document.documentElement.dataset.sensor = 'requested'
          throw new Error('The fruit basket does not need the microphone or camera')
        },
      })
    }
  })
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('familias.html?lang=pt-BR#family-heading')
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await expect(page.locator('.topic-game')).toHaveCount(0)
  const game = page.locator('#fruit-basket .fruit-game')
  const apple = game.locator('[data-fruit="apple"]')
  const activate = (locator: Locator) => (hasTouch ? locator.tap() : locator.click())
  await expectBasket(game, 'listen', '')
  await expectLayout(game)
  const bubble = game.locator('button.fruit-say')
  await bubble.press('Enter')
  await expect(bubble).toBeVisible()
  await activate(bubble)
  await expect(game.locator('div.fruit-say')).toHaveText('Apple, please!')
  // A double click on the request must not choose the child's snack as well.
  await apple.dblclick()
  await expectBasket(game, 'choose', 'apple')
  await expectLayout(game)
  await activate(apple)
  await expectBasket(game, 'give', 'apple')
  await changeLanguage(page, 'en')
  for (const [width, height] of [
    [390, 844],
    [844, 390],
    [800, 1280],
    [1280, 800],
    [820, 1180],
    [1180, 820],
  ]) {
    await page.setViewportSize({ width, height })
    await expectBasket(game, 'give', 'apple')
    await expect(game.locator('.fruit-give')).toContainText(/apple/i)
    await expectLayout(game)
  }
  await game.locator('.fruit-give').dblclick()
  await expectBasket(game, 'done', 'apple,apple')
  await expect(game).toBeInViewport()
  await expect(page).not.toHaveURL(/#parent-hub$/)
  await activate(game.locator('.fruit-repeat'))
  await expectBasket(game, 'listen', '')
  await expect(page.locator('html')).not.toHaveAttribute('data-sensor', 'requested')
  await activate(apple)
  await expectBasket(game, 'choose', 'apple')
  await page.reload()
  await expectBasket(game, 'listen', '')
})

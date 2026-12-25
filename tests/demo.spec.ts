import { test, expect } from '@playwright/test'

test('pause freezes the jump, rest and sound are independent, and replay starts a fresh turn', async ({
  page,
}) => {
  await page.clock.install()
  await page.goto('./')
  await expect(page.locator('#motion')).toBeVisible()
  const launch = page.locator('#play-puddle')
  const scene = page.locator('#stage')
  const jump = scene.locator('[data-cmd=jump]')
  await launch.press('Enter')
  await expect(scene).toHaveAttribute('data-mode', 'puddle')
  await expect(scene.locator('canvas')).toBeVisible()
  await expect(jump).toBeEnabled()
  await jump.press('Enter')
  await expect(scene).toHaveAttribute('data-step', 'cross')
  await page.clock.fastForward(450)
  await scene.locator('#pause-star').press('Enter')
  const volume = scene.locator('.play-volume')
  await volume.click()
  await expect(volume).toHaveAttribute('aria-pressed', 'false')
  await scene.locator('#rest-play').click()
  await page.clock.fastForward(8000)
  await expect(scene).toHaveAttribute('data-panel', 'rest')
  await expect(scene).toHaveAttribute('data-step', 'cross')
  await scene.locator('#resume-play').click()
  await expect(scene).toHaveAttribute('data-step', 'finish')
  await expect(scene.locator('#at-home')).toHaveAttribute(
    'href',
    '/lubbli-site/familias.html?lang=en#play-at-home',
  )
  await scene.locator('#repeat').click()
  await expect(scene).toHaveAttribute('data-step', 'intro')
  await expect(volume).toHaveAttribute('aria-pressed', 'false')
  await page.goBack()
  await expect(scene).toBeHidden()
  await expect(launch).toBeFocused()
})

test('illustrated help repeats the example and hands play back in the selected language', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    const canvas = HTMLCanvasElement.prototype
    canvas.getContext = new Proxy(canvas.getContext, {
      apply(target, element, args) {
        return args[0].includes('webgl') ? null : Reflect.apply(target, element, args)
      },
    })
  })
  await page.goto('pt-br.html')
  await expect(page.locator('#webar .table-tip')).toBeVisible()
  await page.locator('#play-puddle').click()
  const scene = page.locator('#stage')
  await expect(scene.locator('#static img')).toBeVisible()
  await expect(scene).toHaveAttribute('data-step', 'turn')
  await scene.locator('#pause-star').click()
  await scene.locator('#help-play').click()
  await expect(scene).toHaveAttribute('data-step', 'example')
  await expect(scene.locator('output')).toHaveText('Jump!')
  await expect(scene).toHaveAttribute('data-step', 'turn')
  await scene.locator('[data-cmd=jump]').click()
  await scene.locator('#at-home').click()
  await expect(page).toHaveURL('familias.html?lang=pt-BR#play-at-home')
  await expect(page.locator('#play-at-home')).toBeInViewport()
  await expect(page.locator('.family-instructions')).toContainText('Jump!')
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
})

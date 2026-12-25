import { expect, test } from '@playwright/test'

test('families can explore a fictional week, switch languages and get back to Two cups', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  if (isMobile) await page.setViewportSize({ width: 320, height: 670 })
  await page.goto('pt-br.html#family')
  const teaser = page.locator('#parent-teaser')
  await expect(teaser).toContainText('Premium')
  await expect(teaser.locator('strong[lang="en"]')).toHaveText(['Water, please!', 'Juice, please!'])
  const preview = teaser.getByRole('link')
  await expect(preview).toHaveCount(1)
  await expect(preview).toHaveAccessibleName('Ver uma semana de exemplo')
  await expect(teaser.getByRole('heading')).toHaveText('Como pedir uma bebida')
  await teaser.scrollIntoViewIfNeeded()
  expect(
    await teaser.evaluate((el) => {
      const { left, top, height } = el.getBoundingClientRect()
      return (
        document.elementFromPoint(left + 12, top + height / 2)?.closest('a') === el.querySelector('a')
      )
    }),
  ).toBe(true)
  await preview.press('Enter')

  const hub = page.locator('#parent-hub')
  const week = hub.locator('#hub-week')
  await expect(page).toHaveURL('familias.html?lang=pt-BR#parent-hub')
  await expect(hub).toBeInViewport()
  await expect(hub).toContainText('dados fictícios')
  await expect(hub.getByRole('button', { pressed: true })).toContainText('Dois copos')
  await expect(week.locator('strong[lang="en"]')).toHaveText([
    'water',
    'Juice, please!',
    'Water or juice?',
  ])
  await hub.getByRole('button', { name: /04/ }).press('Enter')
  await expect(week.locator('strong[lang="en"]')).toHaveText([
    'apple',
    'Banana, please!',
    'Apple or banana?',
  ])

  for (const [lang, sample, game, idea, back] of [
    ['en', 'Fictional examples', 'fruit basket', 'Draw both fruits', '/lubbli-site/#family'],
    [
      'es',
      'datos ficticios',
      'cesta de frutas',
      'Dibujen las dos frutas',
      '/lubbli-site/es.html#family',
    ],
    [
      'pt-BR',
      'dados fictícios',
      'cesta de frutas',
      'Desenhem as duas frutas',
      '/lubbli-site/pt-br.html#family',
    ],
  ]) {
    await page.locator('#family-lang').click()
    await page.locator(`#languages button[lang="${lang}"]`).click()
    await expect(page).toHaveURL('familias.html?lang=' + lang + '#parent-hub')
    await expect(hub).toContainText(sample)
    await expect(hub.getByRole('button', { pressed: true })).toContainText(game)
    await expect(week).toContainText(idea)
    await expect(hub.getByRole('link')).toHaveAttribute('href', back)
    await expect(hub.locator('input, form, iframe')).toHaveCount(0)
    expect(await hub.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  }
  await hub.getByRole('button', { name: /03/ }).click()
  await expect(week).toContainText('Water or juice?')
  await page.emulateMedia({ media: 'print' })
  await expect(hub).toBeHidden()
  await page.emulateMedia({ media: 'screen' })
  await hub.getByRole('link').click()
  await expect(page).toHaveURL('pt-br.html#family')
  await expect(page.locator('#family')).toBeInViewport()
})

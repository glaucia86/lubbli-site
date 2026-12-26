import { expect, test } from '@playwright/test'
import { activityUrl } from '../content'

test('parents explicitly open Brazilian Android prices in any language without choosing a plan', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 700 })
  await page.goto('en/families/#plans')
  const plans = page.locator('#plans')
  const control = plans.getByRole('button', { name: 'View Android plans for Brazil' })
  await expect(control).toHaveAttribute('aria-expanded', 'false')
  await expect(plans).not.toContainText('R$')
  await control.press('Enter')
  await expect(page).toHaveURL(/#android-brasil$/)
  const comparison = plans.locator('#android-brasil')
  const cards = comparison.getByRole('article')
  for (const [lang, market, voice, skills, family, ending, show] of [
    [
      'en',
      'Android in Brazil',
      'voice recognition',
      'grammar',
      'three child profiles',
      'paid access ends',
      'View Android plans for Brazil',
    ],
    [
      'pt-BR',
      'Android no Brasil',
      'reconhecimento de voz',
      'gramática',
      'três perfis infantis',
      'acesso pago terminar',
      'Ver planos para Android no Brasil',
    ],
    [
      'es',
      'Android en Brasil',
      'reconocimiento de voz',
      'gramática',
      'tres perfiles infantiles',
      'terminar el acceso de pago',
      'Ver planes para Android en Brasil',
    ],
  ] as const) {
    if (lang !== 'en') {
      await page.locator('#family-lang').click()
      await page.locator('#languages button[lang="' + lang + '"]').click()
    }
    await expect(page).toHaveURL(activityUrl(lang) + '#android-brasil')
    await expect(plans.getByRole('button')).toHaveAttribute('aria-expanded', 'true')
    await expect(comparison).toContainText(market)
    await expect(cards).toHaveCount(3)
    await expect(cards.locator('.plan-rate strong')).toHaveText(
      lang === 'en' ? ['R$0.00', 'R$39.90', 'R$59.90'] : ['R$ 0,00', 'R$ 39,90', 'R$ 59,90'],
    )
    await expect(comparison.locator('.plans-extra strong')).toHaveText(
      lang === 'en' ? 'R$20.00' : 'R$ 20,00',
    )
    await expect(cards.nth(0)).toContainText('Magic Nest')
    await expect(cards.nth(0)).toContainText(voice)
    await expect(cards.nth(1)).toContainText(skills)
    await expect(cards.nth(1)).toContainText(voice)
    await expect(cards.filter({ hasText: 'Parent Hub' })).toHaveCount(1)
    await expect(cards.nth(2)).toContainText('Parent Hub')
    await expect(comparison).toContainText(family)
    await expect(comparison).toContainText('Together')
    await expect(comparison).toContainText(ending)
    await expect(comparison.locator('button,form,input,iframe')).toHaveCount(0)
    await expect(page.locator('iframe')).toHaveCount(0)
    expect(await plans.evaluate((section) => section.scrollWidth <= section.clientWidth)).toBe(true)
    await plans.getByRole('button').click()
    await expect(page).toHaveURL(activityUrl(lang) + '#plans')
    await expect(plans).not.toContainText('R$')
    await plans.getByRole('button', { name: show }).click()
  }
})

test('a Brazilian Android comparison link keeps the family game printable and fits tablet rotation', async ({
  page,
}) => {
  await page.goto('pt-br/familias/#android-brasil')
  const plans = page.locator('#plans')
  await expect(plans.getByRole('article')).toHaveCount(3)
  for (const [width, height] of [
    [800, 1280],
    [1280, 800],
  ]) {
    await page.setViewportSize({ width, height })
    await expect(plans).toContainText('R$ 39,90')
    expect(await plans.evaluate((section) => section.scrollWidth <= section.clientWidth)).toBe(true)
  }
  await page.emulateMedia({ media: 'print' })
  await expect(plans).toBeHidden()
  await expect(page.locator('#family-sheet')).toBeVisible()
})

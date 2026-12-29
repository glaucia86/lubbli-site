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

for (const [locale, intro, free, demo, same, support, extra, profiles] of [
  [
    'en',
    /in development.*Android in Brazil.*first three 3D adventures.*four lessons each/,
    /first three 3D adventures.*four lessons each/,
    /standalone.*adventure 07.*full adventure.*paid plans/,
    /same English course/,
    [/by skill/, /weekly summary/, /personalized ideas.*away from the screen/i],
    /course is the same.*full AR.*Parent Hub/,
    /All plans, including the free plan.*three child profiles per family/,
  ],
  [
    'pt-BR',
    /em desenvolvimento.*Android, no Brasil.*três primeiras aventuras em 3D.*quatro lições cada/,
    /três primeiras aventuras em 3D.*quatro lições cada/,
    /avulsa.*aventura 07.*aventura completa.*planos pagos/,
    /mesmo curso de inglês/,
    [/por habilidade/, /resumo semanal/, /ideias personalizadas.*fora da tela/i],
    /curso é o mesmo.*RA completa.*Parent Hub/,
    /Todos os planos, inclusive o gratuito.*três perfis infantis por família/,
  ],
  [
    'es',
    /en desarrollo.*Android, en Brasil.*tres primeras aventuras en 3D.*cuatro lecciones cada una/,
    /tres primeras aventuras en 3D.*cuatro lecciones cada una/,
    /independiente.*aventura 07.*aventura completa.*planes de pago/,
    /mismo curso de inglés/,
    [/por habilidad/, /resumen semanal/, /ideas personalizadas.*fuera de la pantalla/i],
    /curso es el mismo.*RA completa.*Parent Hub/,
    /Todos los planes, incluido el gratuito.*tres perfiles infantiles por familia/,
  ],
] as const) {
  test(
    'parents can tell what is free and what Premium adds to the same course · ' + locale,
    async ({ page }) => {
      await page.goto(activityUrl(locale) + '#plans')
      const plans = page.locator('#plans')
      await expect(plans.locator('.plans-intro p')).toHaveText(intro)
      await plans.getByRole('button').press('Enter')
      const start = plans.locator('[data-plan=start] li')
      const premium = plans.locator('[data-plan=premium] li')
      await expect(start.filter({ hasText: free })).toHaveCount(1)
      await expect(start.filter({ hasText: demo })).toHaveCount(1)
      await expect(premium.first()).toHaveText(same)
      for (const benefit of support) await expect(premium.filter({ hasText: benefit })).toHaveCount(1)
      await expect(plans.locator('.plans-extra')).toHaveText(extra)
      const family = plans.locator('.plans-notes p').first()
      await expect(family).toHaveText(profiles)
      await expect(family).toHaveText(/Together/)
      // The island above has 12 adventures. Here, the free plan counts lessons per adventure.
      await expect(plans).not.toContainText('12')
    },
  )
}

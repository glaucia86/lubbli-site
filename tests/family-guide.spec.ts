import { expect, test } from '@playwright/test'
import { activityUrl, copies, home, locales } from '../content'

test.use({ reducedMotion: 'reduce' })

test('the family shortcut works before playing and keeps the app invitation separate from prices', async ({
  page,
}) => {
  await page.goto('pt-br/')
  await expect(page.locator('#motion')).toHaveAttribute('aria-label', copies['pt-BR'].resumeScene)
  await page.locator('header a[href$="#family-guide"]:visible').first().press('Enter')
  await expect(page).toHaveURL('pt-br/familias/#family-guide')
  const guide = page.locator('#family-guide')
  await expect(guide.getByRole('heading', { level: 1 })).toHaveText(
    'Um app para crianças aprenderem inglês',
  )
  await expect(guide).toBeInViewport()
  await expect(guide.locator('a.btn')).toHaveAttribute(
    'href',
    /(?:pt-br\/jogar\/#water|#launch|^https:\/\/play\.google\.com\/store\/apps\/details\?id=.+)$/,
  )
  await expect(guide.locator('nav a')).toHaveCount(3)
  for (const area of ['parent-hub', 'lessons', 'plans']) {
    await guide.locator('a[href="#' + area + '"]').press('Enter')
    await expect(page).toHaveURL('pt-br/familias/#' + area)
    await expect(page.locator('#' + area)).toBeInViewport()
  }
  await expect(page.locator('#plans button[aria-controls="android-brasil"]')).toHaveAttribute(
    'aria-expanded',
    'false',
  )
  await expect(page.locator('iframe, input[type="email"]')).toHaveCount(0)
})

for (const locale of locales) {
  test(
    'parents can explore the FAQ by keyboard and find the right language · ' + locale,
    async ({ page }) => {
      const copy = copies[locale]
      await page.goto(activityUrl(locale) + '#faq')
      const groups = page.locator('.faq-topics button')
      const answers = page.locator('#faq-answers details')
      await expect(groups).toHaveText(copy.faqTopics)
      for (const [index, count] of [5, 4, 7].entries()) {
        await groups.nth(index).press('Enter')
        await expect(groups.nth(index)).toHaveAttribute('aria-pressed', 'true')
        await expect(answers).toHaveCount(count)
        const answer = answers.nth(index === 0 ? 3 : 1)
        await answer.locator('summary').press('Enter')
        await expect(answer.locator('p')).toBeVisible()
        if (index === 0) {
          await expect(answer.locator('p')).toHaveText(/Water, please!.*Pr[eé]-A1.*A1.*A2/)
          await expect(answer).not.toContainText(/B1|B2|C1/)
          await expect(answer.locator('a')).toHaveAttribute('href', '#lessons')
        } else if (index === 1) {
          await expect(answer).toContainText(/Android.*Jump!.*Dance!.*Hello!/)
        } else {
          await expect(answer.locator('a')).toHaveAttribute('href', '#plans')
          await expect(answers.nth(2).locator('a')).toHaveAttribute('href', '#parent-hub')
        }
      }
      await expect(page.locator('body')).not.toContainText('R$')
      await expect(page.locator('iframe')).toHaveCount(0)
      await expect(page.locator('#faq')).toBeInViewport()
    },
  )
}

for (const [locale, today, free, island, same, extra, profiles, adult, planned] of [
  [
    'en',
    /Today.*browser/,
    /first three 3D adventures.*12 lessons/,
    /whole first island.*12 adventures/,
    /same English course/,
    /Premium adds full AR.*Parent Hub/,
    /All plans, including the free plan.*three child profiles per family/,
    /no one at home speaks English.*tap the speech bubble/,
    /In the app, we plan.*Portuguese or Spanish/,
  ],
  [
    'pt-BR',
    /Hoje.*navegador/,
    /três primeiras aventuras em 3D.*12 lições/,
    /primeira ilha inteira.*12 aventuras/,
    /mesmo curso de inglês/,
    /Premium acrescenta RA completa.*Parent Hub/,
    /Todos os planos, inclusive o gratuito.*três perfis infantis por família/,
    /ninguém em casa fala inglês.*toquem no balão/,
    /No app, planejamos.*português ou espanhol/,
  ],
  [
    'es',
    /Hoy.*navegador/,
    /tres primeras aventuras en 3D.*12 lecciones/,
    /primera isla completa.*12 aventuras/,
    /mismo curso de inglés/,
    /Premium añade la RA completa.*Parent Hub/,
    /Todos los planes, incluido el gratuito.*tres perfiles infantiles por familia/,
    /en casa nadie habla inglés.*toquen el globo/,
    /En la app, tenemos previsto.*portugués o español/,
  ],
] as const) {
  test(
    'the FAQ explains the free start, the family limit and the first steps · ' + locale,
    async ({ page }) => {
      const copy = copies[locale]
      await page.goto(activityUrl(locale) + '#faq')
      async function answer(topic: number, question: string) {
        await page.locator('.faq-topics button').nth(topic).click()
        const item = page.locator('#faq-answers details').filter({ hasText: question })
        await item.locator('summary').press('Enter')
        await expect(item.locator('p')).toBeVisible()
        return item.locator('p')
      }
      const start = await answer(2, copy.q11)
      for (const fact of [today, free, island]) await expect(start).toHaveText(fact)
      const plans = await answer(2, copy.q6)
      for (const fact of [same, extra]) await expect(plans).toHaveText(fact)
      await expect(await answer(2, copy.q13)).toHaveText(profiles)
      const reading = await answer(0, copy.q2)
      for (const fact of [adult, planned]) await expect(reading).toHaveText(fact)
    },
  )
}

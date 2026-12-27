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
  await expect(guide.getByRole('heading', { level: 1 })).toHaveText('Inglês em família')
  await expect(guide).toBeInViewport()
  await expect(guide.locator('a.btn')).toHaveAttribute(
    'href',
    /(?:pt-br\/#family|#launch|^https:\/\/play\.google\.com\/store\/apps\/details\?id=.+)$/,
  )
  await expect(guide.locator('nav a')).toHaveCount(3)
  for (const area of ['play-at-home', 'parent-hub', 'plans']) {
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
      await page.goto(home(locale) + '#faq')
      await expect(page.locator('#motion')).toHaveAttribute('aria-label', copy.resumeScene)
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
          await expect(answer).toContainText(/A1.*A2.*B1.*B2.*C1/)
          await expect(answer.locator('a')).toHaveAttribute('href', '#lessons')
        } else if (index === 1) {
          await expect(answer).toContainText(/Android.*Jump!.*Dance!.*Hello!/)
        } else {
          await expect(answer.locator('a')).toHaveAttribute('href', activityUrl(locale) + '#plans')
          await expect(answers.nth(2).locator('a')).toHaveAttribute(
            'href',
            activityUrl(locale) + '#parent-hub',
          )
        }
      }
      await expect(page.locator('body')).not.toContainText('R$')
      await expect(page.locator('iframe')).toHaveCount(0)
      await expect(page.locator('#faq')).toBeInViewport()
    },
  )
}

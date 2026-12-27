import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { cancelUrl, locales, privacyUrl, siteOrigin } from '../content'
import copy from '../content/cancel.json'

for (const locale of locales) {
  test('cancel launch alert from the confirmation email in ' + locale, async ({ page }) => {
    const url = cancelUrl(locale)
    const mail = readFileSync('docs/brevo/confirm-' + locale + '.html', 'utf8')
    expect(mail).toContain('href="{{ doubleoptin }}"')
    expect(mail).toContain('href="' + siteOrigin + url + '"')
    expect(mail).not.toContain('{{ unsubscribe }}')
    const requests: string[] = []
    await page.route('https://avisos.lubbli.com/**', (route) => {
      const { code } = route.request().postDataJSON()
      requests.push(code || 'request')
      const ok = code === '12345678'
      return route.fulfill({
        status: !code ? 202 : ok ? 200 : 422,
        headers: { 'Access-Control-Allow-Origin': '*' },
        json: { status: !code ? 'requested' : ok ? 'removed' : 'invalid' },
      })
    })
    await page.goto(url)
    const t = copy[locale]
    await expect(page.locator('h1')).toHaveText(t.title)
    await expect(page.locator('.cancel-policy')).toHaveAttribute('href', privacyUrl(locale) + '#email')
    expect(requests).toEqual([])
    if (
      process.env.GITHUB_REF !== 'refs/heads/main' &&
      (await page.locator('main a[href^="mailto:"]').count())
    )
      return
    const email = page.locator('input[type=email]')
    const demo = await email.evaluate((el) => (el as HTMLInputElement).readOnly)
    if (process.env.GITHUB_REF === 'refs/heads/main') expect(demo).toBe(false)
    if (!demo) await email.fill('familia@example.com')
    await page.getByRole('button', { name: t.request }).click()
    const code = page.locator('input[name=code]')
    await code.fill('00000000')
    await code.press('Enter')
    await expect(page.locator('form [role=alert]')).toHaveText(t.invalid)
    await code.fill('12345678')
    await code.press('Enter')
    await expect(page.locator('h1')).toHaveText(t.done)
    expect(requests).toEqual(demo ? [] : ['request', '00000000', '12345678'])
  })
}

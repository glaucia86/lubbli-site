// Render link previews from the static home pages. Run after building, then rebuild to publish.
import { chromium } from 'playwright'
import { extname } from 'node:path'

const browser = await chromium.launch({ channel: 'chromium', args: ['--disable-gpu'] })
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  })
  // Serve the export locally without running the app, including the embedded 3D player.
  await page.route('**/*', async (route) => {
    const { pathname } = new URL(route.request().url())
    if (!['.html', '.css', '.woff2', '.svg', '.webp'].includes(extname(pathname))) return route.abort()
    await route.fulfill({ path: 'out' + pathname })
  })
  for (const lang of ['pt-br', 'en', 'es']) {
    await page.goto('http://localhost/' + lang + '/index.html', { waitUntil: 'domcontentloaded' })
    await page.addStyleTag({
      content: `
      .nav, .mobile-dock, .entry, .headline p, .hero .wave, .hero-note, .more, #motion, .hero::after { display: none }
      .hero { grid-template: 'headline' auto / 42%; height: 630px; padding: 0; }
      .headline { padding-left: 50px }
      .headline::before { content: ''; display: block; height: 77px; width: 212px;
        background: url(/assets/lubbli.svg) center / contain no-repeat; margin-bottom: 27px; transform: rotate(-4deg); }
      .headline h1 { font-size: 47px; }
      .hero .hero-table { --table: 80cqw; bottom: 0; }
      .hero #hi { top: -4.5% }
      #hi .bubble { font-size: 41px }
    `,
    })
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(Array.from(document.querySelectorAll('.hero img'), (img) => img.decode()))
    })
    if (!(await page.locator('#art').isVisible()))
      throw new Error('Build the home pages and their assets first.')
    await page.locator('.hero').screenshot({
      path: 'public/assets/share-' + lang + '.jpg',
      type: 'jpeg',
      quality: 91,
    })
  }
} finally {
  await browser.close()
}

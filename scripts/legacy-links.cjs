// GitHub Pages serves files without a Next.js server. Fragments are only available in the browser.
const { writeFileSync } = require('node:fs')
const { activityUrl, home, privacyUrl, sections, siteOrigin, storyUrl } = require('../content/routes.ts')

const locales = Object.keys(sections)
function alias(file, path, fallback) {
  const targets = Object.fromEntries(locales.map((locale) => [locale.toLowerCase(), path(locale)]))
  const links = locales.map((locale) => `<a hreflang="${locale}" href="${path(locale)}">${locale}</a>`)
  writeFileSync(
    'out/' + file,
    `<!doctype html>
<html lang="${fallback}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>Lubbli</title>
<link rel="canonical" href="${siteOrigin}${path(fallback)}">
<script>
  const paths = ${JSON.stringify(targets)}
  const url = new URL(location.href)
  const key = (url.searchParams.get('lang') || '').toLowerCase()
  url.pathname = Object.hasOwn(paths, key) ? paths[key] : paths['${fallback.toLowerCase()}']
  url.searchParams.delete('lang')
  location.replace(url)
</script></head>
<body><h1>Lubbli</h1><nav>${links.join(' · ')}</nav></body></html>
`,
  )
}

alias('familias.html', activityUrl, 'pt-BR')
for (const locale of locales) {
  const prefix = locale === 'en' ? '' : locale.toLowerCase() + '/'
  if (prefix) alias(locale.toLowerCase() + '.html', home, locale)
  alias(prefix + 'about.html', storyUrl, locale)
  alias(prefix + 'privacy.html', privacyUrl, locale)
}

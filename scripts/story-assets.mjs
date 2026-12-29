// Renders the story's stills, or its Quick Look source with a path as the argument.
// Run `node scripts/story-assets.mjs` after changing the scene, then `uv run scripts/export-usdz.py story`.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { resolve, sep } from 'node:path'
import { chromium } from '@playwright/test'
import ts from 'typescript'

const root = resolve(import.meta.dirname, '..')
const page = `<script type="importmap">{"imports":{
  "three":"/node_modules/three/build/three.module.js",
  "three/addons/":"/node_modules/three/examples/jsm/"}}</script>
  <canvas style="display:block;width:1320px;height:840px"></canvas>`
const server = createServer((request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost')
  if (pathname === '/') return response.setHeader('Content-Type', 'text/html').end(page)
  const file = resolve(root, decodeURIComponent(pathname).slice(1))
  response.setHeader('Content-Type', 'text/javascript')
  if (!file.startsWith(root + sep)) return response.writeHead(404).end()
  if (existsSync(file + '.ts')) {
    const compilerOptions = { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext }
    return response.end(
      ts.transpileModule(readFileSync(file + '.ts', 'utf8'), { compilerOptions }).outputText,
    )
  }
  return existsSync(file) ? response.end(readFileSync(file)) : response.writeHead(404).end()
}).listen(0, '127.0.0.1')
await new Promise((ready) => server.once('listening', ready))
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
try {
  const tab = await browser.newPage({ viewport: { width: 1320, height: 840 } })
  await tab.goto(`http://127.0.0.1:${server.address().port}/`)
  const target = process.argv[2]
  if (target) {
    const data = await tab.evaluate(async () => (await import('/scripts/story-scene.mjs')).animation())
    writeFileSync(target, Buffer.from(data, 'base64'))
  } else {
    const pictures = await tab.evaluate(async () =>
      (await import('/scripts/story-scene.mjs')).stills(document.querySelector('canvas')),
    )
    for (const [name, data] of pictures)
      writeFileSync(resolve(root, `public/assets/story-${name}.webp`), Buffer.from(data, 'base64'))
  }
} finally {
  await browser.close()
  server.close()
}

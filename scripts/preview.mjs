import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, sep } from 'node:path'
const root = resolve('out')
const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? '/lubbli-site') + '/'
const types = {
  html: 'text/html; charset=utf-8',
  css: 'text/css',
  js: 'text/javascript',
  webp: 'image/webp',
  jpg: 'image/jpeg',
  png: 'image/png',
  svg: 'image/svg+xml',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  woff2: 'font/woff2',
  usdz: 'model/vnd.usdz+zip',
  txt: 'text/plain',
}
createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    if (!path.startsWith(base)) throw new Error('missing prefix')
    const file = resolve(root, path.slice(base.length) || 'index.html')
    if (!file.startsWith(root + sep)) throw new Error('outside preview')
    const body = await readFile(file)
    res.writeHead(200, {
      'Content-Type': types[file.split('.').pop()] ?? 'application/octet-stream',
      'Content-Length': body.length,
    })
    res.end(body)
  } catch {
    res.writeHead(404).end()
  }
}).listen(Number(process.env.PORT || 4173), '127.0.0.1', () =>
  console.log('http://127.0.0.1:' + (process.env.PORT || 4173) + base),
)

import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, sep } from 'node:path'
const root = resolve('out')
const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? '') + '/'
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
  xml: 'application/xml',
}
createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    if (!path.startsWith(base)) throw new Error('missing prefix')
    const file = resolve(root, path.slice(base.length) + (path.endsWith('/') ? 'index.html' : ''))
    if (!file.startsWith(root + sep)) throw new Error('outside preview')
    const body = await readFile(file)
    const type = types[file.split('.').pop()] ?? 'application/octet-stream'
    // Browsers seek to a saved playback position using byte ranges on GitHub Pages.
    const audio = type.startsWith('audio/')
    if (audio) res.setHeader('Accept-Ranges', 'bytes')
    const range = audio && /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '')
    if (range) {
      const start = Number(range[1])
      const end = Math.min(Number(range[2] || body.length - 1), body.length - 1)
      if (start > end) {
        res.writeHead(416, { 'Content-Range': `bytes */${body.length}` }).end()
        return
      }
      res.setHeader('Content-Range', `bytes ${start}-${end}/${body.length}`)
      res.writeHead(206, { 'Content-Type': type, 'Content-Length': end - start + 1 })
      res.end(body.subarray(start, end + 1))
      return
    }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': body.length })
    res.end(body)
  } catch {
    res.writeHead(404).end()
  }
}).listen(Number(process.env.PORT || 4173), '127.0.0.1', () =>
  console.log('http://127.0.0.1:' + (process.env.PORT || 4173) + base),
)

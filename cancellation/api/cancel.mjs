import { createHmac, randomInt } from 'node:crypto'
import { isIP } from 'node:net'
import { waitUntil } from '@vercel/functions'

const origin = 'https://lubbli.com'
const list = 3
const messages = {
  'pt-BR': [
    'Seu código para cancelar o aviso do Lubbli',
    'Digite este código na página de cancelamento em até 10 minutos. Se você não pediu o código, ignore esta mensagem. Sua inscrição continuará ativa.',
  ],
  en: [
    'Your code to cancel the Lubbli launch alert',
    'Enter this code on the cancellation page within 10 minutes. If you didn’t request it, ignore this email. Your signup will stay active.',
  ],
  es: [
    'Tu código para cancelar el aviso de Lubbli',
    'Introduce este código en la página de cancelación en un plazo de 10 minutos. Si no lo pediste, ignora este correo. Tu inscripción seguirá activa.',
  ],
}
const ttl = 600
const headers = {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'POST',
  'Access-Control-Allow-Headers': 'content-type',
  'Cache-Control': 'no-store',
}
const reply = (status, code) => Response.json({ status }, { status: code, headers })
const hash = (...fields) =>
  createHmac('sha256', process.env.CANCEL_SECRET).update(JSON.stringify(fields)).digest('hex')

export function codeMessage(locale, code) {
  const [subject, notice] = messages[locale]
  const htmlContent = `<!doctype html><html lang="${locale}"><body style="background:#f6f4ff;padding:20px 8px;font:17px/1.5 Arial,sans-serif;color:#192451"><div style="max-width:540px;margin:auto;background:white;border-radius:24px;text-align:center"><div style="background:#31216b;border-radius:24px 24px 0 0;padding:18px"><img src="https://lubbli.com/assets/lubbli-email.png" alt="Lubbli" width="90"></div><div style="padding:26px"><h1 style="font-size:24px;margin:0">${subject}</h1><p style="color:#4b2aab;font-size:32px;font-weight:bold;letter-spacing:3px;margin:20px 0">${code}</p>${notice}</div></div></body></html>`
  return { subject, htmlContent }
}

function redisConfig() {
  const env = process.env
  return env.UPSTASH_REDIS_REST_URL
    ? { url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN }
    : { url: env.KV_REST_API_URL, token: env.KV_REST_API_TOKEN }
}

async function redis(...commands) {
  const { url, token } = redisConfig()
  const res = await fetch(url + '/multi-exec', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
    redirect: 'error',
    signal: AbortSignal.timeout(3500),
  })
  if (!res.ok) throw Error()
  const rows = await res.json()
  if (rows.length !== commands.length || rows.some((r) => r.error || !Object.hasOwn(r, 'result')))
    throw Error()
  return rows.map((r) => r.result)
}

async function brevo(path, body) {
  const res = await fetch('https://api.brevo.com/v3/' + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'api-key': process.env.BREVO_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    redirect: 'error',
    signal: AbortSignal.timeout(4500),
  })
  if (!body && res.status === 404) return null
  if (!res.ok) throw Error()
  return res.json()
}

async function member(email) {
  const person = await brevo('contacts/' + encodeURIComponent(email))
  return person?.listIds?.includes(list) &&
    person.email?.toLowerCase() === email &&
    Number.isSafeInteger(person.id) &&
    person.modifiedAt
    ? person
    : null
}

async function send(email, locale) {
  const person = await member(email)
  if (!person) return
  const code = String(randomInt(10000000, 100000000))
  const key = hash('code', email, code)
  await redis(['SET', key, hash('member', person.id, person.modifiedAt), 'EX', ttl])
  await brevo('smtp/email', {
    sender: { name: 'Lubbli', email: 'hello@lubbli.com' },
    to: [{ email }],
    ...codeMessage(locale, code),
  })
}

export default {
  async fetch(req) {
    if (req.headers.get('origin') !== origin) return new Response(null, { status: 403 })
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers })
    if (req.method !== 'POST') return reply('method', 405)
    if (
      req.headers.get('content-type')?.split(';')[0] !== 'application/json' ||
      Number(req.headers.get('content-length')) > 1024
    )
      return reply('invalid', 400)
    const data = await req.json().catch(() => null)
    const email = typeof data?.email === 'string' ? data.email.trim().toLowerCase() : ''
    const { locale, code } = data ?? {}
    const verify = code !== undefined
    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof locale !== 'string' ||
      !Object.hasOwn(messages, locale) ||
      (verify && (typeof code !== 'string' || !/^\d{8}$/.test(code)))
    )
      return reply('invalid', 400)
    const ip = req.headers.get('x-real-ip')
    const env = process.env
    const { url, token } = redisConfig()
    if (
      !isIP(ip || '') ||
      !env.BREVO_API_KEY ||
      !token ||
      !/^https:\/\/[\w-]+\.upstash\.io$/.test(url) ||
      !(env.CANCEL_SECRET?.length >= 32)
    )
      return reply('unavailable', 503)
    try {
      const limits = [hash('ip', verify, ip), hash('email', verify, email)]
      const [byIp, , byAddress] = await redis(
        ...limits.flatMap((k) => [
          ['INCR', k],
          ['EXPIRE', k, ttl, 'NX'],
        ]),
      )
      if (byIp > 30 || byAddress > (verify ? 6 : 3)) return reply('limited', 429)
      if (!verify) {
        // Keep lookup and delivery outside the response to avoid exposing membership.
        waitUntil(send(email, locale).catch(() => console.error('Cancellation delivery unavailable')))
        return reply('requested', 202)
      }
      const [binding] = await redis(['GETDEL', hash('code', email, code)])
      if (!binding) return reply('invalid', 422)
      const person = await member(email)
      if (!person || binding !== hash('member', person.id, person.modifiedAt))
        return reply('invalid', 422)
      const removed = await brevo('contacts/lists/' + list + '/contacts/remove', { ids: [person.id] })
      const result = removed.contacts?.success ? removed.contacts : removed
      if (result.failure?.length) throw Error()
      if (!result.success?.includes(person.id)) {
        const updated = await brevo('contacts/' + person.id)
        if (!Array.isArray(updated?.listIds) || updated.listIds.includes(list)) throw Error()
      }
      return reply('removed', 200)
    } catch {
      return reply('unavailable', 503)
    }
  },
}

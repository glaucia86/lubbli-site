import assert from 'node:assert/strict'
import handler from './api/cancel.mjs'
import { setImmediate } from 'node:timers/promises'
export function sandbox() {
  Object.assign(process.env, {
    CANCEL_SECRET: 'x'.repeat(32),
    BREVO_API_KEY: 'test',
    UPSTASH_REDIS_REST_URL: 'https://mock.upstash.io',
    UPSTASH_REDIS_REST_TOKEN: 'test',
  })
  const db = new Map()
  const state = {
    email: 'familia+aviso@example.com',
    listIds: [3, 91],
    id: 24,
    modifiedAt: '2026-12-26',
    mail: [],
    removed: [],
    db,
  }
  globalThis.fetch = async (url, options) => {
    const body = options.body && JSON.parse(options.body)
    if (url === 'https://mock.upstash.io/multi-exec') {
      assert.ok(!options.body.includes('@'))
      return Response.json(
        body.map(([op, key, val, ex, ttl]) => {
          const prev = db.get(key)
          if (op === 'INCR') db.set(key, (prev || 0) + 1)
          else if (op === 'EXPIRE') assert.deepEqual([val, ex], [600, 'NX'])
          else if (op === 'SET') {
            assert.deepEqual([ex, ttl], ['EX', 600])
            db.set(key, val)
          } else if (op === 'GETDEL') {
            db.delete(key)
            return { result: prev ?? null }
          } else throw Error(op)
          return { result: db.get(key) }
        }),
      )
    }
    if (url === 'https://api.brevo.com/v3/contacts/' + encodeURIComponent(state.email))
      return Response.json({
        id: state.id,
        email: state.email,
        modifiedAt: state.modifiedAt,
        listIds: state.listIds,
      })
    if (url === 'https://api.brevo.com/v3/smtp/email') {
      assert.deepEqual(body.to, [{ email: state.email }])
      state.mail.push(body)
      return Response.json({ messageId: 'ok' })
    }
    if (url === 'https://api.brevo.com/v3/contacts/lists/3/contacts/remove') {
      assert.deepEqual(body, { ids: [state.id] })
      if (state.failure) return Response.json({ success: [], failure: [state.id] })
      state.removed.push(body)
      state.listIds = state.listIds.filter((id) => id !== 3)
      return Response.json({ contacts: { success: [state.id], failure: [] } })
    }
    return new Response(null, { status: 404 })
  }
  state.call = async (data, origin = 'https://lubbli.com') => {
    const res = await handler.fetch(
      new Request('https://avisos.lubbli.com/api/cancel', {
        method: 'POST',
        headers: { origin, 'content-type': 'application/json', 'x-real-ip': '192.0.2.1' },
        body: JSON.stringify({ locale: 'pt-BR', email: state.email, ...data }),
      }),
    )
    await setImmediate()
    return res
  }
  state.code = () => state.mail.at(-1).htmlContent.match(/>(\d{8})</)[1]
  return state
}

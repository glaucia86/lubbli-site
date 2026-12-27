import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sandbox } from './sandbox.mjs'

test('only one confirmed member is removed, once, from list 3', async () => {
  for (const locale of ['pt-BR', 'en', 'es']) {
    const s = sandbox()
    assert.equal((await s.call({ locale })).status, 202)
    assert.ok(s.mail[0].htmlContent.includes('lang="' + locale + '"'))
    assert.equal(s.mail[0].sender.email, 'hello@lubbli.com')
    const code = s.code()
    assert.equal((await s.call({ code: '00000000' })).status, 422)
    assert.equal((await s.call({ code, email: 'other@example.com' })).status, 422)
    assert.deepEqual(s.removed, [])
    const res = await Promise.all([s.call({ code }), s.call({ code })])
    assert.deepEqual(res.map((r) => r.status).sort(), [200, 422])
    assert.deepEqual(s.removed, [{ ids: [24] }])
    assert.deepEqual(s.listIds, [91])
  }
})
test('unknown email and unrelated list have the same response as a signup', async () => {
  const s = sandbox()
  const expected = await (await s.call({})).text()
  s.listIds = [91]
  for (const email of [s.email, 'unknown@example.com'])
    assert.equal(await (await s.call({ email })).text(), expected)
  assert.equal(s.mail.length, 1)
  assert.equal((await s.call({ code: s.code() })).status, 422)
  assert.deepEqual(s.removed, [])
})
test('expiry, changed record, wrong origin, throttling and provider errors fail closed', async () => {
  const s = sandbox()
  assert.equal((await s.call({}, 'https://example.com')).status, 403)
  assert.equal((await s.call({ email: 'not-an-address' })).status, 400)
  await s.call({})
  s.db.clear()
  assert.equal((await s.call({ code: s.code() })).status, 422)
  await s.call({})
  s.modifiedAt = '2026-12-27'
  assert.equal((await s.call({ code: s.code() })).status, 422)
  await s.call({})
  s.failure = true
  assert.equal((await s.call({ code: s.code() })).status, 503)
  for (let i = 0; i < 3; i++) await s.call({ code: '00000000' })
  assert.equal((await s.call({ code: '00000000' })).status, 429)
  await s.call({})
  assert.equal((await s.call({})).status, 429)
  assert.deepEqual(s.removed, [])
})

test('Vercel Marketplace Redis variables support single-use verification', async () => {
  const s = sandbox()
  process.env.KV_REST_API_URL = process.env.UPSTASH_REDIS_REST_URL
  process.env.KV_REST_API_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN
  delete process.env.UPSTASH_REDIS_REST_URL
  delete process.env.UPSTASH_REDIS_REST_TOKEN
  assert.equal((await s.call({})).status, 202)
  const code = s.code()
  assert.equal((await s.call({ code })).status, 200)
  assert.equal((await s.call({ code })).status, 422)
})

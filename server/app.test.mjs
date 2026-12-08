import test from 'node:test'
import assert from 'node:assert/strict'
import { IncomingMessage, ServerResponse } from 'node:http'
import { Duplex } from 'node:stream'
import { once } from 'node:events'
import { app } from './app.mjs'

// Exercise Express and its JSON parser with real HTTP message objects and an in-memory connection.
async function post(input) {
  const chunks = []
  const socket = new Duplex({ read() { }, write(chunk, _encoding, done) { chunks.push(chunk); done() } })
  const req = new IncomingMessage(socket)
  req.complete = true
  req.method = 'POST'
  req.url = '/api/guide'
  const body = JSON.stringify(input)
  req.headers = { 'content-type': 'application/json', 'content-length': String(Buffer.byteLength(body)) }
  const res = new ServerResponse(req)
  res.assignSocket(socket)
  const finished = once(res, 'finish')
  app.handle(req, res)
  req.push(body)
  req.push(null)
  await finished
  return { status: res.statusCode, data: JSON.parse(Buffer.concat(chunks).toString().split('\r\n\r\n')[1]) }
}
test('the guide endpoint accepts a solved chapter', { timeout: 1800 }, async () => {
  const r = await post({ index: 0, action: 'answer', answer: 'Mug' })
  assert.equal(r.status, 200)
  assert.equal(r.data.accepted, true)
})
test('invalid indices, oversized answers and unknown actions return 400', { timeout: 1800 }, async () => {
  for (const input of [{ index: -1, action: 'hint' }, { index: 0, action: 'answer', answer: 'a'.repeat(241) }, { index: 0, action: 'other' }]) {
    assert.equal((await post(input)).status, 400)
  }
})

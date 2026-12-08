import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { guide } from './companion.mjs'
import { localGuide } from '../shared/guide.mjs'
const book = JSON.parse(await readFile(new URL('../content/adventure.json', import.meta.url)))
const base = { chapter: book.chapters[0], action: 'answer', answer: 'wrong', level: 0, route: 0, progress: 0, attempts: 1 }
for (const chapter of book.chapters) {
  test(chapter.title + ' can be solved without an API key', async () => {
    for (const answer of chapter.answers) assert.equal((await guide({ ...base, chapter, answer })).accepted, true)
    assert.equal((await guide({ ...base, chapter })).accepted, false)
    for (const [level, hint] of chapter.hints.entries()) assert.deepEqual(await guide({ ...base, chapter, action: 'hint', level }), { accepted: false, message: hint })
  })
}
test('punctuation, case and articles preserve expected meanings', () => {
  assert.equal(localGuide(base.chapter, 'answer', 'It was THE blue enamel cup!', 0).accepted, true)
  assert.equal(localGuide(base.chapter, 'answer', 'It was not a cup', 0).accepted, false)
})
test('semantic answers use the current chapter and selected route', async () => {
  const result = await guide({    
...base, answer: 'a vessel for my tea', apiKey: 'test', route: 1, request: async (url, init) => {
      assert.equal(url, 'https://api.openai.com/v1/chat/completions')
      const context = JSON.parse(JSON.parse(init.body).messages[1].content)
      assert.equal(context.source, base.chapter.story)
      assert.equal(context.approach, base.chapter.intro[1])
      return Response.json({ choices: [{ message: { content: JSON.stringify({ accepted: true, message: 'invented detail' }) } }] })
    }  
})
  assert.deepEqual(result, { accepted: true, message: base.chapter.note })
})
test('provider failure, malformed output and rejection retain authored guidance', async () => {
  for (const request of [async () => { throw Error('offline') }, async () => new Response('', { status: 429 }), async () => Response.json({}), async () => Response.json({ choices: [{ message: { content: '{}' } }] })]) {
    assert.deepEqual(await guide({ ...base, action: 'hint', level: 1, apiKey: 'test', request }), { accepted: false, message: base.chapter.hints[1] })
  }
})
test('a hint can never complete a puzzle', async () => {
  const result = await guide({ ...base, action: 'hint', apiKey: 'test', request: async () => Response.json({ choices: [{ message: { content: '{"accepted":true,"message":"Look for the handle."}' } }] }) })
  assert.equal(result.accepted, false)
})
test('structured challenges cannot be overridden by a provider', async () => {
  for (const chapter of book.chapters.filter(c => !['riddle', 'text'].includes(c.kind))) {
    let called = false
    const result = await guide({ ...base, chapter, apiKey: 'test', request: () => { called = true } })
    assert.equal(called, false)
    assert.equal(result.accepted, false)
  }
})

import express from 'express'
import { readFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { guide } from './companion.mjs'
const root = fileURLToPath(new URL('../', import.meta.url))
const book = JSON.parse(await readFile(root + 'content/adventure.json', 'utf8'))
export const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '3kb' }))
let calls = 0
setInterval(() => { calls = 0 }, 60000).unref()
app.post('/api/guide', async (req, res) => {
  const { index, action, answer = '', level = 0, route = 0, progress = 0, attempts = 0 } = req.body ?? {}
  if (!Number.isInteger(index) || !book.chapters[index] || !['answer', 'hint'].includes(action) || typeof answer !== 'string' || answer.length > 240 || ![0, 1].includes(route) || ![level, progress, attempts].every(n => Number.isInteger(n) && n >= 0 && n <= 1000)) return res.status(400).json({ error: 'Invalid move' })
  const trusted = book.sample === true || book.chapters[index].verified === true
  const key = trusted && calls < 45 ? process.env.OPENAI_API_KEY : undefined
  if (key) calls++
  res.set('Cache-Control', 'no-store').json(await guide({ chapter: book.chapters[index], action, answer, level, route, progress, attempts, apiKey: key }))
})
if (process.argv.includes('--dev')) {
  const { createServer } = await import('vite')
  const vite = await createServer({ server: { middlewareMode: true, allowedHosts: ['.replit.dev', '.repl.co'] } })
  app.use(vite.middlewares)
} else {
  app.use(express.static(root + 'dist'))
  app.get('/', (_req, res) => res.sendFile(root + 'dist/index.html'))
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  app.listen(Number(process.env.PORT) || 3000, '0.0.0.0', () => console.log('MemoryQuest is ready'))
}

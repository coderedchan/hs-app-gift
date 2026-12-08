import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Bird, Lightbulb, RotateCcw, Check } from 'lucide-react'
import { book } from './book'
import { localGuide } from '../shared/guide.mjs'
import { chime } from './sound'
const objects = ['Compass', 'Feather', 'Anchor', 'Shell', 'Key', 'Fish carving']
export function Puzzle({ index, route, progress, finish }: { index: number; route: number; progress: number; finish: () => void }) {
  const c = book.chapters[index]
  const [answer, setAnswer] = useState(''), [hint, setHint] = useState(0), [tries, setTries] = useState(0), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false), [strips, setStrips] = useState<number[]>([])
  const live = useRef(true), pending = useRef(false)
  useEffect(() => { live.current = true; return () => { live.current = false } }, [])
  async function ask(action: 'hint' | 'answer', value = '') {
    if (pending.current) return
    pending.current = true
    setBusy(true)
    let result = localGuide(c, action, value, hint)
    try {
      const res = await fetch('/api/guide', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ index, route, progress, attempts: Math.min(tries, 1000), level: hint, action, answer: value }), signal: AbortSignal.timeout(6800) })
      if (res.ok) {
        const data = await res.json()
        if (typeof data.accepted === 'boolean' && typeof data.message === 'string') result = data
      }
    } catch { }
    if (!live.current) return
    pending.current = false
    setBusy(false)
    if (action === 'answer' && result.accepted) { chime(); finish(); return }
    setMsg(result.message)
    if (action === 'hint') setHint(Math.min(c.hints.length, hint + 1))
    else { setTries(tries + 1); if (c.kind === 'photo') setStrips([]) }
  }
  return <div className="puzzle">
    <p className="intro">{c.intro[route]}</p>
    <div className="rule" />
    <h2>{c.question}</h2>
    {['riddle', 'text'].includes(c.kind) && <form onSubmit={e => { e.preventDefault(); if (answer.trim()) void ask('answer', answer.trim()) }}>
      <label htmlFor="guess">Your answer</label>
      <input id="guess" autoComplete="off" maxLength={240} value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Write what comes to mind…" />
      <button className="primary" disabled={busy || !answer.trim()}>Check answer <ArrowRight size={17} /></button>
    </form>}
    {c.kind === 'quiz' && <div className="options">
      {c.options?.map(o => <button disabled={busy} key={o} onClick={() => ask('answer', o)}>
        {o}
        <ArrowRight size={16} />
      </button>)}
    </div>}
    {c.kind === 'photo' && <>
      <div className="strips">
        {[2, 0, 1].map(i => <button disabled={busy || strips.includes(i)} key={i} aria-label={['Select thermos strip', 'Select cup strip', 'Select towel strip'][i]} style={{ backgroundImage: 'url(' + c.photo + ')', backgroundPosition: (i * 50) + '% center' }} onClick={() => {
          const next = [...strips, i]
          setStrips(next)
          if (next.length === 3) void ask('answer', next.join(','))
        }}>{strips.includes(i) && <b>{strips.indexOf(i) + 1}</b>}</button>)}
      </div>
      <button className="textbtn" disabled={busy || !strips.length} onClick={() => setStrips([])}><RotateCcw size={15} /> Clear selection</button>
    </>}
    {c.kind === 'hidden' && <div className="shelf" role="group" aria-label="A compass, feather and anchor above a shell, key and carved fish.">
      {objects.map(name => <button key={name} disabled={busy} aria-label={'Examine ' + name} onClick={() => ask('answer', name.toLowerCase())} />)}
    </div>}
    <aside className="wren">
      <Bird size={28} />
      <div>
        <b>Wren, your trail guide</b>
        <p aria-live="polite">{busy ? 'Wren is thinking…' : msg || 'I’ve tucked away a few clues in case you need one.'}</p>
        <button className="textbtn" disabled={busy || hint >= c.hints.length} onClick={() => ask('hint')} >{hint >= c.hints.length ? <Check size={15} /> : <Lightbulb size={15} />} {hint >= c.hints.length ? 'All clues revealed' : hint ? 'Another clue' : 'Ask for a clue'}</button>
      </div>
    </aside>
  </div>
}

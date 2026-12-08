import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Compass, Map as MapIcon, BookOpen, Music2, VolumeX, ArrowUpRight, ArrowRight, ArrowLeft, Footprints, Anchor, Trees, Waves, House, Lamp, Coffee, Camera, KeyRound, Star, LockKeyhole, Check, Mail, Shell, Route, Feather } from 'lucide-react'
import { book, key, load, type Progress } from './book'
import { setMusic } from './sound'
import { Puzzle } from './Chapter'
import './style.css'
const marks = [Anchor, Trees, Waves, House, Lamp], tokens: Record<string, typeof Coffee> = { cup: Coffee, map: MapIcon, camera: Camera, key: KeyRound, star: Star }
const num = (i: number) => String(i).padStart(2, '0')
const jump = (path: string) => { location.hash = path }
function usePage() {
  const [page, setPage] = useState(() => location.hash.slice(1) || 'cover')
  useEffect(() => {
    const change = () => setPage(location.hash.slice(1) || 'cover')
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  return page
}
function CompassRose() { return <span className="rose" aria-hidden="true">✥</span> }
export function App() {
  const [p, setP] = useState<Progress>(load), [sound, setSound] = useState(false), [notice, setNotice] = useState('')
  const main = useRef<HTMLElement | null>(null)
  const raw = usePage()
  const [part, id] = raw.split('/'), index = Number(id), n = book.chapters.length
  const valid = Number.isInteger(index) && index >= 0 && index < n
  let page = part
  if (part === 'chapter' && (!valid || index > p.count || p.route === null) || part === 'memory' && (!valid || index >= p.count) || part === 'letter' && p.count < n) page = 'atlas'
  if (!['atlas', 'cover', 'routes', 'chapter', 'memory', 'letter', 'journal'].includes(page)) page = 'cover'
  useEffect(() => {
    window.scrollTo(0, 0)
    main.current = document.querySelector('main')
    main.current?.focus({ preventScroll: true })
  }, [raw])
  function save(next: Progress) {
    setP(next)
    try { localStorage.setItem(key, JSON.stringify(next)) } catch {
      setNotice('Your browser can keep this journey only until you close the page.')
    }
  }
  function start() { jump(p.route === null ? 'routes' : p.count === n ? 'letter' : 'chapter/' + p.count) }
  const c = book.chapters[valid ? index : 0], Token = tokens[c.token] ?? Star
  function routeList() {
    return <ol className="trail">
      {book.chapters.map((ch, i) => {
        const Icon = marks[i], locked = i > p.count
        return <li key={ch.title}>
          <button disabled={locked} onClick={() => jump(i < p.count ? 'memory/' + i : p.route === null ? 'routes' : 'chapter/' + i)}>
            <span className={'medal ' + (locked ? 'locked' : '')}>
              <Icon size={23} />
            </span>
            <span className="trailname">
              <small>CH. {num(i + 1)}</small>
              <strong>{ch.title}</strong>
            </span>
            {locked ? <LockKeyhole size={13} /> : i < p.count ? <Check size={15} /> : <ArrowUpRight size={16} />}
          </button>
        </li>
      })}
    </ol>
  }
  const motionProps = __MOTION_AVAILABLE__ && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? { initial: { opacity: 0, y: 7 }, animate: { opacity: 1, y: 0 }, transition: { duration: .35 } } : {}
  return <>
    <header>
      <div className="top">
        <a className="brand" href="#cover"><Compass size={32} strokeWidth={1.5} />MemoryQuest</a>
        <nav aria-label="Main navigation">
          <a aria-current={page === 'atlas' ? 'page' : undefined} href="#atlas">
            <MapIcon />
            <span>Adventure map</span>
          </a>
          <a aria-current={page === 'journal' ? 'page' : undefined} href="#journal">
            <BookOpen />
            <span>Memory journal</span>
          </a>
          <button aria-label={sound ? 'Mute music' : 'Play music'} aria-pressed={sound} onClick={async () => {
            try { await setMusic(!sound); setSound(!sound) } catch { setNotice('Sound is unavailable in this browser.') }
          }}>{sound ? <Music2 /> : <VolumeX />}</button>
        </nav>
      </div>
    </header>
    <motion.main className="wrap" key={raw} tabIndex={-1} {...motionProps}>
      {page === 'cover' && <>
        <div className="cover">
          <div className="covercopy">
            <div className="eyebrow"><span className="line" /> A PERSONAL ADVENTURE</div>
            <h1>The Coastal<br /><em>Atlas</em><span className="period">.</span></h1>
            <p className="dedication">Dear {book.recipient},</p>
            <p className="welcome">{book.welcome}</p>
            <button className="primary" onClick={start}>
              {p.route === null ? 'Begin the adventure' : p.count === n ? 'Open your letter' : 'Continue the adventure'}
              <ArrowRight size={18} />
            </button>
            <div className="sample"><Feather size={14} />{book.sample ? 'Sample edition · ' : ''}A gift from {book.sender}</div>
          </div>
          <figure className="print">
            <div className="art">
              <img src="/coast.jpg" alt="A woodcut of a lighthouse above a winding inlet, with pine trees and a small harbor cottage." />
              <span className="plate">PLATE I</span>
            </div>
            <figcaption>
              <span>Fig. 01 <i>— The lighthouse coast</i></span>
              <CompassRose />
            </figcaption>
          </figure>
        </div>
        <section className="overview">
          <div className="sectionhead">
            <div>
              <div className="eyebrow">THE ITINERARY</div>
              <h2>Your passage along the coast</h2>
            </div>
            <a className="textbtn" href="#atlas">View map <ArrowUpRight size={15} /></a>
          </div>
          {routeList()}
        </section>
      </>}
      {page === 'atlas' && <section>
        <div className="eyebrow"><MapIcon /> THE COASTAL ATLAS</div>
        <h1 className="subhead">Adventure map</h1>
        <p className="lead">Follow the coast from the café to the lantern room. {p.count} of {n} memories collected.</p>
        <div className="mapart">
          <img src="/coast.jpg" alt="Illustrated coastline with five chapter markers" />
          <svg className="mapline" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M12 66 Q24 67 28 48 T47 62 Q55 72 64 46 T80 29" />
          </svg>
          {[[12, 66], [28, 48], [47, 62], [64, 46], [80, 29]].map(([x, y], i) => <button key={i} className={'pin ' + (i > p.count ? 'shut' : '')} style={{ left: x + '%', top: y + '%' }} aria-label={'Chapter ' + (i + 1) + ' ' + book.chapters[i].title} disabled={i > p.count} onClick={() => jump(i < p.count ? 'memory/' + i : p.route === null ? 'routes' : 'chapter/' + i)}>{num(i + 1)}</button>)}
        </div>
        {routeList()}
        {p.count === n && <a className="primary" href="#letter">Open your letter <Mail size={17} /></a>}
      </section>}
      {page === 'routes' && <section className="paper">
        <div className="eyebrow"><Route /> CHOOSE YOUR PATH</div>
        <h1 className="subhead">Which way, {book.recipient}?</h1>
        <p className="lead">Two paths lead to the lighthouse. Each adds its own handwritten notes to your journal.</p>
        <div className="routes">
          {book.routes.map((r, i) => <button key={r.name} onClick={() => {
            save({ ...p, route: i, opened: false })
            jump('chapter/' + (p.count === n ? 0 : p.count))
          }}>
            {i ? <Trees /> : <Waves />}
            <strong>{r.name}</strong>
            <p>{r.intro}</p>
            <ArrowRight size={20} />
          </button>)}
        </div>
      </section>}
      {page === 'chapter' && <section className="spread">
        <div className="chaptertitle">
          <a className="textbtn" href="#atlas"><ArrowLeft size={15} /> Map</a>
          <div className="eyebrow">CHAPTER {num(index + 1)} / {num(n)}</div>
          <h1 className="subhead">{c.title}</h1>
          <div className="chapterplate">
            <img src="/coast.jpg" alt="" style={{ objectPosition: (index * 25) + '% center' }} />
          </div>
          <span className="sample">
            <Footprints size={14} />
            {book.routes[p.route ?? 0].name}
          </span>
        </div>
        <article>
          <div className="eyebrow">{c.label}</div>
          <Puzzle key={index + '-' + p.route} index={index} route={p.route ?? 0} progress={p.count} finish={() => {
            const paths = [...p.paths]
            paths[index] |= 1 << (p.route ?? 0)
            save({ ...p, paths, count: Math.max(p.count, index + 1) })
            jump('memory/' + index)
          }} />
        </article>
      </section>}
      {page === 'memory' && <section className="paper reveal">
        <div className="eyebrow"><Check /> MEMORY COLLECTED · {num(index + 1)}</div>
        <div className="seal">
          <Token size={38} />
        </div>
        <h1 className="subhead">{c.keepsake}</h1>
        {c.photo && <img className="souvenir" src={c.photo} alt={c.alt} />}
        <p className="lead">{c.story}</p>
        <blockquote>“{c.note}”</blockquote>
        <div className="margins">
          <div className="eyebrow"><Feather /> NOTES IN THE MARGIN</div>
          {book.routes.map((r, i) => (p.paths[index] & (1 << i)) !== 0 && <p key={r.short}>
            <b>{r.short}</b>
            {c.margins[i]}
          </p>)}
        </div>
        <button className="primary" onClick={() => jump(index === n - 1 ? 'letter' : 'chapter/' + (index + 1))}>
          {index === n - 1 ? 'Find your letter' : 'Continue the trail'}
          <ArrowRight size={17} />
        </button>
        <a className="textbtn below" href={'#chapter/' + index}>Replay this challenge</a>
      </section>}
      {page === 'journal' && <section>
        <div className="eyebrow"><BookOpen /> FIELD NOTES</div>
        <h1 className="subhead">Memory journal</h1>
        <p className="lead">
          {p.count ? p.count + ' of ' + n + ' keepsakes collected. Open one to read its story.' : 'Your first keepsake is waiting at the harbor café.'}
        </p>
        {!p.count && <button onClick={start} className="primary">Visit the harbor <ArrowRight size={16} /></button>}
        <div className="journal">
          {book.chapters.map((ch, i) => {
            const Icon = tokens[ch.token] ?? Star
            return <button key={ch.title} disabled={i >= p.count} onClick={() => jump('memory/' + i)}>
              <span className="medal">{i < p.count ? <Icon /> : <LockKeyhole size={17} />}</span>
              <span>
                <small>CHAPTER {num(i + 1)}</small>
                <strong>{i < p.count ? ch.keepsake : ch.title}</strong>
              </span>
              {i < p.count ? <ArrowUpRight /> : <i>Undiscovered</i>}
            </button>
          })}
        </div>
        {p.count === n && <a className="textbtn" href="#letter">Read your letter <Mail size={15} /></a>}
      </section>}
      {page === 'letter' && <section className="paper ending">
        <div className="eyebrow"><Mail /> THE FINAL ENVELOPE</div>
        {!p.opened ? <>
          <div className="envelope">
            <span>For {book.recipient}</span>
            <div className="wax">
              <Shell />
            </div>
          </div>
          <h1 className="subhead">One last thing.</h1>
          <button className="primary" onClick={() => save({ ...p, opened: true })}>Break the seal <Mail size={17} /></button>
        </> : <div className="letter reveal">
          <span className="sparkles" aria-hidden="true">✧　·　✦　·　✧</span>
          <h1 className="subhead">Dear {book.recipient},</h1>
          {book.letter.map(s => <p key={s}>{s}</p>)}
          <p>{book.routes[p.route ?? 0].ending}</p>
          <p className="signature">With love, {book.sender}</p>
          <a className="primary" href="#routes">Explore the other path <Route size={16} /></a>
          <a className="textbtn below" href="#journal">Open memory journal</a>
        </div>}
      </section>}
    </motion.main>
    <footer>
      <div><Compass size={16} /> MemoryQuest <span> / </span> {book.title}</div>
      <span>{book.sample ? 'Sample adventure' : 'Personal edition'}</span>
    </footer>
    {notice && <div role="status" className="notice">
      {notice}
      <button onClick={() => setNotice('')} aria-label="Dismiss notice">×</button>
    </div>}
  </>
}

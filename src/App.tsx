import { lazy, Suspense, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { content as c } from './content'

gsap.registerPlugin(ScrollTrigger)
const Scene = lazy(() => import('./Scene'))
const MODES = ['Wireframe', 'Flat', 'Lit', 'Toon']
const SECTIONS = [['about', 'About me'], ['goal', 'Goal'], ['skills', 'Skills'], ['projects', 'Projects'], ['languages', 'Languages'], ['hobbies', 'Hobbies'], ['contact', 'Contact']]
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const lite = matchMedia('(max-width: 768px)').matches || (navigator.hardwareConcurrency || 4) <= 4
const hasGL = !!document.createElement('canvas').getContext('webgl2')

let audio: AudioContext | undefined
function beep(freq: number) {
  audio ??= new AudioContext()
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime
  o.type = 'triangle'; o.frequency.value = freq
  g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15)
  o.connect(g).connect(audio.destination); o.start(); o.stop(t + 0.15)
}

function tilt(e: PointerEvent<HTMLElement>) {
  if (still) return
  const r = e.currentTarget.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
  e.currentTarget.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`
}

export default function App() {
  const [loading, setLoading] = useState(true)
  const [started, setStarted] = useState(false)
  const [mode, setMode] = useState(2)
  const [sound, setSound] = useState(false)
  const [skill, setSkill] = useState(c.skills[0])
  const [project, setProject] = useState<(typeof c.projects)[number] | null>(null)
  const pos = useRef(0)
  const menu = useRef<HTMLDialogElement>(null)
  const detail = useRef<HTMLDialogElement>(null)
  const ping = (f = 660) => { if (sound) beep(f) }

  useEffect(() => { const t = setTimeout(() => setLoading(false), still ? 300 : 1500); return () => clearTimeout(t) }, [])
  useEffect(() => { document.body.style.overflow = started ? '' : 'hidden' }, [started])
  useEffect(() => { if (project) detail.current?.showModal() }, [project])
  useEffect(() => {
    if (loading) return
    const ctx = gsap.context(() => {
      // summed progress stays correct even when the page jumps instantly
      const update = () => { pos.current = ScrollTrigger.getAll().reduce((sum, t) => sum + t.progress, 0) }
      gsap.utils.toArray<HTMLElement>('[data-area]').forEach((trigger) => {
        ScrollTrigger.create({ trigger, start: 'top bottom', end: 'top top', onUpdate: update, onRefresh: update })
      })
    })
    return () => ctx.revert()
  }, [loading])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) { e.preventDefault(); menu.current?.showModal() }
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])

  const jump = (id: string) => {
    menu.current?.close(); setStarted(true); document.body.style.overflow = ''; ping()
    document.getElementById(id)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' })
  }

  if (loading) return (
    <div role="status" className="min-h-svh grid place-content-center p-6">
      <div className="panel w-72"><h2>Loading save file</h2><p className="mb-3">{c.name}</p><div className="bar" /></div>
    </div>
  )

  const node = (s: (typeof c.skills)[number]) => (
    <button className="btn node" aria-pressed={skill.id === s.id} onClick={() => { setSkill(s); ping(880) }}>{s.name}</button>
  )
  const body: Record<string, ReactNode> = {
    about: <p>{c.about}</p>,
    goal: <p>{c.goal}</p>,
    skills: <>
      <ul className="space-y-4">
        {c.skills.filter((s) => !s.parent).map((root) => (
          <li key={root.id}>{node(root)}
            <ul className="ml-5 border-l-2 border-cyan-300/60">
              {c.skills.filter((s) => s.parent === root.id).map((s) => <li key={s.id} className="flex items-center pt-3"><span className="w-6 border-t-2 border-cyan-300/60" />{node(s)}</li>)}
            </ul>
          </li>
        ))}
      </ul>
      <p className="mt-4" aria-live="polite">{skill.note}</p>
    </>,
    projects: <>
      <p className="mb-4">{c.projectsNote}</p>
      <div className="space-y-3">
        {c.projects.map((p) => (
          <button key={p.title} className="btn card" onPointerMove={tilt} onPointerLeave={(e) => { e.currentTarget.style.transform = '' }}
            onClick={() => { setProject(p); ping(520) }}>
            <h3 className="text-xl">{p.title}</h3><p>{p.summary}</p>
          </button>
        ))}
      </div>
    </>,
    languages: <><p className="mb-3">{c.japanese}</p><p lang="ja" className="text-2xl mb-3">{c.learned.join(' ')}</p><p>{c.languages.join(', ')}</p></>,
    hobbies: <ul>{c.hobbies.map((h) => <li key={h}>{h}</li>)}</ul>,
    contact: <p>Write to me at <a className="underline text-amber-300 break-all" href={`mailto:${c.email}`}>{c.email}</a></p>,
  }

  return <>
    {hasGL && <div className="fixed inset-0 -z-10" aria-hidden="true"><Suspense fallback={null}><Scene mode={mode} pos={pos} started={started} still={still} lite={lite} /></Suspense></div>}
    <nav className="fixed top-3 right-3 z-10 flex gap-2">
      <button className="btn" aria-pressed={sound} onClick={() => { setSound(!sound); if (!sound) beep(660) }}>Sound {sound ? 'on' : 'off'}</button>
      <button className="btn" onClick={() => { menu.current?.showModal(); ping() }}>Pause</button>
    </nav>
    {hasGL && <div role="group" aria-label="Render mode" className="fixed bottom-3 inset-x-0 z-10 flex justify-center gap-1 text-sm">
      {MODES.map((m, i) => <button key={m} className="btn" aria-pressed={mode === i} onClick={() => { setMode(i); ping(440 + i * 110) }}>{m}</button>)}
    </div>}
    <main className="px-4 md:px-16">
      <section id="title" className="min-h-svh flex flex-col justify-between pt-20 pb-20">
        <header><h1 className="text-5xl md:text-7xl">{c.name}</h1><p className="text-xl mt-2">{c.tagline}</p>
          {!hasGL && <p className="mt-2">3D is unavailable on this device, so this is the simple version.</p>}</header>
        <div className="text-center">
          <ul className="grid grid-cols-3 gap-2 text-sm mb-4">{c.crystals.map((x) => <li key={x} className="bg-[#14102bd9] p-2">{x}</li>)}</ul>
          {started ? <p>Scroll to explore</p> : <button autoFocus className="btn text-2xl px-8" onClick={() => { setStarted(true); ping(990) }}>Press Start</button>}
        </div>
      </section>
      {SECTIONS.map(([id, title]) => (
        <section key={id} id={id} data-area className="min-h-svh flex items-end md:items-center pb-20 pt-20">
          <div className="panel"><h2>{title}</h2>{body[id]}</div>
        </section>
      ))}
    </main>
    <dialog ref={menu} aria-label="Pause menu" className="panel">
      <h2>Paused</h2>
      <div className="grid gap-2">
        <button className="btn" onClick={() => menu.current?.close()}>Resume</button>
        <button className="btn" onClick={() => jump('title')}>Title screen</button>
        {SECTIONS.map(([id, title]) => <button key={id} className="btn" onClick={() => jump(id)}>{title}</button>)}
      </div>
    </dialog>
    <dialog ref={detail} aria-label="Project details" className="panel" onClose={() => setProject(null)}>
      <h2>{project?.title}</h2>
      <ul className="list-disc pl-5 space-y-2 mb-4">{project?.details.map((d) => <li key={d}>{d}</li>)}</ul>
      <button className="btn" onClick={() => detail.current?.close()}>Close quest</button>
    </dialog>
  </>
}

import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Content, Video } from '@portfolio/shared'
import SkillPicker from './SkillPicker.tsx'
import Reels from './Reels.tsx'
import Home from './Home.tsx'
import BottomNav, { type Tab } from './BottomNav.tsx'
import SideNav from './SideNav.tsx'

const KEY = 'portfolio.picks'

// null means a first-time visitor; [] means they skipped the question.
function loadPicks(): number[] | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return Array.isArray(saved) ? saved.filter((id) => typeof id === 'number') : null
  } catch {
    return null
  }
}

// Picked skills first, in the order picked; everything else follows.
function sortByPriority(list: Video[], picks: number[]) {
  const rank = (v: Video) => {
    const i = picks.indexOf(v.skillId)
    return i === -1 ? picks.length : i
  }
  return [...list].sort((a, b) => rank(a) - rank(b))
}

// Mobile first: full screen. On wider screens, a centred phone-width column.
// dvh follows the mobile browser's address bar as it shows and hides.
function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex h-dvh max-w-[480px] flex-col overflow-hidden bg-soft sm:border-x sm:border-line sm:shadow-2xl sm:shadow-accent/10">
      {children}
    </div>
  )
}

export default function App() {
  const [content, setContent] = useState<Content | null>(null)
  const [failed, setFailed] = useState(false)

  function load() {
    setFailed(false)
    fetch('/api/content')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(res.statusText))))
      .then((data: Content) => setContent(data))
      .catch(() => setFailed(true))
  }

  useEffect(load, [])

  if (!content?.videos.length) {
    return (
      <Shell>
        <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center text-lg text-muted" role="status">
          {failed ? (
            <>
              <p>Could not load the videos.</p>
              <button className="min-h-11 rounded-full bg-ink px-6 font-medium text-white" onClick={load}>
                Try again
              </button>
            </>
          ) : (
            <p>{content ? 'Videos are coming soon.' : 'Loading…'}</p>
          )}
        </div>
      </Shell>
    )
  }

  return <Portfolio {...content} />
}

// Large screens get three panels; phones get one panel and a bottom navbar.
function useDesktop() {
  const query = '(min-width: 1024px)'
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const list = window.matchMedia(query)
    const update = () => setMatches(list.matches)
    list.addEventListener('change', update)
    update()
    return () => list.removeEventListener('change', update)
  }, [])
  return matches
}

function Contact() {
  return (
    <div className="animate-rise px-6 pt-[calc(32px+env(safe-area-inset-top))] text-center lg:pt-16">
      <h1 className="text-[2.75rem] leading-none font-bold tracking-tight uppercase">Contact</h1>
      <p className="mt-3 text-lg font-normal text-accent-strong">Let’s work together</p>
      <p className="mt-2 leading-relaxed text-muted">Your email and social links will go here.</p>
    </div>
  )
}

function Portfolio({ skills, videos }: Content) {
  const desktop = useDesktop()
  const [picks, setPicks] = useState(loadPicks)
  // A first-time visitor starts on the skill picker. The navbar is always there,
  // so they can open Home before choosing.
  const [tab, setTab] = useState<Tab>(picks === null ? 'skills' : 'reels')
  const ordered = useMemo(() => sortByPriority(videos, picks ?? []), [videos, picks])

  function savePicks(next: number[]) {
    setPicks(next)
    setTab(desktop ? 'home' : 'reels')
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // Storage is blocked: the choice lasts for this visit only.
    }
  }

  if (desktop) {
    // The reels live in the right panel, so "reels" is not a page here.
    const view: Tab = tab === 'reels' ? (picks === null ? 'skills' : 'home') : tab
    return (
      <div className="flex h-dvh gap-4 bg-soft p-4">
        <SideNav tab={view} onChange={setTab} />
        {/* The middle panel and the reels scroll independently. */}
        <main className="min-w-0 flex-1 overflow-y-auto rounded-3xl border border-line bg-card">
          {view === 'home' && <Home onSeeWork={() => setTab('home')} />}
          {view === 'skills' && (
            <div className="mx-auto h-full max-w-2xl">
              <SkillPicker skills={skills} initial={picks ?? []} onDone={savePicks} />
            </div>
          )}
          {view === 'contact' && <Contact />}
        </main>
        <aside className="flex w-[380px] shrink-0 flex-col overflow-hidden rounded-3xl border border-line bg-black xl:w-[420px]">
          <h2 className="bg-card px-5 py-3 text-sm font-semibold tracking-[0.2em] text-ink uppercase">
            Suggested reels
          </h2>
          <div className="min-h-0 flex-1">
            {picks !== null ? (
              <Reels key={picks.join()} videos={ordered} skills={skills} picks={picks} active />
            ) : (
              <p className="grid h-full place-items-center px-8 text-center text-white/70">
                Pick your skills to see reels made for you.
              </p>
            )}
          </div>
        </aside>
      </div>
    )
  }

  const page = 'absolute inset-0 overflow-y-auto bg-soft'
  // Until they choose, the Reels tab shows the picker too.
  const showPicker = tab === 'skills' || (tab === 'reels' && picks === null)

  return (
    <Shell>
      <main className="relative min-h-0 flex-1">
        {/* Reels stay mounted so the visitor keeps their place between tabs.
            The key restarts the feed from the top when the order changes. */}
        {picks !== null && (
          <Reels key={picks.join()} videos={ordered} skills={skills} picks={picks} active={tab === 'reels'} />
        )}
        {tab === 'home' && (
          <div className={page}>
            <Home onSeeWork={() => setTab('reels')} />
          </div>
        )}
        {showPicker && (
          <div className={page}>
            <SkillPicker skills={skills} initial={picks ?? []} onDone={savePicks} />
          </div>
        )}
        {tab === 'contact' && (
          <div className={page}>
            <Contact />
          </div>
        )}
      </main>
      <BottomNav tab={tab} onChange={setTab} />
    </Shell>
  )
}

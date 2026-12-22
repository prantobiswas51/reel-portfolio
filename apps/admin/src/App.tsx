import { useCallback, useEffect, useState } from 'react'
import type { AdminContent } from '@portfolio/shared'
import { api, isSignedOut, messageOf } from './api.ts'
import { ui } from './ui.ts'
import Login from './Login.tsx'
import Skills from './Skills.tsx'
import { UploadDialog, VideoGrid, VideoLibrary } from './Videos.tsx'

// Runs one change, then reloads the lists. Resolves to true when it worked.
export type Run = (action: () => Promise<unknown>) => Promise<boolean>

export interface SectionProps {
  data: AdminContent
  busy: boolean
  run: Run
}

const views = { overview: 'Overview', skills: 'Skills', videos: 'Videos' }
type View = keyof typeof views

const navItem =
  'rounded-xl px-3.5 py-2.5 text-left whitespace-nowrap text-muted hover:bg-blush/40 aria-[current=page]:bg-blush aria-[current=page]:font-semibold aria-[current=page]:text-accent'

export default function App() {
  const [data, setData] = useState<AdminContent | null>(null)
  const [signedOut, setSignedOut] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [view, setView] = useState<View>('overview')
  const [uploading, setUploading] = useState(false)

  const load = useCallback(async () => {
    try {
      setData(await api<AdminContent>('/content'))
      setSignedOut(false)
      setError('')
    } catch (err) {
      if (isSignedOut(err)) setSignedOut(true)
      else setError(messageOf(err))
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const run: Run = async (action) => {
    setBusy(true)
    setError('')
    try {
      await action()
      await load()
      return true
    } catch (err) {
      if (isSignedOut(err)) setSignedOut(true)
      else setError(messageOf(err))
      return false
    } finally {
      setBusy(false)
    }
  }

  if (signedOut) return <Login onSuccess={load} />

  if (!data) {
    return (
      <main className={ui.center}>
        <p role="status">{error || 'Loading…'}</p>
        {error && (
          <button className={`${ui.button} mt-3`} onClick={load}>
            Try again
          </button>
        )}
      </main>
    )
  }

  const hidden = data.skills.filter((s) => !data.videos.some((v) => v.skillId === s.id)).length
  const stats = [
    { label: 'Skills', value: data.skills.length },
    { label: 'Videos', value: data.videos.length },
    { label: 'Skills hidden (no video)', value: hidden, warn: hidden > 0 },
  ]
  const latest = [...data.videos].sort((a, b) => b.id - a.id).slice(0, 4)

  return (
    <div className="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-4 p-3 md:grid-cols-[210px_minmax(0,1fr)] md:p-4">
      {/* Phones: a slim top bar, with the pages in a bottom navbar. */}
      <aside className={`${ui.card} flex items-center gap-1 max-md:p-2 md:sticky md:top-4 md:h-[calc(100dvh-2rem)] md:flex-col md:items-stretch`}>
        <p className={`${ui.heading} px-3.5 py-1 md:pb-4`}>Admin</p>
        <nav className="fixed inset-x-0 bottom-0 z-10 flex gap-1 border-t border-line bg-card px-2 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] md:static md:flex-col md:border-0 md:p-0">
          {(Object.keys(views) as View[]).map((key) => (
            <button key={key} className={`${navItem} max-md:flex-1 max-md:text-center`} aria-current={view === key ? 'page' : undefined} onClick={() => setView(key)}>
              {views[key]}
            </button>
          ))}
        </nav>
        <span className="flex-1" />
        <a className={navItem} href="/" target="_blank" rel="noreferrer">
          View site ↗
        </a>
        <button
          className={navItem}
          onClick={async () => {
            await run(() => api('/logout', { method: 'POST' }))
            setData(null)
          }}
        >
          Sign out
        </button>
      </aside>

      <main className="min-w-0 pb-24 md:pb-8">
        <header className={`${ui.row} mb-4`}>
          <h1 className={`${ui.title} w-full sm:w-auto sm:flex-1`}>{views[view]}</h1>
          <button className={`${ui.button} max-sm:flex-1`} onClick={() => setView('skills')}>
            + Add skill
          </button>
          <button className={`${ui.primary} max-sm:flex-1`} onClick={() => setUploading(true)}>
            ↑ Upload video
          </button>
        </header>
        {error && !uploading && (
          <p className={`${ui.error} mb-3`} role="alert">
            {error}
          </p>
        )}

        {view === 'overview' && (
          <>
            <dl className="mb-6 grid grid-cols-3 gap-3">
              {stats.map((stat) => (
                <div key={stat.label} className={ui.card}>
                  <dt className="text-sm text-muted">{stat.label}</dt>
                  <dd className={`text-3xl font-bold ${stat.warn ? 'text-accent' : ''}`}>{stat.value}</dd>
                </div>
              ))}
            </dl>
            <h2 className={`${ui.heading} mb-3`}>Latest videos</h2>
            <VideoGrid videos={latest} data={data} busy={busy} run={run} />
          </>
        )}
        {view === 'skills' && <Skills data={data} busy={busy} run={run} />}
        {view === 'videos' && <VideoLibrary data={data} busy={busy} run={run} />}
      </main>

      {uploading && <UploadDialog data={data} busy={busy} run={run} error={error} onClose={() => setUploading(false)} />}
    </div>
  )
}

import { useCallback, useEffect, useState } from 'react'
import type { AdminContent } from '@portfolio/shared'
import { api, isSignedOut, messageOf } from './api.ts'
import { ui } from './ui.ts'
import Login from './Login.tsx'
import Skills from './Skills.tsx'
import Videos from './Videos.tsx'

// Runs one change, then reloads the lists. Resolves to true when it worked.
export type Run = (action: () => Promise<unknown>) => Promise<boolean>

export interface SectionProps {
  data: AdminContent
  busy: boolean
  run: Run
}

export default function App() {
  const [data, setData] = useState<AdminContent | null>(null)
  const [signedOut, setSignedOut] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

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
      <main className={ui.main}>
        <p role="status">{error || 'Loading…'}</p>
        {error && (
          <button className={`${ui.button} mt-3`} onClick={load}>
            Try again
          </button>
        )}
      </main>
    )
  }

  return (
    <main className={ui.main}>
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-[1.4rem] font-bold">Portfolio Admin</h1>
        <button
          className={ui.button}
          onClick={async () => {
            await run(() => api('/logout', { method: 'POST' }))
            setData(null)
          }}
        >
          Sign out
        </button>
      </header>
      {error && (
        <p className={`${ui.error} mt-2`} role="alert">
          {error}
        </p>
      )}
      <Skills data={data} busy={busy} run={run} />
      <Videos data={data} busy={busy} run={run} />
    </main>
  )
}

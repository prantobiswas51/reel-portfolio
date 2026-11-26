import { useState, type FormEvent } from 'react'
import { api, messageOf } from './api.ts'
import { ui } from './ui.ts'

export default function Login({ onSuccess }: { onSuccess: () => Promise<void> }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    try {
      await api('/login', { method: 'POST', json: { password } })
      setPassword('')
      await onSuccess()
    } catch (err) {
      setError(messageOf(err))
    }
  }

  return (
    <main className={ui.main}>
      <form className={`${ui.card} ${ui.stack}`} onSubmit={submit}>
        <h1 className="text-[1.4rem] font-bold">Admin sign in</h1>
        <label className={ui.label}>
          Password
          <input
            className={ui.input}
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && (
          <p className={ui.error} role="alert">
            {error}
          </p>
        )}
        <button className={ui.primary}>Sign in</button>
      </form>
    </main>
  )
}

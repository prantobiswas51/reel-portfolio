import { useState, type FormEvent } from 'react'
import type { Skill } from '@portfolio/shared'
import type { Run, SectionProps } from './App.tsx'
import { api } from './api.ts'
import { ui } from './ui.ts'

export default function Skills({ data, busy, run }: SectionProps) {
  const [name, setName] = useState('')

  async function add(e: FormEvent) {
    e.preventDefault()
    if (await run(() => api('/skills', { method: 'POST', json: { name } }))) setName('')
  }

  return (
    <section>
      <h2 className={ui.heading}>Skills ({data.skills.length})</h2>
      <form className={ui.row} onSubmit={add}>
        <input
          className={`${ui.input} flex-1`}
          aria-label="New skill name"
          placeholder="New skill, e.g. React"
          maxLength={60}
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className={ui.primary} disabled={busy}>
          Add
        </button>
      </form>
      <ul className={ui.list}>
        {data.skills.map((skill) => (
          <SkillRow
            key={skill.id}
            skill={skill}
            count={data.videos.filter((v) => v.skillId === skill.id).length}
            busy={busy}
            run={run}
          />
        ))}
      </ul>
    </section>
  )
}

interface RowProps {
  skill: Skill
  count: number
  busy: boolean
  run: Run
}

function SkillRow({ skill, count, busy, run }: RowProps) {
  const [draft, setDraft] = useState<string | null>(null) // a string while renaming

  async function rename(e: FormEvent) {
    e.preventDefault()
    if (await run(() => api(`/skills/${skill.id}`, { method: 'PUT', json: { name: draft } }))) {
      setDraft(null)
    }
  }

  function remove() {
    const extra = count ? ` and its ${count} video(s)` : ''
    if (window.confirm(`Delete "${skill.name}"${extra}? This cannot be undone.`)) {
      run(() => api(`/skills/${skill.id}`, { method: 'DELETE' }))
    }
  }

  if (draft !== null) {
    return (
      <li className={ui.card}>
        <form className={ui.row} onSubmit={rename}>
          <input
            className={`${ui.input} flex-1`}
            aria-label="Skill name"
            maxLength={60}
            required
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button className={ui.primary} disabled={busy}>
            Save
          </button>
          <button className={ui.button} type="button" onClick={() => setDraft(null)}>
            Cancel
          </button>
        </form>
      </li>
    )
  }

  return (
    <li className={`${ui.card} ${ui.row}`}>
      <span className={ui.grow}>
        {skill.name}
        <small className="block text-[0.8rem] text-muted">
          {count ? `${count} video(s)` : 'No videos yet, hidden from visitors'}
        </small>
      </span>
      <button className={ui.button} onClick={() => setDraft(skill.name)}>
        Rename
      </button>
      <button className={ui.danger} disabled={busy} onClick={remove}>
        Delete
      </button>
    </li>
  )
}

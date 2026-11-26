import { useState } from 'react'
import type { Skill } from '@portfolio/shared'

interface Props {
  skills: Skill[]
  initial: number[]
  onDone: (picks: number[]) => void
}

export default function SkillPicker({ skills, initial, onDone }: Props) {
  const [selected, setSelected] = useState(() => initial.filter((id) => skills.some((s) => s.id === id)))
  const [query, setQuery] = useState('')
  const shown = skills.filter((s) => s.name.toLowerCase().includes(query.trim().toLowerCase()))

  const toggle = (id: number) =>
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))

  return (
    <section className="relative flex h-full min-h-0 flex-col">
      <header className="animate-rise px-6 pt-[calc(32px+env(safe-area-inset-top))] pb-4 text-center">
        <h1 className="text-[2.75rem] leading-none font-bold tracking-tight uppercase">
          I am
          <br />
          looking for
        </h1>
        <p className="mt-3 text-lg font-normal text-accent-strong">Pick your priority skills</p>
        <p className="mt-1 text-[0.95rem] leading-relaxed text-muted">
          Tap skills in order of priority. Your first pick plays first.
        </p>
        {/* text-base is 16px: any smaller and iOS zooms on focus */}
        <input
          className="mt-4 w-full rounded-full border border-line bg-card px-5 py-2.5 text-center text-base font-normal placeholder:text-muted"
          type="search"
          placeholder="Search skills…"
          aria-label="Search skills"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </header>

      <div className="flex min-h-0 flex-1 flex-wrap content-start justify-center gap-2.5 overflow-y-auto px-5 pt-1 pb-4">
        {shown.map((skill) => {
          const order = selected.indexOf(skill.id) + 1
          return (
            <button
              key={skill.id}
              className="flex min-h-11 items-center gap-2.5 rounded-full border border-blush bg-card px-5 font-normal shadow-sm shadow-accent/5 transition duration-200 active:scale-95 aria-pressed:border-accent-strong aria-pressed:bg-accent-strong aria-pressed:text-white aria-pressed:shadow-md aria-pressed:shadow-accent/30"
              aria-pressed={order > 0}
              onClick={() => toggle(skill.id)}
            >
              {order > 0 && (
                <span className="-ml-2.5 grid size-6 animate-pop place-items-center rounded-full bg-white text-xs font-bold text-accent-strong">
                  {order}
                </span>
              )}
              {skill.name}
            </button>
          )
        })}
        {shown.length === 0 && <p className="text-muted">No skill matches “{query}”.</p>}
      </div>

      <footer className="px-6 pt-3 pb-3">
        <button
          className="min-h-[52px] w-full rounded-full bg-ink text-[1.05rem] font-medium text-white shadow-lg shadow-black/10 transition active:scale-[0.98] disabled:opacity-30 disabled:shadow-none"
          disabled={selected.length === 0}
          onClick={() => onDone(selected)}
        >
          Show my reels{selected.length > 0 && ` (${selected.length})`}
        </button>
        <button className="min-h-11 w-full text-sm text-muted" onClick={() => onDone([])}>
          Skip, show everything
        </button>
      </footer>
    </section>
  )
}

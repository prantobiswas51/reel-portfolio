import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import type { Skill, Video } from '@portfolio/shared'
import type { Run, SectionProps } from './App.tsx'
import { api } from './api.ts'
import { ui } from './ui.ts'

// Form values are strings; the API converts skillId to a number.
interface VideoForm {
  skillId: string
  title: string
  description: string
}

const empty: VideoForm = { skillId: '', title: '', description: '' }

interface UploadProps extends SectionProps {
  error: string
  onClose: () => void
}

export function UploadDialog({ data, busy, run, error, onClose }: UploadProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [fields, setFields] = useState(empty)
  const [file, setFile] = useState<File | null>(null)
  const [fileKey, setFileKey] = useState(0) // changing it clears the file input
  const [fileError, setFileError] = useState('')
  const [done, setDone] = useState('')
  const [source, setSource] = useState<'file' | 'youtube'>('file')
  const [link, setLink] = useState('')

  useEffect(() => dialog.current?.showModal(), [])

  function pickFile(e: ChangeEvent<HTMLInputElement>) {
    const chosen = e.target.files?.[0] ?? null
    const tooBig = chosen !== null && chosen.size > data.maxUploadMb * 1024 * 1024
    setFileError(tooBig ? `The video is over ${data.maxUploadMb} MB.` : '')
    setFile(tooBig ? null : chosen)
    setDone('')
  }

  async function add(e: FormEvent) {
    e.preventDefault()
    const form = new FormData()
    Object.entries(fields).forEach(([key, value]) => form.append(key, value))
    if (source === 'youtube') form.append('youtubeUrl', link)
    else if (file) form.append('video', file)
    else return setFileError('Choose a video file.')
    setDone('')
    if (await run(() => api('/videos', { method: 'POST', form }))) {
      // Keep the skill selected, to make adding several videos quicker.
      setDone(`Added "${fields.title}".`)
      setLink('')
      setFields({ ...empty, skillId: fields.skillId })
      setFile(null)
      setFileKey((k) => k + 1)
    }
  }

  return (
    <dialog
      ref={dialog}
      className="m-auto w-[min(460px,calc(100%-24px))] rounded-2xl border border-line bg-page p-4 text-ink backdrop:bg-black/40"
      aria-label="Add video"
      onClose={onClose}
    >
      <div className={`${ui.row} mb-3`}>
        <h2 className={`${ui.heading} flex-1`}>Add video</h2>
        <button className={ui.button} type="button" onClick={onClose}>
          Close
        </button>
      </div>
      {data.skills.length === 0 ? (
        <p>Add a skill first, then you can upload videos for it.</p>
      ) : (
        <form className={ui.stack} onSubmit={add}>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Video source">
            {(['file', 'youtube'] as const).map((key) => (
              <button
                key={key}
                type="button"
                className={source === key ? ui.primary : ui.button}
                aria-pressed={source === key}
                onClick={() => {
                  setSource(key)
                  setFile(null)
                  setFileError('')
                  setDone('')
                }}
              >
                {key === 'file' ? 'Upload a file' : 'YouTube link'}
              </button>
            ))}
          </div>
          {source === 'file' ? (
            <label className="flex flex-col gap-2 rounded-2xl border-2 border-dashed border-accent/40 bg-blush/30 p-4 text-sm">
              Video (MP4 or WebM, up to {data.maxUploadMb} MB, vertical 9:16 fits best)
              <input
                className="w-full file:mr-3 file:rounded-full file:border file:border-line file:bg-card file:px-3 file:py-1"
                key={fileKey}
                type="file"
                accept="video/mp4,video/webm"
                onChange={pickFile}
              />
            </label>
          ) : (
            <label className={ui.label}>
              YouTube Shorts or video link (public or unlisted)
              <input
                className={ui.input}
                required
                inputMode="url"
                maxLength={200}
                placeholder="https://youtube.com/shorts/…"
                value={link}
                onChange={(e) => setLink(e.target.value)}
              />
            </label>
          )}
          <Fields skills={data.skills} value={fields} onChange={setFields} />
          {(fileError || error) && (
            <p className={ui.error} role="alert">
              {fileError || error}
            </p>
          )}
          {done && <p role="status">{done}</p>}
          <button className={ui.primary} disabled={busy}>
            {busy ? 'Working…' : 'Add video'}
          </button>
        </form>
      )}
    </dialog>
  )
}

export function VideoGrid({ videos, data, busy, run }: SectionProps & { videos: Video[] }) {
  if (videos.length === 0) return <p className="text-muted">No videos to show.</p>
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
      {videos.map((video) => (
        <VideoCard key={video.id} video={video} skills={data.skills} busy={busy} run={run} />
      ))}
    </ul>
  )
}

export function VideoLibrary(props: SectionProps) {
  const [skillId, setSkillId] = useState('')
  const [query, setQuery] = useState('')
  const shown = props.data.videos.filter(
    (v) =>
      (!skillId || v.skillId === Number(skillId)) && v.title.toLowerCase().includes(query.trim().toLowerCase()),
  )

  return (
    <section>
      <div className="mb-3 grid gap-2 sm:grid-cols-[200px_1fr]">
        <select className={ui.input} aria-label="Filter by skill" value={skillId} onChange={(e) => setSkillId(e.target.value)}>
          <option value="">All skills</option>
          {props.data.skills.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <input
          className={ui.input}
          type="search"
          aria-label="Search videos"
          placeholder="Search by title…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <VideoGrid {...props} videos={shown} />
    </section>
  )
}

interface FieldsProps {
  skills: Skill[]
  value: VideoForm
  onChange: (value: VideoForm) => void
}

function Fields({ skills, value, onChange }: FieldsProps) {
  const set =
    (key: keyof VideoForm) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      onChange({ ...value, [key]: e.target.value })

  return (
    <>
      <label className={ui.label}>
        Skill
        <select className={ui.input} required value={value.skillId} onChange={set('skillId')}>
          <option value="">Choose a skill</option>
          {skills.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      <label className={ui.label}>
        Title
        <input className={ui.input} required maxLength={120} value={value.title} onChange={set('title')} />
      </label>
      <label className={ui.label}>
        Description (optional)
        <textarea
          className={ui.input}
          rows={3}
          maxLength={500}
          value={value.description}
          onChange={set('description')}
        />
      </label>
    </>
  )
}

interface RowProps {
  video: Video
  skills: Skill[]
  busy: boolean
  run: Run
}

function VideoCard({ video, skills, busy, run }: RowProps) {
  const [draft, setDraft] = useState<VideoForm | null>(null) // an object while editing

  async function save(e: FormEvent) {
    e.preventDefault()
    if (await run(() => api(`/videos/${video.id}`, { method: 'PUT', json: draft }))) setDraft(null)
  }

  function remove() {
    if (window.confirm(`Delete "${video.title}"? This cannot be undone.`)) {
      run(() => api(`/videos/${video.id}`, { method: 'DELETE' }))
    }
  }

  return (
    <li className={`flex min-w-0 flex-col gap-2 rounded-2xl border border-line bg-card p-2.5 ${draft ? 'col-span-full' : ''}`}>
      {video.youtubeId ? (
        <a href={`https://youtu.be/${video.youtubeId}`} target="_blank" rel="noreferrer" className="contents">
          <img
            className={`aspect-[9/16] rounded-xl bg-black object-cover ${draft ? 'w-40 self-center' : 'w-full'}`}
            src={`https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`}
            alt={`Open "${video.title}" on YouTube`}
          />
        </a>
      ) : (
        <video
          className={`aspect-[9/16] rounded-xl bg-black object-cover ${draft ? 'w-40 self-center' : 'w-full'}`}
          src={video.src}
          controls
          preload="metadata"
          playsInline
        />
      )}
      {draft ? (
        <form className={ui.stack} onSubmit={save}>
          <Fields skills={skills} value={draft} onChange={setDraft} />
          <div className={ui.row}>
            <button className={ui.primary} disabled={busy}>
              Save
            </button>
            <button className={ui.button} type="button" onClick={() => setDraft(null)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-1 flex-col items-start gap-1.5 wrap-anywhere">
          <strong className="leading-tight">{video.title}</strong>
          <span className="rounded-full bg-blush px-2.5 text-xs font-semibold text-accent">
            {skills.find((s) => s.id === video.skillId)?.name}
          </span>
          <p className="line-clamp-2 text-sm text-muted">{video.description}</p>
          <div className={`${ui.row} mt-auto`}>
            <button
              className={ui.button}
              onClick={() =>
                setDraft({
                  skillId: String(video.skillId),
                  title: video.title,
                  description: video.description,
                })
              }
            >
              Edit
            </button>
            <button className={ui.danger} disabled={busy} onClick={remove}>
              Delete
            </button>
          </div>
        </div>
      )}
    </li>
  )
}

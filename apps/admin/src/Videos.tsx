import { useState, type ChangeEvent, type FormEvent } from 'react'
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

export default function Videos({ data, busy, run }: SectionProps) {
  const [fields, setFields] = useState(empty)
  const [file, setFile] = useState<File | null>(null)
  const [fileKey, setFileKey] = useState(0) // changing it clears the file input
  const [fileError, setFileError] = useState('')

  function pickFile(e: ChangeEvent<HTMLInputElement>) {
    const chosen = e.target.files?.[0] ?? null
    const tooBig = chosen !== null && chosen.size > data.maxUploadMb * 1024 * 1024
    setFileError(tooBig ? `The video is over ${data.maxUploadMb} MB.` : '')
    setFile(tooBig ? null : chosen)
  }

  async function add(e: FormEvent) {
    e.preventDefault()
    if (!file) return setFileError('Choose a video file.')
    const form = new FormData()
    Object.entries(fields).forEach(([key, value]) => form.append(key, value))
    form.append('video', file)
    if (await run(() => api('/videos', { method: 'POST', form }))) {
      // Keep the skill selected, to make adding several videos quicker.
      setFields({ ...empty, skillId: fields.skillId })
      setFile(null)
      setFileKey((k) => k + 1)
    }
  }

  return (
    <section>
      <h2 className={ui.heading}>Videos ({data.videos.length})</h2>
      {data.skills.length === 0 ? (
        <p>Add a skill first, then you can upload videos for it.</p>
      ) : (
        <form className={`${ui.card} ${ui.stack}`} onSubmit={add}>
          <Fields skills={data.skills} value={fields} onChange={setFields} />
          <label className={ui.label}>
            Video (MP4 or WebM, up to {data.maxUploadMb} MB, vertical 9:16 fits best)
            <input
              className={`${ui.input} file:mr-3 file:rounded-md file:border file:border-line file:bg-card file:px-2.5 file:py-0.5`}
              key={fileKey}
              type="file"
              accept="video/mp4,video/webm"
              onChange={pickFile}
            />
          </label>
          {fileError && (
            <p className={ui.error} role="alert">
              {fileError}
            </p>
          )}
          <button className={ui.primary} disabled={busy}>
            {busy ? 'Working…' : 'Upload video'}
          </button>
        </form>
      )}
      <ul className={ui.list}>
        {data.videos.map((video) => (
          <VideoRow key={video.id} video={video} skills={data.skills} busy={busy} run={run} />
        ))}
      </ul>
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

function VideoRow({ video, skills, busy, run }: RowProps) {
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
    <li className={`${ui.card} flex flex-wrap gap-3.5`}>
      <video
        className="aspect-[9/16] w-[120px] rounded-[10px] bg-black object-cover"
        src={video.src}
        controls
        preload="metadata"
        playsInline
      />
      {draft ? (
        <form className={`${ui.stack} ${ui.grow} basis-[200px]`} onSubmit={save}>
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
        <div className={`${ui.stack} ${ui.grow} basis-[200px]`}>
          <div>
            <strong>{video.title}</strong>
            <small className="block text-[0.8rem] text-muted">
              {skills.find((s) => s.id === video.skillId)?.name}
            </small>
          </div>
          <p>{video.description}</p>
          <div className={ui.row}>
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

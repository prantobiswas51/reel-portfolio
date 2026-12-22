import { Router } from 'express'
import type { Content, Skill, Video } from '@portfolio/shared'
import { query } from './db.ts'
import { login, logout, requireAdmin } from './auth.ts'
import { upload, removeFile, MAX_UPLOAD_MB } from './uploads.ts'
import { youtubeId } from './youtube.ts'

const fail = (status: number, message: string) => Object.assign(new Error(message), { status })

function text(value: unknown, label: string, max: number, required = true) {
  const clean = String(value ?? '').trim()
  if (required && !clean) throw fail(400, `${label} is required.`)
  if (clean.length > max) throw fail(400, `${label} must be ${max} characters or fewer.`)
  return clean
}

function id(value: unknown) {
  const n = Number(value)
  if (!Number.isInteger(n) || n < 1 || n > 2147483647) throw fail(400, 'Invalid id.')
  return n
}

const videoFields = (body: Record<string, unknown> = {}) => [
  id(body.skillId),
  text(body.title, 'Title', 120),
  text(body.description, 'Description', 500, false),
]

async function content(): Promise<Content> {
  const [skills, videos] = await Promise.all([
    query<Skill>('SELECT id, name FROM skills ORDER BY lower(name)'),
    query<Video>(`SELECT id, skill_id AS "skillId", title, description,
                         COALESCE('/uploads/' || filename, '') AS src,
                         youtube_id AS "youtubeId"
                    FROM videos ORDER BY created_at DESC, id DESC`),
  ])
  return { skills, videos }
}

export const router = Router()

// Public: visitors only see skills that have at least one video.
router.get('/content', async (req, res) => {
  const { skills, videos } = await content()
  res.json({ skills: skills.filter((s) => videos.some((v) => v.skillId === s.id)), videos })
})

const admin = Router()
router.use('/admin', admin)

admin.post('/login', login)
admin.post('/logout', logout)
admin.use(requireAdmin) // every route below needs a signed-in admin

admin.get('/content', async (req, res) => {
  res.json({ ...(await content()), maxUploadMb: MAX_UPLOAD_MB })
})

admin.post('/skills', async (req, res) => {
  const [row] = await query<Skill>('INSERT INTO skills (name) VALUES ($1) RETURNING id, name', [
    text(req.body?.name, 'Skill name', 60),
  ])
  res.status(201).json(row)
})

admin.put('/skills/:id', async (req, res) => {
  const [row] = await query<Skill>('UPDATE skills SET name = $1 WHERE id = $2 RETURNING id, name', [
    text(req.body?.name, 'Skill name', 60),
    id(req.params.id),
  ])
  if (!row) throw fail(404, 'Skill not found.')
  res.json(row)
})

// Deleting a skill also deletes its videos and their files.
// One statement, so the list of files matches what was actually deleted.
admin.delete('/skills/:id', async (req, res) => {
  const rows = await query<{ filename: string | null }>(
    `WITH files AS (SELECT filename FROM videos WHERE skill_id = $1),
          gone  AS (DELETE FROM skills WHERE id = $1 RETURNING id)
     SELECT gone.id, files.filename FROM gone LEFT JOIN files ON true`,
    [id(req.params.id)],
  )
  if (rows.length === 0) throw fail(404, 'Skill not found.')
  await Promise.all(rows.flatMap((r) => (r.filename ? [removeFile(r.filename)] : [])))
  res.status(204).end()
})

// Takes either an uploaded file or a YouTube link.
admin.post('/videos', upload.single('video'), async (req, res) => {
  const { file } = req
  try {
    const link = text(req.body?.youtubeUrl, 'YouTube link', 200, false)
    if (file && link) throw fail(400, 'Send a video file or a YouTube link, not both.')
    if (!file && !link) throw fail(400, 'Choose a video file or paste a YouTube link.')
    const youtube = link ? youtubeId(link) : null
    if (link && !youtube) throw fail(400, 'That is not a YouTube video or Shorts link.')
    const [row] = await query(
      `INSERT INTO videos (skill_id, title, description, filename, youtube_id)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [...videoFields(req.body), file?.filename ?? null, youtube],
    )
    res.status(201).json(row)
  } catch (err) {
    if (file) await removeFile(file.filename) // do not keep a file with no database row
    throw err
  }
})

admin.put('/videos/:id', async (req, res) => {
  const [row] = await query(
    `UPDATE videos SET skill_id = $1, title = $2, description = $3
      WHERE id = $4 RETURNING id`,
    [...videoFields(req.body), id(req.params.id)],
  )
  if (!row) throw fail(404, 'Video not found.')
  res.json(row)
})

admin.delete('/videos/:id', async (req, res) => {
  const [row] = await query<{ filename: string | null }>(
    'DELETE FROM videos WHERE id = $1 RETURNING filename',
    [id(req.params.id)],
  )
  if (!row) throw fail(404, 'Video not found.')
  if (row.filename) await removeFile(row.filename)
  res.status(204).end()
})

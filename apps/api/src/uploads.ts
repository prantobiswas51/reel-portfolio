import { randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { unlink } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import multer from 'multer'

export const UPLOAD_DIR =
  process.env.UPLOAD_DIR ?? fileURLToPath(new URL('../uploads', import.meta.url))
mkdirSync(UPLOAD_DIR, { recursive: true })

export const MAX_UPLOAD_MB = Number(process.env.MAX_UPLOAD_MB) || 100

// The saved extension comes from this list, never from the uploaded file's name.
const TYPES: Record<string, string> = { 'video/mp4': '.mp4', 'video/webm': '.webm' }

export const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, done) => done(null, randomUUID() + TYPES[file.mimetype]),
  }),
  limits: { fileSize: MAX_UPLOAD_MB * 1024 * 1024, files: 1 },
  fileFilter: (req, file, done) => {
    if (TYPES[file.mimetype]) return done(null, true)
    done(Object.assign(new Error('Only MP4 or WebM videos are allowed.'), { status: 400 }))
  },
})

export const removeFile = (filename: string) =>
  unlink(path.join(UPLOAD_DIR, filename)).catch((err: NodeJS.ErrnoException) => {
    if (err.code !== 'ENOENT') console.error('Could not delete', filename, err.message)
  })

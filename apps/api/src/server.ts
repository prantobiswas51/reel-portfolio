import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import express, { type ErrorRequestHandler } from 'express'
import multer from 'multer'
import { router } from './routes.ts'
import { UPLOAD_DIR, MAX_UPLOAD_MB } from './uploads.ts'

const app = express()
app.disable('x-powered-by')
// Behind a reverse proxy on the same machine, use the visitor's address it forwards.
// Without this, the login limit would treat every visitor as one. Headers sent from
// other machines are not trusted.
app.set('trust proxy', 'loopback')
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff')
  next()
})
app.use(express.json({ limit: '20kb' }))
app.use('/uploads', express.static(UPLOAD_DIR, { index: false }))
app.use('/api', router)
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found.' })
})

// After `npm run build`, this one server also serves both front ends.
for (const [route, folder] of [['/admin', 'admin'], ['/', 'web']] as const) {
  const dist = fileURLToPath(new URL(`../../${folder}/dist`, import.meta.url))
  if (existsSync(dist)) app.use(route, express.static(dist))
}

const handleError: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) {
    next(err)
  } else if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE' ? `The video is over ${MAX_UPLOAD_MB} MB.` : 'Upload failed.'
    res.status(400).json({ error: message })
  } else if (err.code === '23505') {
    res.status(409).json({ error: 'That skill already exists.' })
  } else if (err.code === '23503') {
    res.status(400).json({ error: 'That skill no longer exists.' })
  } else if (err.status < 500) {
    res.status(err.status).json({ error: err.message })
  } else {
    console.error(err)
    res.status(500).json({ error: 'Something went wrong on the server.' })
  }
}
app.use(handleError)

const port = Number(process.env.PORT) || 4000
// On a server, set HOST=127.0.0.1 so only the reverse proxy can reach the app.
app.listen(port, process.env.HOST || '::', () => console.log(`API running on http://localhost:${port}`))

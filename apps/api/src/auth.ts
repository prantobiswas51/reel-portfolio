// Single-admin login: the password lives in .env and the session is a signed cookie.
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import type { CookieOptions, NextFunction, Request, Response } from 'express'

const PASSWORD = process.env.ADMIN_PASSWORD ?? ''
if (PASSWORD.length < 12) {
  console.error('ADMIN_PASSWORD in .env must be at least 12 characters.')
  process.exit(1)
}

// A new key on each start, so restarting the server signs the admin out.
const SECRET = randomBytes(32)
const COOKIE = 'admin_session'
const LIFETIME_MS = 8 * 60 * 60 * 1000
const MAX_FAILURES = 5
const LOCK_MS = 15 * 60 * 1000
const failures = new Map<string, { count: number; until: number }>() // keyed by IP

const sha = (s: string) => createHash('sha256').update(s).digest()
const sign = (value: string) => createHmac('sha256', SECRET).update(value).digest('base64url')
const same = (a: string, b: string) => timingSafeEqual(sha(a), sha(b))

const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  path: '/api/admin',
}

export function login(req: Request, res: Response) {
  const ip = req.ip ?? 'unknown'
  const entry = failures.get(ip)
  if (entry && entry.until < Date.now()) failures.delete(ip)
  const recent = failures.get(ip)
  if (recent && recent.count >= MAX_FAILURES) {
    res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' })
    return
  }

  if (!same(String(req.body?.password ?? ''), PASSWORD)) {
    failures.set(ip, { count: (recent?.count ?? 0) + 1, until: Date.now() + LOCK_MS })
    res.status(401).json({ error: 'Wrong password.' })
    return
  }

  failures.delete(ip)
  const expires = String(Date.now() + LIFETIME_MS)
  res.cookie(COOKIE, `${expires}.${sign(expires)}`, { ...cookieOptions, maxAge: LIFETIME_MS })
  res.status(204).end()
}

export function logout(req: Request, res: Response) {
  res.clearCookie(COOKIE, cookieOptions)
  res.status(204).end()
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.cookie
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1)
  const [expires = '', signature] = (token ?? '').split('.')
  if (signature && same(signature, sign(expires)) && Number(expires) > Date.now()) {
    next()
    return
  }
  res.status(401).json({ error: 'Please sign in.' })
}

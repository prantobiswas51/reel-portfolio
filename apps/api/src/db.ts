import pg from 'pg'
import { DATABASE_URL } from './database-url.ts'

export const pool = new pg.Pool({ connectionString: DATABASE_URL })

// Without this handler, a dropped idle connection would crash the server.
pool.on('error', (err) => console.error('Database connection error:', err.message))

export const query = async <T extends pg.QueryResultRow>(text: string, values?: unknown[]) =>
  (await pool.query<T>(text, values)).rows

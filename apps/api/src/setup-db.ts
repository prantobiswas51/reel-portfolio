// Creates the database if it is missing, then creates the tables. Safe to re-run.
import { readFile } from 'node:fs/promises'
import pg from 'pg'
import { DATABASE_URL as url } from './database-url.ts'

async function connect(connectionString: string) {
  const client = new pg.Client({ connectionString })
  await client.connect()
  return client
}

let client: pg.Client
try {
  client = await connect(url)
} catch (err) {
  if ((err as { code?: string }).code !== '3D000') throw err // 3D000: database does not exist
  const target = new URL(url)
  const name = decodeURIComponent(target.pathname.slice(1))
  target.pathname = '/postgres'
  const server = await connect(target.href)
  await server.query(`CREATE DATABASE ${server.escapeIdentifier(name)}`)
  await server.end()
  console.log(`Created database "${name}".`)
  client = await connect(url)
}

await client.query(await readFile(new URL('./schema.sql', import.meta.url), 'utf8'))
await client.end()
console.log('Tables are ready.')

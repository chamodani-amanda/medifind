import 'dotenv/config'
import pg from 'pg'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const { Pool } = pg
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const schemaPath = path.join(__dirname, 'schema.sql')

if (!process.env.DATABASE_URL) {
  throw new Error(
    'DATABASE_URL environment variable is required. Copy server/.env.example to server/.env and set it.',
  )
}

// Managed Postgres hosts (Render/Railway/Neon/Supabase, etc.) put `sslmode=require`
// in the connection string and use certs that Node won't have in its trust store,
// so `rejectUnauthorized` has to be off; local Postgres has no SSL at all.
const useSSL = /sslmode=require/.test(process.env.DATABASE_URL) || process.env.DATABASE_SSL === 'true'

export const db = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: useSSL ? { rejectUnauthorized: false } : false,
})

// Idempotent (CREATE TABLE/INDEX IF NOT EXISTS) — safe to run on every boot.
await db.query(fs.readFileSync(schemaPath, 'utf8'))

export default db

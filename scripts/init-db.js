import dotenv from 'dotenv'
import { Pool } from 'pg'
import { SCHEMA_SQL } from '../netlify/functions/db.js'

dotenv.config()

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: true,
})

try {
  console.log('Connecting to Neon database...')
  await pool.query(SCHEMA_SQL)
  console.log('Database schema ready')
} catch (error) {
  console.error('Error initializing database:', error)
  process.exitCode = 1
} finally {
  await pool.end()
}

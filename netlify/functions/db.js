import { Pool } from 'pg'

const normalizeConnectionString = (rawValue) => {
  if (!rawValue) {
    throw new Error('DATABASE_URL is not set')
  }

  const trimmed = rawValue.trim()

  // Handle values accidentally pasted as: psql 'postgresql://...'
  const match = trimmed.match(/(postgres(?:ql)?:\/\/[^\s'"`]+)/i)
  const extracted = match ? match[1] : trimmed

  try {
    const url = new URL(extracted)
    if (url.protocol !== 'postgresql:' && url.protocol !== 'postgres:') {
      throw new Error('Invalid protocol')
    }
    return extracted
  } catch {
    throw new Error('DATABASE_URL is malformed. Paste only the raw postgresql:// connection string.')
  }
}

let pool
const getPool = () => {
  if (!pool) {
    pool = new Pool({
      connectionString: normalizeConnectionString(process.env.DATABASE_URL),
      ssl: true,
    })
  }
  return pool
}

export const SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS cost_recipes (
    id BIGINT PRIMARY KEY,
    name VARCHAR(255) NOT NULL DEFAULT '',
    data JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`

let schemaReadyPromise
const ensureSchema = async () => {
  if (!schemaReadyPromise) {
    schemaReadyPromise = getPool().query(SCHEMA_SQL).catch((error) => {
      schemaReadyPromise = undefined
      throw error
    })
  }
  await schemaReadyPromise
}

// The whole recipe form lives in `data`; id and name are also columns for listing/sorting.
const toRecipe = (row) => ({ ...row.data, id: Number(row.id) })

export const getRecipes = async () => {
  await ensureSchema()
  const result = await getPool().query('SELECT id, data FROM cost_recipes ORDER BY updated_at DESC')
  return result.rows.map(toRecipe)
}

export const saveRecipe = async (recipe) => {
  await ensureSchema()
  const id = Number(recipe?.id)
  if (!Number.isSafeInteger(id)) {
    throw new Error('Recipe id is required')
  }
  const name = String(recipe.name ?? '').slice(0, 255)
  const result = await getPool().query(
    `INSERT INTO cost_recipes (id, name, data) VALUES ($1, $2, $3)
     ON CONFLICT (id) DO UPDATE
       SET name = EXCLUDED.name, data = EXCLUDED.data, updated_at = CURRENT_TIMESTAMP
     RETURNING id, data`,
    [id, name, JSON.stringify(recipe)],
  )
  return toRecipe(result.rows[0])
}

export const deleteRecipe = async (id) => {
  await ensureSchema()
  await getPool().query('DELETE FROM cost_recipes WHERE id = $1', [Number(id)])
  return { success: true }
}

import { getRecipes, saveRecipe, deleteRecipe } from './db.js'

const headers = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

const respond = (statusCode, body) => ({ statusCode, headers, body: JSON.stringify(body) })

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' }
  }

  try {
    switch (event.httpMethod) {
      case 'GET':
        return respond(200, await getRecipes())
      case 'POST':
      case 'PUT':
        return respond(200, await saveRecipe(JSON.parse(event.body || '{}')))
      case 'DELETE': {
        const { id } = JSON.parse(event.body || '{}')
        return respond(200, await deleteRecipe(id))
      }
      default:
        return respond(405, { error: 'Method not allowed' })
    }
  } catch (error) {
    console.error('API error:', error)
    return respond(500, { error: error.message })
  }
}

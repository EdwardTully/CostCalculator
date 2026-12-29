// Cloud (Netlify Functions + Neon) first; falls back to localStorage if the API is unreachable.
const API_BASE = '/.netlify/functions/recipes'
const LOCAL_KEY = 'costCalculatorRecipes'

let mode = 'checking'
export const getSyncMode = () => mode

const readLocal = () => {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]')
  } catch {
    return []
  }
}
const writeLocal = (recipes) => localStorage.setItem(LOCAL_KEY, JSON.stringify(recipes))

const goLocal = (reason) => {
  if (mode !== 'local') console.warn('Using local-only storage:', reason)
  mode = 'local'
}

const request = async (method, body) => {
  const response = await fetch(API_BASE, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!response.ok) throw new Error(`API ${method} failed (${response.status})`)
  return response.json()
}

export const loadRecipes = async () => {
  if (mode !== 'local') {
    try {
      const recipes = await request('GET')
      if (!Array.isArray(recipes)) throw new Error('Unexpected API response')
      mode = 'cloud'
      return recipes
    } catch (error) {
      goLocal(error)
    }
  }
  return readLocal()
}

export const saveRecipe = async (recipe) => {
  if (mode === 'cloud') {
    try {
      return await request('POST', recipe)
    } catch (error) {
      goLocal(error)
      throw new Error('Cloud save failed; switched to local-only mode. Press Save again to keep it on this device.')
    }
  }
  const recipes = readLocal()
  const index = recipes.findIndex((r) => r.id === recipe.id)
  if (index >= 0) recipes[index] = recipe
  else recipes.unshift(recipe)
  writeLocal(recipes)
  return recipe
}

export const deleteRecipe = async (id) => {
  if (mode === 'cloud') {
    try {
      await request('DELETE', { id })
      return
    } catch (error) {
      goLocal(error)
      throw new Error('Cloud delete failed; switched to local-only mode.')
    }
  }
  writeLocal(readLocal().filter((r) => r.id !== id))
}

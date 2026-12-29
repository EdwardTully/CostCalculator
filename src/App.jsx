import { useEffect, useState } from 'react'
import './App.css'
import RecipeEditor from './components/RecipeEditor'
import RecipeList from './components/RecipeList'
import { loadRecipes, saveRecipe, deleteRecipe, getSyncMode } from './utils/api'
import { newIngredient, newRecipe } from './utils/calculate'

const SYNC_LABELS = {
  cloud: 'Cloud Connected',
  local: 'Local Only',
  checking: 'Checking Cloud',
}

function App() {
  const [recipes, setRecipes] = useState([])
  const [active, setActive] = useState(null)
  const [syncMode, setSyncMode] = useState('checking')
  const [error, setError] = useState('')

  useEffect(() => {
    document.title = 'Recipe Cost Calculator'
    loadRecipes()
      .then(setRecipes)
      .catch((e) => setError(`Failed to load recipes: ${e.message}`))
      .finally(() => setSyncMode(getSyncMode()))
  }, [])

  const isSaved = (recipe) => recipes.some((r) => r.id === recipe.id)

  const handleSave = async (recipe) => {
    try {
      const saved = await saveRecipe(recipe)
      setRecipes((list) =>
        list.some((r) => r.id === saved.id)
          ? list.map((r) => (r.id === saved.id ? saved : r))
          : [saved, ...list],
      )
      setActive(saved)
      setError('')
      return true
    } catch (e) {
      setError(e.message)
      return false
    } finally {
      setSyncMode(getSyncMode())
    }
  }

  const handleDelete = async (recipe) => {
    if (!window.confirm(`Delete "${recipe.name || 'Untitled recipe'}"?`)) return
    try {
      await deleteRecipe(recipe.id)
      setRecipes((list) => list.filter((r) => r.id !== recipe.id))
      setActive(null)
      setError('')
    } catch (e) {
      setError(e.message)
    } finally {
      setSyncMode(getSyncMode())
    }
  }

  const handleDuplicate = (recipe) => {
    setActive({
      ...recipe,
      id: Date.now(),
      name: `${recipe.name} (copy)`,
      ingredients: recipe.ingredients.map((i) => ({ ...i, id: newIngredient().id })),
    })
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="title-row">
          <h1>Recipe Cost Calculator</h1>
          <span className={`sync-badge sync-${syncMode}`}>{SYNC_LABELS[syncMode]}</span>
        </div>
        {error && <p className="error-banner">{error}</p>}
      </header>

      <div className="app-container">
        <aside className="sidebar">
          <button type="button" className="btn btn-primary btn-block" onClick={() => setActive(newRecipe())}>
            + New Recipe
          </button>
          {recipes.length > 0 ? (
            <RecipeList recipes={recipes} selectedId={active?.id} onSelect={setActive} />
          ) : (
            <p className="empty-state">No saved recipes yet.</p>
          )}
        </aside>

        <main className="main-content">
          {active ? (
            <RecipeEditor
              key={active.id}
              recipe={active}
              isSaved={isSaved(active)}
              onSave={handleSave}
              onDelete={handleDelete}
              onDuplicate={handleDuplicate}
            />
          ) : (
            <div className="empty-state">
              <p>Create a new recipe or select one to see its cost per unit.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default App

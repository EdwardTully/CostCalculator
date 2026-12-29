import { formatMoney } from '../utils/format'
import { calculateRecipe } from '../utils/calculate'

export default function RecipeList({ recipes, selectedId, onSelect }) {
  return (
    <ul className="recipe-list">
      {recipes.map((recipe) => {
        const { costPerUnit } = calculateRecipe(recipe)
        return (
          <li key={recipe.id}>
            <button
              type="button"
              className={`recipe-item${recipe.id === selectedId ? ' selected' : ''}`}
              onClick={() => onSelect(recipe)}
            >
              <span className="recipe-item-name">{recipe.name || 'Untitled recipe'}</span>
              <span className="recipe-item-cost">
                {costPerUnit !== null ? `${formatMoney(costPerUnit)} / unit` : 'No yield set'}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

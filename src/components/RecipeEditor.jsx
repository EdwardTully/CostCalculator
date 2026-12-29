import { useMemo, useState } from 'react'
import IngredientRow from './IngredientRow'
import Results from './Results'
import UnitSelect from './UnitSelect'
import { calculateRecipe, newIngredient } from '../utils/calculate'
import { familyOf } from '../utils/units'

export default function RecipeEditor({ recipe, isSaved, onSave, onDelete, onDuplicate }) {
  const [draft, setDraft] = useState(recipe)
  const [baseline, setBaseline] = useState(recipe)
  const [saving, setSaving] = useState(false)
  const result = useMemo(() => calculateRecipe(draft), [draft])
  // Compared against the last-saved draft rather than the server copy, which may reorder JSON keys
  const dirty = !isSaved || JSON.stringify(draft) !== JSON.stringify(baseline)

  const set = (patch) => setDraft((d) => ({ ...d, ...patch }))

  const setYieldUnit = (yieldUnit) => {
    const sameFamily = familyOf(yieldUnit) === familyOf(draft.salesUnit)
    set({ yieldUnit, salesUnit: sameFamily ? draft.salesUnit : yieldUnit })
  }

  const updateIngredient = (updated) =>
    setDraft((d) => ({
      ...d,
      ingredients: d.ingredients.map((i) => (i.id === updated.id ? updated : i)),
    }))

  const addIngredient = () =>
    setDraft((d) => ({ ...d, ingredients: [...d.ingredients, newIngredient()] }))

  const removeIngredient = (id) =>
    setDraft((d) => ({ ...d, ingredients: d.ingredients.filter((i) => i.id !== id) }))

  // A row counts as blank when nothing has been entered in name, amount or cost
  const isEmptyRow = (i) => !i.name.trim() && i.amount === '' && i.price === ''
  const blankCount = draft.ingredients.filter(isEmptyRow).length
  const removeBlankIngredients = () =>
    setDraft((d) => ({ ...d, ingredients: d.ingredients.filter((i) => !isEmptyRow(i)) }))

  const handleSave = async () => {
    setSaving(true)
    try {
      if (await onSave(draft)) setBaseline(draft)
    } finally {
      setSaving(false)
    }
  }

  const linesById = Object.fromEntries(result.lines.map((l) => [l.id, l]))

  return (
    <div className="editor">
      <div className="editor-toolbar">
        <h2>{isSaved ? 'Edit recipe' : 'New recipe'}</h2>
        <div className="toolbar-actions">
          {isSaved && (
            <>
              <button type="button" className="btn btn-secondary" onClick={() => onDuplicate(draft)}>
                Duplicate
              </button>
              <button type="button" className="btn btn-danger" onClick={() => onDelete(draft)}>
                Delete
              </button>
            </>
          )}
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSave}
            disabled={!dirty || saving || !draft.name.trim()}
            title={!draft.name.trim() ? 'Enter a product name first' : undefined}
          >
            {saving ? 'Saving…' : dirty ? 'Save' : 'Saved'}
          </button>
        </div>
      </div>

      <section className="card">
        <h3>Product &amp; batch</h3>
        <div className="form-grid">
          <label className="field field-wide">
            <span className="field-label">Product name</span>
            <input
              type="text"
              value={draft.name}
              onChange={(e) => set({ name: e.target.value })}
              placeholder="e.g. Chocolate chip cookies"
            />
          </label>

          <div className="field">
            <span className="field-label">Batch yield</span>
            <div className="input-pair">
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={draft.yieldQty}
                onChange={(e) => set({ yieldQty: e.target.value })}
                aria-label="Batch yield quantity"
              />
              <UnitSelect value={draft.yieldUnit} onChange={setYieldUnit} label="Batch yield unit" />
            </div>
          </div>

          {draft.yieldUnit === 'each' && (
            <label className="field">
              <span className="field-label">Name of one unit (optional)</span>
              <input
                type="text"
                value={draft.unitName}
                onChange={(e) => set({ unitName: e.target.value })}
                placeholder="e.g. cookie"
              />
            </label>
          )}

          <label className="field">
            <span className="field-label">Waste / loss %</span>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              max="99.9"
              step="any"
              value={draft.wastePct}
              onChange={(e) => set({ wastePct: e.target.value })}
              placeholder="0"
            />
          </label>

          <label className="field">
            <span className="field-label">Sales unit name (optional)</span>
            <input
              type="text"
              value={draft.salesName}
              onChange={(e) => set({ salesName: e.target.value })}
              placeholder="e.g. Box"
            />
          </label>

          <div className="field">
            <span className="field-label">Amount in one sales unit</span>
            <div className="input-pair">
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={draft.salesQty}
                onChange={(e) => set({ salesQty: e.target.value })}
                aria-label="Amount in one sales unit"
              />
              <UnitSelect
                value={draft.salesUnit}
                onChange={(salesUnit) => set({ salesUnit })}
                family={familyOf(draft.yieldUnit)}
                label="Sales unit measure"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <h3>Ingredients</h3>
        {draft.ingredients.map((ingredient) => (
          <IngredientRow
            key={ingredient.id}
            ingredient={ingredient}
            line={linesById[ingredient.id]}
            onChange={updateIngredient}
            onRemove={() => removeIngredient(ingredient.id)}
          />
        ))}
        <div className="row-footer">
          <button type="button" className="btn btn-secondary" onClick={addIngredient}>
            + Add ingredient
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={removeBlankIngredients}
            disabled={blankCount === 0}
          >
            Remove blank rows{blankCount > 0 ? ` (${blankCount})` : ''}
          </button>
        </div>
      </section>

      <Results recipe={draft} result={result} />
    </div>
  )
}

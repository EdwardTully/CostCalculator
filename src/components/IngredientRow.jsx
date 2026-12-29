import { useState } from 'react'
import UnitSelect from './UnitSelect'
import MoneyInput from './MoneyInput'
import { formatMoney, formatNumber } from '../utils/format'
import { UNITS } from '../utils/units'
import { INGREDIENT_PRESETS, findPreset } from '../utils/ingredientPresets'

export default function IngredientRow({ ingredient, line, onChange, onRemove }) {
  const [showConversion, setShowConversion] = useState(false)
  const conversionOpen = showConversion || Boolean(line?.needsEquivalence)
  const amountUnitLabel = UNITS[ingredient.amountUnit].label

  const set = (patch) => onChange({ ...ingredient, ...patch })
  const setEquiv = (patch) => set({ equiv: { ...ingredient.equiv, ...patch } })
  const showError = line && line.error && !line.blank

  return (
    <div className={`ingredient-row${showError ? ' has-error' : ''}`}>
      <div className="ingredient-grid">
        <label className="field field-name">
          <span className="field-label">Ingredient</span>
          <input
            type="text"
            value={ingredient.name}
            onChange={(e) => set({ name: e.target.value })}
            placeholder="e.g. All-purpose flour"
          />
        </label>

        <div className="field">
          <span className="field-label">Amount needed</span>
          <div className="input-pair">
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={ingredient.amount}
              onChange={(e) => set({ amount: e.target.value })}
              aria-label="Amount needed"
            />
            <UnitSelect
              value={ingredient.amountUnit}
              onChange={(amountUnit) => set({ amountUnit })}
              label="Amount unit"
            />
          </div>
        </div>

        <div className="field field-price">
          <span className="field-label">Bought as (what the cost covers)</span>
          <div className="input-pair input-pair-price">
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={ingredient.purchaseQty}
              onChange={(e) => set({ purchaseQty: e.target.value })}
              aria-label="Purchase quantity"
            />
            <UnitSelect
              value={ingredient.purchaseUnit}
              onChange={(purchaseUnit) => set({ purchaseUnit })}
              includePack
              label="Purchase unit"
            />
            <span className="per">costs</span>
            <MoneyInput
              value={ingredient.price}
              onChange={(price) => set({ price })}
              label="Ingredient cost"
            />
          </div>
        </div>

        <div className="field field-measures">
          <span className="field-label">That purchase holds</span>
          <output className="measure-box" aria-label="Measures in purchase">
            {line?.amountPerPurchase != null ? (
              <>
                <strong>{formatNumber(line.amountPerPurchase)}</strong> {amountUnitLabel}
                {line.unitCost != null && (
                  <span className="measure-sub">{formatMoney(line.unitCost)} per {amountUnitLabel}</span>
                )}
              </>
            ) : line?.needsEquivalence ? (
              <span className="measure-sub">Add a conversion ⇄</span>
            ) : (
              '—'
            )}
          </output>
        </div>

        <div className="line-cost">
          <span className="field-label">Line cost</span>
          <strong>{line && !line.blank && line.cost !== null ? formatMoney(line.cost) : '—'}</strong>
        </div>

        <div className="row-actions">
          <button
            type="button"
            className={`btn btn-ghost btn-small${conversionOpen ? ' active' : ''}`}
            onClick={() => setShowConversion(!showConversion)}
            title="Add a custom conversion for this ingredient (e.g. 1 cup = 120 g)"
          >
            ⇄ Convert
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-small btn-danger-text"
            onClick={onRemove}
            aria-label="Remove ingredient"
            title="Remove ingredient"
          >
            ✕
          </button>
        </div>
      </div>

      {(conversionOpen || ingredient.purchaseUnit === 'pack') && (
        <div className="ingredient-extras">
          {ingredient.purchaseUnit === 'pack' && (
            <label className="field">
              <span className="field-label">Each pack / case contains</span>
              <div className="input-pair">
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  value={ingredient.packSize}
                  onChange={(e) => set({ packSize: e.target.value })}
                />
                <span className="per">each</span>
              </div>
            </label>
          )}

          {conversionOpen && (
            <div className="field">
              <span className="field-label">Ingredient conversion (weight ↔ volume ↔ count)</span>
              <select
                value=""
                onChange={(e) => {
                  const preset = findPreset(e.target.value)
                  if (preset) {
                    const { aQty, aUnit, bQty, bUnit } = preset
                    set({ equiv: { aQty, aUnit, bQty, bUnit } })
                  }
                }}
                aria-label="Fill from common ingredient"
              >
                <option value="">Quick fill from a common ingredient (approximate)…</option>
                {INGREDIENT_PRESETS.map((group) => (
                  <optgroup key={group.group} label={group.group}>
                    {group.items.map((item) => (
                      <option key={item.name} value={item.name}>
                        {item.name} — {item.aQty} {UNITS[item.aUnit].label} ≈ {item.bQty} g
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <div className="input-pair equiv">
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={ingredient.equiv.aQty}
                  onChange={(e) => setEquiv({ aQty: e.target.value })}
                  aria-label="Conversion quantity"
                />
                <UnitSelect
                  value={ingredient.equiv.aUnit}
                  onChange={(aUnit) => setEquiv({ aUnit })}
                  includePack
                  label="Conversion unit"
                />
                <span className="per">=</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={ingredient.equiv.bQty}
                  onChange={(e) => setEquiv({ bQty: e.target.value })}
                  aria-label="Equivalent quantity"
                />
                <UnitSelect
                  value={ingredient.equiv.bUnit}
                  onChange={(bUnit) => setEquiv({ bUnit })}
                  includePack
                  label="Equivalent unit"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {showError && <p className="row-error">{line.error}</p>}
    </div>
  )
}

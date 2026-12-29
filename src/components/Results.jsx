import { formatMoney, formatNumber } from '../utils/format'
import { UNITS } from '../utils/units'

export default function Results({ recipe, result }) {
  const unitLabel = recipe.yieldUnit === 'each'
    ? recipe.unitName.trim() || 'unit'
    : UNITS[recipe.yieldUnit].label
  const salesLabel = recipe.salesName.trim() || 'sales unit'

  return (
    <section className="results" aria-live="polite">
      <h2>Results</h2>

      <div className="result-cards">
        <div className="result-card">
          <span className="result-label">Total batch cost</span>
          <strong className="result-value">{formatMoney(result.totalCost)}</strong>
          {result.sellableQty !== null && (
            <span className="result-note">
              Makes {formatNumber(result.sellableQty)} sellable {unitLabel}
              {recipe.wastePct ? ` after ${recipe.wastePct}% waste` : ''}
            </span>
          )}
        </div>

        <div className="result-card result-card-primary">
          <span className="result-label">Cost per 1 {unitLabel}</span>
          <strong className="result-value">
            {result.costPerUnit !== null ? formatMoney(result.costPerUnit) : '—'}
          </strong>
          {result.yieldError && <span className="result-note">{result.yieldError}</span>}
        </div>

        <div className="result-card result-card-primary">
          <span className="result-label">Cost per {salesLabel}</span>
          <strong className="result-value">
            {result.costPerSalesUnit !== null ? formatMoney(result.costPerSalesUnit) : '—'}
          </strong>
          {result.salesError ? (
            <span className="result-note result-warning">{result.salesError}</span>
          ) : (
            result.costPerSalesUnit === null && (
              <span className="result-note">Enter a sales unit above (optional)</span>
            )
          )}
        </div>
      </div>

      {result.incompleteCount > 0 && (
        <p className="result-warning">
          {result.incompleteCount} ingredient row{result.incompleteCount === 1 ? '' : 's'} need
          attention and {result.incompleteCount === 1 ? 'is' : 'are'} not included in the totals.
        </p>
      )}
    </section>
  )
}

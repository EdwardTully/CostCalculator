import { ConversionError, convert, familyOf } from './units.js'

const newId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`

export const newIngredient = () => ({
  id: newId(),
  name: '',
  amount: '',
  amountUnit: 'g',
  price: '',
  purchaseQty: '1',
  purchaseUnit: 'lb',
  packSize: '',
  equiv: { aQty: '1', aUnit: 'cup', bQty: '', bUnit: 'g' },
})

export const DEFAULT_INGREDIENT_ROWS = 5

export const newRecipe = () => ({
  id: Date.now(),
  name: '',
  unitName: '',
  yieldQty: '',
  yieldUnit: 'each',
  wastePct: '',
  salesName: '',
  salesQty: '',
  salesUnit: 'each',
  ingredients: Array.from({ length: DEFAULT_INGREDIENT_ROWS }, newIngredient),
})

const num = (value) => {
  if (value === '' || value === null || value === undefined) return NaN
  return Number(value)
}

const isBlankRow = (row) => row.amount === '' && row.price === ''

// Cost of one ingredient row. `amountPerPurchase` is how many of the recipe's measure
// (e.g. cups) fit in the stated purchase (e.g. 1 lb); the cost then follows from price / that.
export const calculateLine = (row) => {
  const blank = isBlankRow(row)
  const amount = num(row.amount)
  const price = num(row.price)
  const purchaseQty = num(row.purchaseQty)
  const line = {
    id: row.id,
    blank,
    cost: blank ? 0 : null,
    error: null,
    amountPerPurchase: null,
    unitCost: null,
  }

  if (purchaseQty > 0) {
    try {
      line.amountPerPurchase = convert(purchaseQty, row.purchaseUnit, row.amountUnit, {
        packSize: row.packSize,
        equiv: row.equiv,
      })
    } catch (error) {
      if (!(error instanceof ConversionError)) throw error
      line.needsEquivalence = error.needsEquivalence
      if (!blank) line.error = error.message
    }
  }

  if (blank) return line
  if (!(amount >= 0)) return { ...line, error: 'Enter the amount needed' }
  if (!(price >= 0)) return { ...line, error: 'Enter the ingredient cost' }
  if (!(purchaseQty > 0)) return { ...line, error: 'Enter the quantity the cost applies to' }
  if (line.error) return line

  line.unitCost = price / line.amountPerPurchase
  line.cost = amount * line.unitCost
  return line
}


export const calculateRecipe = (recipe) => {
  const lines = recipe.ingredients.map(calculateLine)
  const active = lines.filter((l) => !l.blank)
  const incompleteCount = active.filter((l) => l.error).length
  const totalCost = active.reduce((sum, l) => sum + (l.cost ?? 0), 0)

  const yieldQty = num(recipe.yieldQty)
  const wastePct = recipe.wastePct === '' ? 0 : num(recipe.wastePct)
  const result = {
    lines,
    activeCount: active.length,
    incompleteCount,
    totalCost,
    sellableQty: null,
    costPerUnit: null,
    costPerSalesUnit: null,
    yieldError: null,
    salesError: null,
  }

  if (!(yieldQty > 0)) {
    result.yieldError = 'Enter the batch yield to see cost per unit'
    return result
  }
  if (!(wastePct >= 0 && wastePct < 100)) {
    result.yieldError = 'Waste % must be between 0 and 99.9'
    return result
  }

  result.sellableQty = yieldQty * (1 - wastePct / 100)
  result.costPerUnit = totalCost / result.sellableQty

  const salesQty = num(recipe.salesQty)
  if (recipe.salesQty !== '' || recipe.salesName.trim()) {
    if (!(salesQty > 0)) {
      result.salesError = 'Enter how much is in one sales unit'
    } else if (familyOf(recipe.salesUnit) !== familyOf(recipe.yieldUnit)) {
      result.salesError = 'Sales unit must be the same kind of measure as the batch yield'
    } else {
      const yieldUnitsPerSale = convert(salesQty, recipe.salesUnit, recipe.yieldUnit)
      result.costPerSalesUnit = result.costPerUnit * yieldUnitsPerSale
    }
  }

  return result
}

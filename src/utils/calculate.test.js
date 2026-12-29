import { describe, expect, it } from 'vitest'
import { calculateLine, calculateRecipe, newIngredient, newRecipe } from './calculate.js'

const row = (overrides) => ({ ...newIngredient(), ...overrides })

describe('calculateLine', () => {
  it('skips rows with no amount and no price', () => {
    expect(calculateLine(row({ name: 'Flour' })).blank).toBe(true)
  })

  it('converts the amount into the purchase unit', () => {
    // $2 per lb, using 8 oz -> $1
    const line = calculateLine(
      row({ amount: '8', amountUnit: 'oz', price: '2', purchaseQty: '1', purchaseUnit: 'lb' }),
    )
    expect(line.cost).toBeCloseTo(1, 6)
  })

  it('handles a price that applies to a multi-unit purchase', () => {
    // $10 per 5 lb bag, using 1 kg
    const line = calculateLine(
      row({ amount: '1', amountUnit: 'kg', price: '10', purchaseQty: '5', purchaseUnit: 'lb' }),
    )
    expect(line.cost).toBeCloseTo((10 * (1000 / 453.59237)) / 5, 6)
  })

  it('prices count ingredients bought by the pack', () => {
    // $6 per 12-pack, using 3 each -> $1.50
    const line = calculateLine(
      row({
        amount: '3', amountUnit: 'each', price: '6', purchaseQty: '1', purchaseUnit: 'pack', packSize: '12',
      }),
    )
    expect(line.cost).toBeCloseTo(1.5, 6)
  })

  it('flags weight-to-volume conversions that lack an equivalence', () => {
    const line = calculateLine(
      row({ amount: '2', amountUnit: 'cup', price: '2', purchaseQty: '1', purchaseUnit: 'lb' }),
    )
    expect(line.cost).toBeNull()
    expect(line.needsEquivalence).toBe(true)
  })

  it('uses the ingredient equivalence to bridge cups and pounds', () => {
    // 1 cup = 120 g; $2/lb; 2 cups = 240 g
    const line = calculateLine(
      row({
        amount: '2', amountUnit: 'cup', price: '2', purchaseQty: '1', purchaseUnit: 'lb',
        equiv: { aQty: '1', aUnit: 'cup', bQty: '120', bUnit: 'g' },
      }),
    )
    expect(line.cost).toBeCloseTo((2 * 240) / 453.59237, 6)
  })

  it('works when the equivalence is entered in the opposite direction', () => {
    const line = calculateLine(
      row({
        amount: '240', amountUnit: 'g', price: '5', purchaseQty: '1', purchaseUnit: 'cup',
        equiv: { aQty: '1', aUnit: 'cup', bQty: '120', bUnit: 'g' },
      }),
    )
    expect(line.cost).toBeCloseTo(10, 6)
  })

  it('reports how many recipe measures are in the purchase, even before an amount is entered', () => {
    // 1 cup = 120 g, so 1 lb holds ~3.78 cups
    const line = calculateLine(
      row({
        amountUnit: 'cup', purchaseQty: '1', purchaseUnit: 'lb',
        equiv: { aQty: '1', aUnit: 'cup', bQty: '120', bUnit: 'g' },
      }),
    )
    expect(line.blank).toBe(true)
    expect(line.amountPerPurchase).toBeCloseTo(453.59237 / 120, 6)
  })

  it('requires a pack size when buying by the pack', () => {
    const line = calculateLine(
      row({ amount: '1', amountUnit: 'each', price: '6', purchaseUnit: 'pack', packSize: '' }),
    )
    expect(line.error).toMatch(/pack/)
  })
})

describe('calculateRecipe', () => {
  const base = () => ({
    ...newRecipe(),
    ingredients: [
      row({ amount: '1', amountUnit: 'lb', price: '3', purchaseQty: '1', purchaseUnit: 'lb' }),
      row({ amount: '6', amountUnit: 'each', price: '3', purchaseQty: '1', purchaseUnit: 'dozen' }),
      row({}),
    ],
  })

  it('totals the batch and divides by yield', () => {
    const result = calculateRecipe({ ...base(), yieldQty: '24', yieldUnit: 'each' })
    expect(result.totalCost).toBeCloseTo(4.5, 6)
    expect(result.costPerUnit).toBeCloseTo(4.5 / 24, 6)
    expect(result.costPerSalesUnit).toBeNull()
  })

  it('reduces sellable yield by waste %', () => {
    const result = calculateRecipe({ ...base(), yieldQty: '20', yieldUnit: 'each', wastePct: '10' })
    expect(result.sellableQty).toBeCloseTo(18, 6)
    expect(result.costPerUnit).toBeCloseTo(4.5 / 18, 6)
  })

  it('prices a sales unit made of several yield units', () => {
    const result = calculateRecipe({
      ...base(), yieldQty: '24', yieldUnit: 'each', salesName: 'Box', salesQty: '1', salesUnit: 'dozen',
    })
    expect(result.costPerSalesUnit).toBeCloseTo((4.5 / 24) * 12, 6)
  })

  it('converts sales unit within the same family (lb yield sold by the oz)', () => {
    const result = calculateRecipe({
      ...base(), yieldQty: '10', yieldUnit: 'lb', salesName: 'Jar', salesQty: '16', salesUnit: 'oz',
    })
    expect(result.costPerUnit).toBeCloseTo(0.45, 6)
    expect(result.costPerSalesUnit).toBeCloseTo(0.45, 6)
  })

  it('reports a mismatched sales unit instead of a number', () => {
    const result = calculateRecipe({
      ...base(), yieldQty: '10', yieldUnit: 'lb', salesQty: '1', salesUnit: 'each',
    })
    expect(result.costPerSalesUnit).toBeNull()
    expect(result.salesError).toBeTruthy()
  })

  it('counts rows that need attention', () => {
    const recipe = base()
    recipe.ingredients.push(row({ amount: '1', price: '' }))
    expect(calculateRecipe({ ...recipe, yieldQty: '1' }).incompleteCount).toBe(1)
  })
})

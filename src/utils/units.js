// Each unit converts to its family's base unit: mass -> g, volume -> ml, count -> each.
export const UNITS = {
  g: { label: 'g', family: 'mass', factor: 1 },
  kg: { label: 'kg', family: 'mass', factor: 1000 },
  oz: { label: 'oz (weight)', family: 'mass', factor: 28.349523125 },
  lb: { label: 'lb', family: 'mass', factor: 453.59237 },

  ml: { label: 'ml', family: 'volume', factor: 1 },
  l: { label: 'L', family: 'volume', factor: 1000 },
  tsp: { label: 'tsp', family: 'volume', factor: 4.92892159375 },
  tbsp: { label: 'tbsp', family: 'volume', factor: 14.78676478125 },
  floz: { label: 'fl oz', family: 'volume', factor: 29.5735295625 },
  cup: { label: 'cup', family: 'volume', factor: 236.5882365 },
  pt: { label: 'pint', family: 'volume', factor: 473.176473 },
  qt: { label: 'quart', family: 'volume', factor: 946.352946 },
  gal: { label: 'gallon', family: 'volume', factor: 3785.411784 },

  each: { label: 'each', family: 'count', factor: 1 },
  dozen: { label: 'dozen', family: 'count', factor: 12 },
  // Factor comes from the user-entered pack size
  pack: { label: 'pack / case', family: 'count', factor: null },
}

export const FAMILY_LABELS = {
  mass: 'Weight',
  volume: 'Volume',
  count: 'Count',
}

export class ConversionError extends Error {
  constructor(message, { needsEquivalence = false } = {}) {
    super(message)
    this.name = 'ConversionError'
    this.needsEquivalence = needsEquivalence
  }
}

export const familyOf = (unit) => UNITS[unit]?.family

export const unitGroups = ({ includePack = true } = {}) =>
  Object.entries(FAMILY_LABELS).map(([family, label]) => ({
    family,
    label,
    units: Object.entries(UNITS)
      .filter(([key, u]) => u.family === family && (includePack || key !== 'pack'))
      .map(([key, u]) => ({ key, label: u.label })),
  }))

const toNumber = (value) => {
  if (value === '' || value === null || value === undefined) return NaN
  return Number(value)
}

export const factorOf = (unit, packSize) => {
  const def = UNITS[unit]
  if (!def) throw new ConversionError(`Unknown unit "${unit}"`)
  if (unit === 'pack') {
    const size = toNumber(packSize)
    if (!(size > 0)) throw new ConversionError('Enter how many units are in a pack')
    return size
  }
  return def.factor
}

// Convert `qty` between any two units. Same-family conversions are exact; crossing
// families (e.g. cups -> grams) needs `equiv`: { aQty, aUnit, bQty, bUnit } meaning
// "aQty aUnit weighs/equals bQty bUnit" for this ingredient.
export const convert = (qty, from, to, { packSize, equiv } = {}) => {
  const baseFrom = qty * factorOf(from, packSize)
  const fromFamily = familyOf(from)
  const toFamily = familyOf(to)

  if (fromFamily === toFamily) return baseFrom / factorOf(to, packSize)

  const missing = () =>
    new ConversionError(
      `Can't convert ${FAMILY_LABELS[fromFamily].toLowerCase()} to ${FAMILY_LABELS[toFamily].toLowerCase()} without a conversion`,
      { needsEquivalence: true },
    )

  if (!equiv || !UNITS[equiv.aUnit] || !UNITS[equiv.bUnit]) throw missing()
  const aQty = toNumber(equiv.aQty)
  const bQty = toNumber(equiv.bQty)
  if (!(aQty > 0) || !(bQty > 0)) throw missing()

  const aFamily = familyOf(equiv.aUnit)
  const bFamily = familyOf(equiv.bUnit)
  const aBase = aQty * factorOf(equiv.aUnit, packSize)
  const bBase = bQty * factorOf(equiv.bUnit, packSize)

  let baseTo
  if (aFamily === fromFamily && bFamily === toFamily) baseTo = (baseFrom * bBase) / aBase
  else if (bFamily === fromFamily && aFamily === toFamily) baseTo = (baseFrom * aBase) / bBase
  else throw missing()

  return baseTo / factorOf(to, packSize)
}

// Approximate, commonly published baking-chart values (US cup = 236.59 ml).
// Real weights vary with brand, moisture and how the ingredient is packed or scooped.
const perCup = (name, grams) => ({ name, aQty: '1', aUnit: 'cup', bQty: String(grams), bUnit: 'g' })

export const INGREDIENT_PRESETS = [
  { group: 'Flours & starches', items: [
    perCup('All-purpose flour', 120),
    perCup('Bread flour', 127),
    perCup('Whole wheat flour', 113),
    perCup('Cake flour', 114),
    perCup('Cornstarch', 120),
    perCup('Rolled oats', 90),
    perCup('Rice, uncooked', 185),
  ] },
  { group: 'Sugars & sweeteners', items: [
    perCup('Granulated sugar', 200),
    perCup('Brown sugar (packed)', 213),
    perCup('Powdered sugar', 113),
    perCup('Honey', 340),
    perCup('Maple syrup', 322),
    perCup('Molasses', 340),
  ] },
  { group: 'Fats & dairy', items: [
    perCup('Butter', 227),
    perCup('Vegetable oil', 218),
    perCup('Shortening', 205),
    perCup('Milk', 245),
    perCup('Heavy cream', 238),
    perCup('Sour cream / yogurt', 227),
    perCup('Cream cheese', 227),
    perCup('Peanut butter', 270),
  ] },
  { group: 'Other', items: [
    perCup('Water', 237),
    perCup('Cocoa powder', 84),
    perCup('Chocolate chips', 170),
    perCup('Table salt', 288),
    perCup('Chopped walnuts', 113),
    perCup('Whole almonds', 143),
    perCup('Raisins', 149),
    perCup('Shredded coconut', 85),
    { name: 'Egg, large (without shell)', aQty: '1', aUnit: 'each', bQty: '50', bUnit: 'g' },
  ] },
]

export const findPreset = (name) =>
  INGREDIENT_PRESETS.flatMap((g) => g.items).find((item) => item.name === name)

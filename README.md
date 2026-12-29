# Recipe Cost Calculator

Enter a product, its batch yield, and its ingredients (amount used, plus what you pay for them in whatever unit you buy them). The app converts everything under the hood and shows:

- Total batch cost
- Cost per 1 unit (after optional waste/loss %)
- Cost per sales unit (e.g. a box of 12, a 16 oz jar) if you enter one

## Units and conversions

- Weight: g, kg, oz, lb
- Volume: ml, L, tsp, tbsp, fl oz, cup, pint, quart, gallon (US)
- Count: each, dozen, pack/case with a custom size (purchase unit only)

Conversions inside a family are automatic. To cross families (buy flour by the lb, use it by the cup, or buy eggs by the dozen and use grams), click **⇄ Convert** on the ingredient and enter an equivalence such as `1 cup = 120 g` or `1 each = 50 g`. The app asks for one automatically when a row needs it.

All math lives in [src/utils/units.js](src/utils/units.js) and [src/utils/calculate.js](src/utils/calculate.js), with tests alongside.

## Running locally

```bash
npm install
npm run dev      # UI only; recipes save to browser localStorage
npm test         # unit tests for conversions and cost math
npm run lint
npm run build
```

To run with the cloud backend locally, copy `.env.example` to `.env`, set `DATABASE_URL`, and use the Netlify CLI (`npx netlify dev`).

## Storage

Recipes are saved through a Netlify Function (`netlify/functions/recipes.js`) to a Neon PostgreSQL table, `cost_recipes`, created automatically on first request (or run `npm run init-db`). Each recipe is stored as JSONB, so form changes don't need migrations. If the API is unreachable the app falls back to localStorage, and the header badge shows **Local Only**.

## Netlify deployment

- Build command: `npm run build`
- Publish directory: `dist`
- Functions directory: `netlify/functions`
- Environment variable: `DATABASE_URL` (raw Neon connection string)

# VPPcompare

Compares Virtual Power Plant programs for US homeowners. Next.js, hosted on Vercel.

See [docs/STRUCTURE.md](docs/STRUCTURE.md) for a map of how everything fits together.

## Updating program data

All data lives in this repo. There is no database.

| To change | Edit |
|---|---|
| Programs, payments, status | `src/data/programs.ts` |
| Battery prices and specs | `src/data/batteries.ts` |
| Which utilities serve a zip code | `scripts/build-zip-utilities.py` (instructions inside) |
| Electricity rates by state | `src/lib/stateEnergyRates.ts` |
| Earnings and payback maths | `src/lib/earnings.ts` |

1. Create a branch and make the change. Take payment terms from an official page, put it in `source_url`, and update `last_checked`.
2. If a program doesn't publish its pay, use `null`. Never enter a guess.
3. Run `npm test` and `npm run build`.
4. Open a pull request. Merging to `main` publishes the site.

The `supabase-migration*.sql` files are the old database setup, kept only as history. The site doesn't use them, and their numbers are out of date.

## Commands

```bash
npm run dev    # local site at http://localhost:3000
npm test       # checks the maths and the data
npm run build  # production build
```

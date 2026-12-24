# How VPPcompare is built

A map of the site, its data and the services it uses. Update it when the structure changes.

Last updated: December 23, 2026

## The big picture

```mermaid
flowchart LR
  subgraph repo["GitHub repo"]
    data["Data files<br/>programs, batteries, zips"]
    logic["Calculations<br/>pay, payback, zip matching"]
    pages["Pages and components"]
    tests["Tests"]
    data --> logic --> pages
    data --> tests
    logic --> tests
  end
  pr["Pull request<br/>with preview link"]
  repo --> pr -->|you merge| vercel["Vercel<br/>builds and hosts"]
  vercel --> site["www.vppcompare.com"]
  visitor["Visitor"] --> site
  site -->|cookie-free counts| umami["Umami statistics"]
```

There is no database. All data is in this repo, and pages are built ahead of time.

## Pages

```mermaid
flowchart TD
  home["/ Home<br/>zip check, two modes, FAQ"]
  home --> compare["/compare<br/>all programs, cards or table"]
  home --> map["/map<br/>US map and Puerto Rico"]
  home --> how["/how-it-works"]
  map --> states["/states<br/>list of states"]
  states --> state["/states/hawaii, /states/texas, ...<br/>one page per state"]
  state --> home
  home --> info["/about, /contact, /privacy,<br/>/terms, /revenue-disclosure"]
```

| Page | File |
|---|---|
| Home | `src/app/page.tsx` |
| Compare | `src/app/compare/page.tsx` |
| Map | `src/app/map/page.tsx` |
| States list | `src/app/states/page.tsx` |
| State page | `src/app/states/[state]/page.tsx` |
| Header, footer, page titles | `src/app/layout.tsx`, `src/components/layout/` |
| Link preview image | `src/app/opengraph-image.tsx` |
| Sitemap for search engines | `src/app/sitemap.ts` |

State pages appear on their own once a state has an open or upcoming program.

## What happens when someone enters a zip code

```mermaid
flowchart TD
  zip["Zip code"] --> state["Find the state<br/>zipToState.ts"]
  state --> utility["Find the electric utilities<br/>serviceArea.ts + zipUtilities.json"]
  utility --> filter["Keep programs that serve them<br/>service_area in programs.ts"]
  filter --> mode{"Mode"}
  mode -->|I Have a Battery| have["Yearly pay for their battery"]
  mode -->|I Need a Battery| need["Prices, rebates and payback"]
```

## Data: what to edit

| To change | File |
|---|---|
| Programs, pay, end dates, who can join | `src/data/programs.ts` |
| Battery prices, power, slider sizes | `src/data/batteries.ts` |
| Which utilities serve a zip | `src/data/zipUtilities.json`, built by `scripts/build-zip-utilities.py` |
| Electricity rates by state | `src/lib/stateEnergyRates.ts` |
| Homepage questions and answers | `src/lib/faqData.ts` |
| Light and dark mode colors | `src/app/globals.css` |

### What updates itself

Change a program or battery, and these follow without further edits: the homepage counts and average, amounts and names in the FAQ, every card and table, sorting, the map, state pages, the sitemap and the link preview image.

A program's own texts are written by hand. If one mentions an amount that no longer matches the pay, the tests fail. They run before every build, so a mismatch can't go live.

## Calculations

| File in `src/lib/` | Does |
|---|---|
| `earnings.ts` | Yearly pay, upfront payments, payback, site-wide average |
| `serviceArea.ts` | Matches zips to utilities and programs |
| `siteFacts.ts` | Numbers and names used in the FAQ and other text |
| `statePages.ts` | Writes the text on state pages from the data |
| `programs.ts` | Sorting, and which states have open programs |
| `zipToState.ts` | Zip to state, state names |
| `track.ts` | Counts clicks |
| `site.ts` | The site's address |

`npm test` checks these against the numbers programs publish (`tests/earnings.test.mjs`).

## Components

| Folder in `src/components/` | Contains |
|---|---|
| `home/` | Homepage sections, both forms and both result lists |
| `vpp/` | Program card, table, battery card, end-date note |
| `map/` | US map and the list under it |
| `layout/`, `ui/`, `seo/` | Header and footer, small shared parts, search engine data |

## Services

| Service | Used for |
|---|---|
| GitHub | Code, data and pull requests |
| Vercel | Hosting. Merging to `main` publishes. Each pull request gets a preview |
| Umami | Visitor statistics without cookies |
| jsDelivr | State outlines for the map, loaded by the visitor's browser |

Settings in Vercel: `NEXT_PUBLIC_UMAMI_WEBSITE_ID` and `NEXT_PUBLIC_UMAMI_SCRIPT_URL`.

Supabase was the database until December 2026 and is no longer used. The `supabase-migration*.sql` files are history only.

## What gets counted

| Event in Umami | When | Sent with it |
|---|---|---|
| `zip-search` | A full zip was entered | State and number of programs, never the zip |
| `switch-mode` | Changed between having and needing a battery | Which mode |
| `learn-more` | Clicked through to a program | Program id |

## House rules

- Money for a new battery (upfront payments, rebates) only appears under "I Need a Battery".
- Pay that ends at a known time gets an asterisk and a note (`time_limit`).
- No guesses: if a program doesn't publish its pay, the site says so.
- Every program has a source link and the date it was last checked.
- The name is written "VPPcompare".

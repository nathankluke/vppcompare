// =============================================================================
// Service Area Matching
// =============================================================================
// Most programs only take customers of one utility, so a state match isn't
// enough: San Diego must not show programs from Sacramento. This looks up which
// utilities serve a zip code and checks each program's service_area.
// Data: src/data/zipUtilities.json, built by scripts/build-zip-utilities.py.
// =============================================================================

import type { VPP } from '../types/vpp'

export interface ZipUtilityData {
  zips: Record<string, Record<string, string>>
  fallback: Record<string, string>
}

export interface ZipLookup {
  /** EIA utility numbers. null = we don't know who serves this zip. */
  utilities: Set<number> | null
  /** false = the zip isn't in the source, so we used its neighbors */
  exact: boolean
}

/** Marks zips where homes choose their electricity company (much of Texas). */
export const TEXAS_CHOICE = 1

/** Names for the utilities our programs use, by EIA number. */
export const UTILITY_NAMES: Record<number, string> = {
  803: 'APS',
  1015: 'Austin Energy',
  1167: 'BGE',
  4110: 'ComEd',
  4176: 'Eversource',
  4226: 'Con Edison',
  5027: 'Delmarva Power',
  5070: 'Delaware Electric Cooperative',
  5078: 'CoServ',
  5416: 'Duke Energy',
  3046: 'Duke Energy',
  7601: 'Green Mountain Power',
  7752: 'GVEC',
  8287: 'Hawaiian Electric',
  8773: 'Holy Cross Energy',
  9417: 'Alliant Energy',
  9726: 'JCP&L',
  10071: 'Kauai Island Utility Cooperative',
  11171: 'PSEG Long Island',
  11208: 'LADWP',
  11241: 'Entergy Louisiana',
  11804: 'National Grid',
  11843: 'Hawaiian Electric',
  13206: 'National Grid',
  13214: 'Rhode Island Energy',
  13478: 'Entergy New Orleans',
  13511: 'NYSEG',
  13573: 'National Grid',
  14154: 'Orange & Rockland',
  14328: 'PG&E',
  14354: 'Rocky Mountain Power / Pacific Power',
  14940: 'PECO',
  15248: 'Portland General Electric',
  15257: 'Poudre Valley REA',
  15270: 'Pepco',
  15466: 'Xcel Energy',
  15472: 'Eversource',
  15500: 'Puget Sound Energy',
  16183: 'RG&E',
  16534: 'SMUD',
  16572: 'SRP',
  16604: 'CPS Energy',
  16609: 'SDG&E',
  16865: 'Sawnee EMC',
  17609: 'Southern California Edison',
  18304: 'SECO Energy',
  19497: 'United Illuminating',
  19547: 'Hawaiian Electric',
  19791: 'Vermont Electric Cooperative',
  19876: 'Dominion Energy',
  20856: 'Alliant Energy',
  24211: 'Tucson Electric Power',
  54913: 'Eversource',
  55937: 'Entergy Texas',
  56697: 'Ameren Illinois',
}

const parseIds = (key: string) => new Set(key.split(',').filter(Boolean).map(Number))

export function lookupZip(data: ZipUtilityData, zip: string, state: string): ZipLookup {
  const prefix = zip.slice(0, 3)
  for (const [ids, endings] of Object.entries(data.zips[prefix] ?? {})) {
    if (endings.split(' ').includes(zip.slice(3))) return { utilities: parseIds(ids), exact: true }
  }
  // The source leaves out Texas zips served only by choice-area grid companies
  if (state === 'TX') return { utilities: new Set([TEXAS_CHOICE]), exact: true }
  const likely = data.fallback[prefix]
  return { utilities: likely ? parseIds(likely) : null, exact: false }
}

/** Is this zip inside a list of zips and 3-digit prefixes? */
const listed = (zip: string, list: string[] = []) =>
  list.some((entry) => zip.startsWith(entry))

/** Can someone in this zip code be a customer of this program? */
export function servesZip(vpp: VPP, zip: string, state: string, lookup: ZipLookup): boolean {
  if (!vpp.states_available.includes(state)) return false
  const area = vpp.service_area
  if (area === 'statewide') return true
  if (listed(zip, area.except_zips)) return false
  if (listed(zip, area.zips)) return true
  if (!area.utilities) return false
  // Unknown utility: show the program rather than hide one that may fit
  if (!lookup.utilities) return true
  return area.utilities.some((id) => lookup.utilities!.has(id))
}

/** Readable names of the utilities we know in this zip, without repeats. */
export function utilityNames(lookup: ZipLookup): string[] {
  const names = [...(lookup.utilities ?? [])].map((id) => UTILITY_NAMES[id]).filter(Boolean)
  return [...new Set(names)]
}

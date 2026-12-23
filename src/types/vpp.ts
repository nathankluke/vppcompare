// =============================================================================
// VPP Type Definitions
// =============================================================================
// The shape of the program data in src/data/programs.ts.
// If a program entry is missing a field or has a typo, the build fails,
// so broken data can't go live.
// =============================================================================

import type { BatterySpec } from './battery'

/** A low–high dollar range. low === high is one exact figure, low 0 means "up to". */
export interface MoneyRange {
  low: number
  high: number
}

/**
 * How a program pays. Pick the variant that matches the program's own wording.
 *
 * Watch the units: kW is power (how fast a battery discharges), kWh is
 * capacity (how much it stores). Mixing them up inflates earnings a lot.
 */
export type Payment =
  /** Fixed amount per household, e.g. "$100 per year". */
  | { basis: 'flat'; amount: number }
  /** Range per household, e.g. "up to $720 per year" is low 0, high 720. */
  | { basis: 'flat_range'; low: number; high: number }
  /** Amount per enrolled battery, e.g. "$440 per Powerwall". */
  | { basis: 'per_battery'; low: number; high: number; max_batteries?: number; cap?: number }
  /**
   * Amount per kW of rated power. Tiers apply in order, e.g. "$515/kW for the
   * first 11.5 kW, then $220/kW up to 23 kW". No up_to_kw means no kW limit.
   */
  | {
      basis: 'rated_kw'
      tiers: { rate: number; up_to_kw?: number }[]
      max_per_battery?: number
      cap?: number
    }
  /** Fixed amount that depends on the power of a single battery. */
  | { basis: 'flat_by_kw'; threshold_kw: number; below: number; at_or_above: number }
  /** Amount per kWh of capacity. usable = count only the 80% above the reserve. */
  | { basis: 'per_kwh'; rate: MoneyRange; usable?: boolean; max_per_battery?: number; cap?: number }
  /**
   * Amount per kW actually delivered, averaged over an event.
   * low = after the battery company's share, high = the utility's full rate.
   */
  | {
      basis: 'delivered_kw'
      rate: MoneyRange
      rate_by_state?: Record<string, MoneyRange>
      event_hours: number
      max_per_battery?: number
      cap?: number
    }

export interface CompatibleBattery {
  battery_id: string // Must match an id in src/data/batteries.ts
  is_recommended: boolean
}

export interface VPP {
  id: string
  name: string
  provider: string
  description: string

  /** open = taking new customers, closed = not, coming_soon = not launched */
  status: 'open' | 'closed' | 'coming_soon'
  status_note?: string

  states_available: string[] // 2-letter codes, e.g. ["CO"]
  territory: string // Who inside those states can join
  /**
   * Where inside those states the program works, used to match zip codes.
   * utilities = EIA utility numbers, see UTILITY_NAMES in src/lib/serviceArea.ts
   * zips / except_zips = full zips or 3-digit prefixes, for areas that don't
   * follow a utility's borders
   */
  service_area: 'statewide' | { utilities?: number[]; zips?: string[]; except_zips?: string[] }
  battery_brands_supported: string[]
  /** true = we only confirmed the brands listed, others may work too */
  brands_incomplete?: boolean
  solar_required: boolean
  battery_required: boolean
  /** install = the company supplies the battery, so there is nothing to buy */
  program_model: 'standard' | 'install'
  /** true = only for new battery installs */
  buyer_only: boolean

  /** One-time money for a NEW battery. null = none, or not published. */
  upfront: Payment | null
  /** Yearly pay. null = none, or not published. Never fill in a guess. */
  ongoing: Payment | null
  /**
   * Set this when pay or the program ends on a known date or after a fixed
   * time. Adds an asterisk and this note wherever yearly pay is shown.
   * extension = what we know about renewal, shown in parentheses.
   */
  time_limit?: { text: string; extension?: string }
  /** What the customer pays the program, if anything */
  customer_cost?: string
  /** Extra conditions or perks worth showing */
  extra_note?: string
  /** Anything about money for a NEW battery. Only shown under "I Need a Battery". */
  buyer_note?: string
  /** Battery used for estimates when the program doesn't take a Powerwall 3 */
  example_battery?: { label: string; spec: BatterySpec }

  /**
   * Dollar amounts in the texts above that aren't part of upfront or ongoing.
   * npm test compares every other amount with the pay data, so a text can't
   * go stale unnoticed when the pay changes.
   */
  other_amounts?: number[]

  flexibility_rating: 'low' | 'medium' | 'high'
  flexibility_details: string
  compatible_batteries: CompatibleBattery[]

  website_url: string
  /** Page the numbers came from */
  source_url: string
  /** Date someone last compared this entry with its source (YYYY-MM-DD) */
  last_checked: string
  /** true only if the payment terms were read on an official or partner page */
  verified: boolean
}

/** The two paths on the homepage. */
export type OwnershipMode = 'have-battery' | 'buying-battery'

/** What the user enters in the homepage filter form. */
export interface UserSetup {
  zip: string
  state: string // 2-letter code resolved from zip
  hasSolar: boolean
  solarSize: number // kW, only relevant if hasSolar
  batteryBrand: string // A label from OWNER_BATTERIES
  batteryCapacity: number // kWh, one of that brand's sizes
  batterySizeRange: 'starter' | 'midrange' | 'fullsize' | 'maxcapacity'
}

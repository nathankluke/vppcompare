// =============================================================================
// Battery Type Definitions
// =============================================================================

/** A home battery product. Data lives in src/data/batteries.ts. */
export interface Battery {
  id: string
  name: string
  manufacturer: string
  capacity_kwh: number // Energy stored
  power_kw: number // Continuous power output. Most rebates are paid on this.
  price_installed_low: number // USD, competitive quote
  price_installed: number // USD, high-end quote
  is_modular: boolean
  notes: string | null
  product_url: string
}

/** The battery details the earnings maths needs. */
export interface BatterySpec {
  capacityKwh: number
  powerKw: number
  units: number
}

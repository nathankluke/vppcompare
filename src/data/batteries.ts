// =============================================================================
// Battery Data — edit this file to update battery prices and specs
// =============================================================================
// Prices are typical installed prices for one battery, checked December 23, 2026
// against EnergySage, Solar.com and installer guides, before any rebate. They
// vary a lot by region, so treat them as a starting point.
// The 30% federal tax credit ended for spending after 31 December 2025, so it
// must not be subtracted anywhere.
// =============================================================================

import type { Battery } from '../types/battery'

export const batteries: Battery[] = [
  {
    id: 'tesla-powerwall-3',
    name: 'Tesla Powerwall 3',
    manufacturer: 'Tesla',
    capacity_kwh: 13.5,
    power_kw: 11.5,
    price_installed_low: 13000,
    price_installed: 17500,
    is_modular: false,
    notes: 'Most widely supported by VPP programs.',
  },
  {
    id: 'enphase-iq-5p',
    name: 'Enphase IQ 5P',
    manufacturer: 'Enphase',
    capacity_kwh: 5,
    power_kw: 3.84,
    price_installed_low: 7500,
    price_installed: 8500,
    is_modular: true,
    notes: 'Modular and stackable. Great for smaller homes.',
  },
  {
    id: 'enphase-iq-10c',
    name: 'Enphase IQ 10C',
    manufacturer: 'Enphase',
    capacity_kwh: 10,
    power_kw: 7.08,
    price_installed_low: 13000,
    price_installed: 18000,
    is_modular: true,
    notes: 'Modular. Replaces the older IQ 10T.',
  },
  {
    id: 'sonnen-core-plus',
    name: 'Sonnen Core+ 10',
    manufacturer: 'Sonnen',
    capacity_kwh: 10,
    power_kw: 4.8,
    price_installed_low: 12000,
    price_installed: 18000,
    is_modular: false,
    notes: 'Premium German engineering. Long warranty.',
  },
  {
    id: 'franklinwh-apower-2',
    name: 'FranklinWH aPower 2',
    manufacturer: 'FranklinWH',
    capacity_kwh: 15,
    power_kw: 10,
    price_installed_low: 15000,
    price_installed: 20000,
    is_modular: false,
    notes: 'Price includes the required aGate controller.',
  },
  {
    id: 'generac-pwrcell-2',
    name: 'Generac PWRcell 2',
    manufacturer: 'Generac',
    capacity_kwh: 9,
    power_kw: 5.2,
    price_installed_low: 17000,
    price_installed: 21000,
    is_modular: true,
    notes: 'Each added 3 kWh module costs less than the first cabinet.',
  },
]

/** One size a home can have: total kWh, total kW and number of batteries. */
export interface BatterySize {
  kwh: number
  kw: number
  units: number
}

/** Sizes for 1 to max identical units. */
function stack(kwh: number, kw: number, max: number): BatterySize[] {
  return Array.from({ length: max }, (_, i) => {
    const units = i + 1
    return { kwh: Math.round(kwh * units * 10) / 10, kw: Math.round(kw * units * 100) / 100, units }
  })
}

/**
 * Choices in the "I Have a Battery" form. The capacity slider only stops at
 * the sizes listed here, so add a size to make it selectable.
 */
export const OWNER_BATTERIES: { label: string; sizes: BatterySize[] }[] = [
  { label: 'Tesla Powerwall 3', sizes: stack(13.5, 11.5, 4) },
  { label: 'Tesla Powerwall 2', sizes: stack(13.5, 5, 4) },
  { label: 'Enphase', sizes: stack(5, 3.84, 8) },
  { label: 'Sonnen', sizes: stack(10, 4.8, 4) },
  { label: 'SolarEdge', sizes: stack(9.7, 5, 3) },
  {
    // One cabinet holds 3 to 6 modules of 3 kWh
    label: 'Generac PWRcell (original)',
    sizes: [
      { kwh: 9, kw: 3.4, units: 1 },
      { kwh: 12, kw: 4.5, units: 1 },
      { kwh: 15, kw: 5.6, units: 1 },
      { kwh: 18, kw: 6.7, units: 1 },
    ],
  },
  {
    label: 'Generac PWRcell 2',
    sizes: [
      { kwh: 9, kw: 5.2, units: 1 },
      { kwh: 12, kw: 7, units: 1 },
      { kwh: 15, kw: 8.7, units: 1 },
      { kwh: 18, kw: 10.5, units: 1 },
    ],
  },
  { label: 'Franklin aPower (original)', sizes: stack(13.6, 5, 4) },
  { label: 'Franklin aPower 2', sizes: stack(15, 10, 4) },
  { label: 'Other', sizes: [5, 10, 15, 20, 25, 30, 35, 40].map((kwh) => ({ kwh, kw: kwh * 0.37, units: 1 })) },
  { label: "I don't have one yet", sizes: stack(13.5, 11.5, 1) },
]

/** The size closest to a given capacity. Falls back to the first brand. */
export function findOwnerBattery(label: string, kwh: number): { sizes: BatterySize[]; index: number } {
  const { sizes } = OWNER_BATTERIES.find((b) => b.label === label) ?? OWNER_BATTERIES[0]
  const distance = (size: BatterySize) => Math.abs(size.kwh - kwh)
  const index = sizes.reduce((best, size, i) => (distance(size) < distance(sizes[best]) ? i : best), 0)
  return { sizes, index }
}

// =============================================================================
// Battery Data — edit this file to update battery prices and specs
// =============================================================================
// Prices are researched estimates from February 2026, before any rebate.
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
    price_installed_low: 11500,
    price_installed: 15400,
    is_modular: false,
    notes: 'Most widely supported by VPP programs.',
    product_url: 'https://www.tesla.com/powerwall',
  },
  {
    id: 'enphase-iq-5p',
    name: 'Enphase IQ 5P',
    manufacturer: 'Enphase',
    capacity_kwh: 5,
    power_kw: 3.84,
    price_installed_low: 5500,
    price_installed: 7500,
    is_modular: true,
    notes: 'Modular and stackable. Great for smaller homes.',
    product_url: 'https://enphase.com/homeowners/home-battery',
  },
  {
    id: 'enphase-iq-10t',
    name: 'Enphase IQ 10T',
    manufacturer: 'Enphase',
    capacity_kwh: 10,
    power_kw: 3.84,
    price_installed_low: 7800,
    price_installed: 10000,
    is_modular: true,
    notes: 'Modular. Good mid-range capacity.',
    product_url: 'https://enphase.com/homeowners/home-battery',
  },
  {
    id: 'sonnen-core-plus',
    name: 'Sonnen Core+',
    manufacturer: 'Sonnen',
    capacity_kwh: 10,
    power_kw: 4.8,
    price_installed_low: 12000,
    price_installed: 16000,
    is_modular: false,
    notes: 'Premium German engineering. Long warranty.',
    product_url: 'https://sonnenusa.com',
  },
  {
    id: 'franklinwh-apower',
    name: 'FranklinWH aPower',
    manufacturer: 'FranklinWH',
    capacity_kwh: 13.6,
    power_kw: 5,
    price_installed_low: 14000,
    price_installed: 17750,
    is_modular: false,
    notes: 'Smart whole-home management.',
    product_url: 'https://www.franklinwh.com',
  },
  {
    id: 'generac-pwrcell',
    name: 'Generac PWRcell',
    manufacturer: 'Generac',
    capacity_kwh: 9,
    power_kw: 3.4, // Listings range from 3.4 to 4.5 kW. The lower one is used.
    price_installed_low: 12000,
    price_installed: 18000,
    is_modular: true,
    notes: 'Modular system. Strong installer network.',
    product_url: 'https://www.generac.com/for-homeowners/clean-energy/pwrcell',
  },
]

/**
 * Choices in the "I Have a Battery" dropdown, with the size and power of ONE
 * unit. Used to work out how many units, and how much power, a home has.
 */
export const OWNER_BATTERIES = [
  { label: 'Tesla Powerwall 3', unitKwh: 13.5, unitKw: 11.5 },
  { label: 'Tesla Powerwall 2', unitKwh: 13.5, unitKw: 5 },
  { label: 'Enphase', unitKwh: 5, unitKw: 3.84 },
  { label: 'Sonnen', unitKwh: 10, unitKw: 4.8 },
  { label: 'SolarEdge', unitKwh: 9.7, unitKw: 5 },
  { label: 'Generac', unitKwh: 9, unitKw: 3.4 },
  { label: 'Franklin', unitKwh: 13.6, unitKw: 5 },
  { label: 'Other', unitKwh: 13.5, unitKw: 5 },
  { label: "I don't have one yet", unitKwh: 13.5, unitKw: 5 },
] as const

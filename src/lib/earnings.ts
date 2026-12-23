// =============================================================================
// Earnings and Payback Maths
// =============================================================================
// The only place that turns program payment terms into dollar estimates.
// Every card, table and sort uses these functions, so a fix here fixes the
// whole site. Covered by tests/earnings.test.mjs (run "npm test").
// =============================================================================

import type { Battery, BatterySpec } from '../types/battery'
import type { MoneyRange, Payment, VPP } from '../types/vpp'

/** Share of a battery used in an event. Assumes a 20% backup reserve. */
const USABLE_SHARE = 0.8

/** One Powerwall 3. Used where the visitor hasn't described a battery. */
export const REFERENCE_BATTERY: BatterySpec = { capacityKwh: 13.5, powerKw: 11.5, units: 1 }

export function specFromBattery(battery: Battery): BatterySpec {
  return { capacityKwh: battery.capacity_kwh, powerKw: battery.power_kw, units: 1 }
}

/** The battery an estimate is based on when the visitor hasn't described one. */
export function exampleBattery(vpp: VPP): { label: string; spec: BatterySpec } {
  return vpp.example_battery ?? { label: 'one Powerwall 3', spec: REFERENCE_BATTERY }
}

/**
 * Average kW a battery can deliver across a whole event. Long events are
 * limited by stored energy, not by power: a Powerwall 3 is rated 11.5 kW but
 * averages 3.6 kW over three hours.
 */
export function deliveredKw(spec: BatterySpec, eventHours: number): number {
  return Math.min(spec.powerKw, (spec.capacityKwh * USABLE_SHARE) / eventHours)
}

/** Estimate one payment in dollars. Returns null if there is no payment. */
export function estimatePayment(
  payment: Payment | null,
  spec: BatterySpec,
  state = '',
): MoneyRange | null {
  if (!payment) return null

  // Apply a program's per-battery and per-household limits
  const limit = (amount: number, caps: { max_per_battery?: number; cap?: number }) =>
    Math.round(
      Math.min(amount, (caps.max_per_battery ?? Infinity) * spec.units, caps.cap ?? Infinity),
    )

  switch (payment.basis) {
    case 'flat':
      return { low: payment.amount, high: payment.amount }

    case 'flat_range':
      return { low: payment.low, high: payment.high }

    case 'per_battery': {
      const units = Math.min(spec.units, payment.max_batteries ?? Infinity)
      return { low: limit(payment.low * units, payment), high: limit(payment.high * units, payment) }
    }

    case 'rated_kw': {
      let total = 0
      let counted = 0
      for (const tier of payment.tiers) {
        const upTo = Math.min(spec.powerKw, tier.up_to_kw ?? Infinity)
        total += Math.max(0, upTo - counted) * tier.rate
        counted = Math.max(counted, upTo)
      }
      const amount = limit(total, payment)
      return { low: amount, high: amount }
    }

    case 'delivered_kw': {
      const rate = payment.rate_by_state?.[state] ?? payment.rate
      const kw = deliveredKw(spec, payment.event_hours)
      return { low: limit(kw * rate.low, payment), high: limit(kw * rate.high, payment) }
    }

    case 'per_kwh': {
      const kwh = spec.capacityKwh * (payment.usable ? USABLE_SHARE : 1)
      return {
        low: limit(kwh * payment.rate.low, payment),
        high: limit(kwh * payment.rate.high, payment),
      }
    }

    case 'flat_by_kw': {
      const amount =
        spec.powerKw / spec.units >= payment.threshold_kw ? payment.at_or_above : payment.below
      return { low: amount, high: amount }
    }
  }
}

/** Yearly VPP pay. Programs that aren't open never show earnings. */
export function yearlyEarnings(vpp: VPP, spec: BatterySpec, state = ''): MoneyRange | null {
  return vpp.status === 'open' ? estimatePayment(vpp.ongoing, spec, state) : null
}

/** One-time money for a new battery. */
export function upfrontPayment(vpp: VPP, spec: BatterySpec, state = ''): MoneyRange | null {
  return vpp.status === 'open' ? estimatePayment(vpp.upfront, spec, state) : null
}

export interface PaybackEstimate {
  netCost: MoneyRange
  yearlyValue: MoneyRange
  /** Years to break even. null when there is no yearly value to count. */
  years: MoneyRange | null
}

/**
 * Best case: cheapest quote with the highest pay. Worst case: the reverse.
 * No federal tax credit: it ended for spending after 31 December 2025.
 */
export function estimatePayback(
  battery: Battery,
  upfront: MoneyRange | null,
  yearly: MoneyRange | null,
  yearlyBillSavings = 0,
): PaybackEstimate {
  const netCost = {
    low: Math.max(0, battery.price_installed_low - (upfront?.high ?? 0)),
    high: Math.max(0, battery.price_installed - (upfront?.low ?? 0)),
  }
  const yearlyValue = {
    low: (yearly?.low ?? 0) + yearlyBillSavings,
    high: (yearly?.high ?? 0) + yearlyBillSavings,
  }
  const years =
    yearlyValue.high > 0
      ? { low: netCost.low / yearlyValue.high, high: netCost.high / yearlyValue.low }
      : null
  return { netCost, yearlyValue, years }
}

/**
 * Average yearly pay across open programs that publish it, using the middle of
 * each program's range. Each program counts once.
 */
export function averageYearlyEarnings(programs: VPP[]): { average: number; programCount: number } {
  const midpoints = programs.flatMap((vpp) => {
    const yearly = yearlyEarnings(vpp, exampleBattery(vpp).spec)
    return yearly ? [(yearly.low + yearly.high) / 2] : []
  })
  const total = midpoints.reduce((sum, amount) => sum + amount, 0)
  return {
    average: midpoints.length ? Math.round(total / midpoints.length / 10) * 10 : 0,
    programCount: midpoints.length,
  }
}

export function formatMoney(range: MoneyRange): string {
  if (range.low === 0 && range.high > 0) return `Up to $${range.high.toLocaleString('en-US')}`
  const low = `$${range.low.toLocaleString('en-US')}`
  return range.low === range.high ? low : `${low}–$${range.high.toLocaleString('en-US')}`
}

/** Payback beyond 15 years outlasts most battery warranties, so stop there. */
export function formatYears(years: MoneyRange): string {
  const low = Math.round(years.low)
  const high = Math.round(years.high)
  if (low >= 15) return '15+ years'
  if (high >= 15) return `${low} to 15+ years`
  return low === high ? `${low} years` : `${low}–${high} years`
}

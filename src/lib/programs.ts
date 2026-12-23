// =============================================================================
// Program List Helpers
// =============================================================================

import type { BatterySpec } from '../types/battery'
import type { VPP } from '../types/vpp'
import { exampleBattery, upfrontPayment, yearlyEarnings } from './earnings.ts'

const STATUS_ORDER = { open: 0, coming_soon: 1, closed: 2 } as const

/**
 * Open programs first, then highest yearly pay, then highest upfront.
 * Leave spec out to use each program's example battery.
 */
export function sortByValue(programs: VPP[], spec?: BatterySpec, state = ''): VPP[] {
  const value = (estimate: typeof yearlyEarnings, vpp: VPP) =>
    estimate(vpp, spec ?? exampleBattery(vpp).spec, state)?.high ?? 0
  return [...programs].sort(
    (a, b) =>
      STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
      value(yearlyEarnings, b) - value(yearlyEarnings, a) ||
      value(upfrontPayment, b) - value(upfrontPayment, a) ||
      a.name.localeCompare(b.name),
  )
}

/** Places with at least one program that is taking new customers. */
export function openStates(programs: VPP[]): Set<string> {
  return new Set(programs.filter((p) => p.status === 'open').flatMap((p) => p.states_available))
}

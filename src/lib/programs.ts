// =============================================================================
// Program List Helpers
// =============================================================================

import type { BatterySpec } from '../types/battery'
import type { VPP } from '../types/vpp'
import { REFERENCE_BATTERY, yearlyEarnings, upfrontPayment } from './earnings'

const STATUS_ORDER = { open: 0, coming_soon: 1, closed: 2 } as const

/** Open programs first, then highest yearly pay, then highest upfront. */
export function sortByValue(programs: VPP[], spec: BatterySpec = REFERENCE_BATTERY, state = ''): VPP[] {
  return [...programs].sort(
    (a, b) =>
      STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
      (yearlyEarnings(b, spec, state)?.high ?? 0) - (yearlyEarnings(a, spec, state)?.high ?? 0) ||
      (upfrontPayment(b, spec, state)?.high ?? 0) - (upfrontPayment(a, spec, state)?.high ?? 0) ||
      a.name.localeCompare(b.name),
  )
}

/** States with at least one program that is taking new customers. */
export function openStates(programs: VPP[]): Set<string> {
  return new Set(programs.filter((p) => p.status === 'open').flatMap((p) => p.states_available))
}

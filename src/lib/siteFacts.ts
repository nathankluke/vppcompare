// =============================================================================
// Site Facts
// =============================================================================
// Numbers and lists used in running text, such as the FAQ. Everything here is
// worked out from src/data, so the text follows when the data changes.
// =============================================================================

import { batteries } from '../data/batteries.ts'
import { programs } from '../data/programs.ts'
import type { VPP } from '../types/vpp'
import { averageYearlyEarnings, exampleBattery, formatMoney, yearlyEarnings } from './earnings.ts'
import { openStates } from './programs.ts'
import { getStateName } from './zipToState.ts'

/** "A, B and C" */
export function listText(items: string[], word = 'and'): string {
  return items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ${word} ${items.at(-1)}`
}

const open = programs.filter((p) => p.status === 'open')
const yearly = (vpp: VPP) => yearlyEarnings(vpp, exampleBattery(vpp).spec)
const middle = (vpp: VPP) => {
  const amount = yearly(vpp)!
  return (amount.low + amount.high) / 2
}
const paid = open.filter(yearly).sort((a, b) => middle(b) - middle(a))

/** The best, middle and lowest paying programs, as examples in a sentence. */
function payExamples(): string {
  const picks = [...new Set([paid[0], paid[Math.floor(paid.length / 2)], paid[paid.length - 1]])]
  return listText(
    picks.map((vpp) => {
      const places = listText(vpp.states_available.map(getStateName))
      const limit = vpp.time_limit ? `, ${vpp.time_limit.text.charAt(0).toLowerCase()}${vpp.time_limit.text.slice(1)}` : ''
      return `${vpp.name} in ${places} (${formatMoney(yearly(vpp)!)}${limit})`
    }),
  )
}

/** How many open programs accept a brand, matched by its first word. */
const brandCounts = [...new Set(batteries.map((b) => b.manufacturer.replace('WH', '')))]
  .map((brand) => ({
    brand,
    count: open.filter((p) => p.battery_brands_supported.some((name) => name.includes(brand))).length,
  }))
  .sort((a, b) => b.count - a.count)

/** Batteries by how many open programs list them as compatible. */
const rankedBatteries = batteries
  .map((battery) => ({
    battery,
    count: open.filter((p) => p.compatible_batteries.some((c) => c.battery_id === battery.id)).length,
  }))
  .sort((a, b) => b.count - a.count)
  .map(({ battery }) => ({
    name: battery.name,
    text: `${battery.name} (${battery.capacity_kwh} kWh, roughly ${formatMoney({
      low: battery.price_installed_low,
      high: battery.price_installed,
    })} installed)`,
  }))

export const siteFacts = {
  openCount: open.length,
  placeNames: [...openStates(programs)].map(getStateName).sort(),
  ...averageYearlyEarnings(programs),
  lowestPay: Math.min(...paid.map((p) => yearly(p)!.low).filter((n) => n > 0)),
  highestPay: Math.max(...paid.map((p) => yearly(p)!.high)),
  payExamples: payExamples(),
  topBrand: brandCounts[0].brand,
  otherBrands: brandCounts.slice(1).filter((b) => b.count > 0).map((b) => b.brand),
  topBattery: rankedBatteries[0].text,
  otherBatteries: rankedBatteries.slice(1, 4).map((b) => b.text),
  solarRequiredCount: open.filter((p) => p.solar_required).length,
  installerNames: open.filter((p) => p.program_model === 'install').map((p) => p.name),
}

// Checks the earnings maths against figures the programs publish themselves.
// Run with: npm test
import { readFileSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { programs } from '../src/data/programs.ts'
import { batteries, OWNER_BATTERIES, findOwnerBattery } from '../src/data/batteries.ts'
import { siteFacts } from '../src/lib/siteFacts.ts'
import { lookupZip, servesZip, UTILITY_NAMES } from '../src/lib/serviceArea.ts'
import { getStateFromZip } from '../src/lib/zipToState.ts'
import { getStatePages, stateFaq, stateSummary } from '../src/lib/statePages.ts'
import {
  REFERENCE_BATTERY as PW3,
  averageYearlyEarnings,
  deliveredKw,
  estimatePayback,
  exampleBattery,
  formatMoney,
  formatYears,
  specFromBattery,
  upfrontPayment,
  yearlyEarnings,
} from '../src/lib/earnings.ts'

const program = (id) => programs.find((p) => p.id === id)
const battery = (id) => batteries.find((b) => b.id === id)
const powerwalls = (units, kw = 11.5) => ({ capacityKwh: 13.5 * units, powerKw: kw * units, units })
const PW2 = powerwalls(1, 5)
const exactly = (n) => ({ low: n, high: n })

test('a Powerwall 3 averages 3.6 kW over a three-hour event (Tesla, CT ESS page)', () => {
  assert.equal(Math.round(deliveredKw(PW3, 3) * 10) / 10, 3.6)
})

test('Connecticut ESS pays $864 for one Powerwall 3 after Tesla’s share', () => {
  assert.equal(yearlyEarnings(program('ct-energy-storage-solutions'), PW3, 'CT').low, 864)
})

test('ConnectedSolutions matches Tesla’s estimates of about $800 in MA and $650 in RI', () => {
  const cs = program('connectedsolutions')
  assert.ok(Math.abs(yearlyEarnings(cs, PW3, 'MA').low - 800) <= 10)
  assert.ok(Math.abs(yearlyEarnings(cs, PW3, 'RI').low - 650) <= 10)
})

test('GVEC matches Tesla’s table', () => {
  const gvec = program('tesla-gvec')
  const twoPW3 = powerwalls(2)
  assert.deepEqual(upfrontPayment(gvec, PW3), exactly(5923)) // $5,922.50
  assert.deepEqual(upfrontPayment(gvec, twoPW3), exactly(8453)) // $8,452.50
  assert.deepEqual(yearlyEarnings(gvec, PW3), exactly(863)) // $862.50
  assert.deepEqual(yearlyEarnings(gvec, twoPW3), exactly(1725))
  assert.deepEqual(yearlyEarnings(gvec, PW2), exactly(375))
})

test('Xcel rebate is paid per kW and capped at $5,000', () => {
  const xcel = program('xcel-renewable-battery-connect')
  assert.deepEqual(upfrontPayment(xcel, PW3), exactly(2875))
  assert.deepEqual(upfrontPayment(xcel, specFromBattery(battery('enphase-iq-5p'))), exactly(960))
  assert.deepEqual(upfrontPayment(xcel, powerwalls(2)), exactly(5000))
})

test('SMUD and Wattsmart caps apply', () => {
  assert.deepEqual(upfrontPayment(program('tesla-smud'), powerwalls(2)), exactly(6000))
  assert.deepEqual(yearlyEarnings(program('tesla-smud'), powerwalls(4)), exactly(1320))
  assert.deepEqual(upfrontPayment(program('wattsmart-battery'), PW3), exactly(2000))
})

test('utility programs match the worked examples on their pages', () => {
  const yearly = {
    'aps-storage-rewards': [396, 396], 'srp-battery-partner': [264, 264], 'tep-battery-rewards': [800, 800],
    'ava-smarthome-battery': [389, 389], 'sawnee-battery': [130, 130], 'entergy-louisiana': [450, 450],
    'entergy-new-orleans': [600, 600], 'efficiency-maine-battery': [576, 576], 'odec-battery': [540, 540],
    'jcpl-energy-savings-rewards': [360, 360], 'coned-byob': [360, 360], 'national-grid-ny': [180, 180],
    'peco-flex-save': [648, 648], 'duke-energy-battery': [624, 624], 'austin-energy-power-partner': [225, 225],
    'portland-general-smart-battery': [184, 275], 'holy-cross-power-flex': [636, 636],
    'wattsmart-battery': [100, 100],
  }
  for (const [id, [low, high]] of Object.entries(yearly)) {
    assert.deepEqual(yearlyEarnings(program(id), PW3), { low, high }, id)
  }
  const upfront = {
    'ava-smarthome-battery': 972, 'sdcp-solar-battery-savings': 4725, 'poudre-valley-rea': 690,
    'odec-battery': 1000, 'alliant-smart-hours': 1350, 'entergy-louisiana': 1000, 'sawnee-battery': 575,
    'pacific-power-wattsmart': 3000, 'pse-flex-batteries': 1000, 'holy-cross-power-flex': 2500,
    'mmwec-connected-homes': 1350, 'coned-byob': 3375, 'nyseg-rge-storage': 2700,
  }
  for (const [id, high] of Object.entries(upfront)) {
    assert.equal(upfrontPayment(program(id), PW3).high, high, id)
  }
})

test('Rocky Mountain Power pays $1,000 for each home whose batteries are under 10 kW', () => {
  const sonnen = specFromBattery(battery('sonnen-core-plus'))
  assert.deepEqual(upfrontPayment(program('wattsmart-battery'), sonnen), exactly(1000))
  assert.deepEqual(upfrontPayment(program('wattsmart-battery'), powerwalls(3, 5)), exactly(1000))
})

test('sonnen Massachusetts matches $600–$900 for 20 kWh', () => {
  const ma = program('sonnenconnect-massachusetts')
  assert.deepEqual(yearlyEarnings(ma, exampleBattery(ma).spec), { low: 600, high: 900 })
  assert.equal(formatMoney({ low: 0, high: 720 }), 'Up to $720')
  assert.deepEqual(yearlyEarnings(program('octopus-intelligent-battery'), powerwalls(1)), exactly(648)) // Octopus table, 13.5 kWh
})

test('average counts each open program with published pay once', () => {
  const { average, programCount } = averageYearlyEarnings(programs)
  assert.equal(programCount, programs.filter((p) => p.status === 'open' && p.ongoing).length)
  assert.ok(average > 200 && average < 600, `average is ${average}`)
})

test('battery sizes go up, and changing brand picks the closest size', () => {
  for (const { label, sizes } of OWNER_BATTERIES) {
    sizes.forEach((size, i) => assert.ok(i === 0 || size.kwh > sizes[i - 1].kwh, label))
  }
  const { sizes, index } = findOwnerBattery('Enphase', 13.5)
  assert.equal(sizes[index].kwh, 15)
})

test('new-battery money is only described in buyer_note', () => {
  for (const p of programs) {
    const shownToEveryone = [p.description, p.extra_note, p.status_note, p.flexibility_details, p.territory].join(' ')
    assert.doesNotMatch(shownToEveryone, /upfront|rebate/i, p.id)
  }
})

const zipData = JSON.parse(readFileSync(new URL('../src/data/zipUtilities.json', import.meta.url)))
const idsFor = (zip) => {
  const state = getStateFromZip(zip)
  const lookup = lookupZip(zipData, zip, state)
  return programs.filter((p) => servesZip(p, zip, state, lookup)).map((p) => p.id)
}

test('a zip code only shows programs for the utility that serves it', () => {
  const statewideCA = ['sunrun-calready', 'haven-energy']
  const cases = {
    92127: ['tesla-california-elrp', 'sonnenconnect-california', 'sdcp-solar-battery-savings', ...statewideCA], // San Diego
    92054: ['tesla-california-elrp', 'sonnenconnect-california', ...statewideCA], // Oceanside, not in SDCP
    90012: statewideCA, // Los Angeles city utility
    85701: ['tep-battery-rewards'], // Tucson
    10001: ['coned-byob'], // Manhattan
    11501: ['pseg-long-island'],
    70112: ['entergy-new-orleans'],
    84101: ['wattsmart-battery'],
    96813: ['heco-byod-plus'],
    96766: [], // Kauai
    78205: [], // San Antonio city utility
    78701: ['austin-energy-power-partner'],
    '01013': ['mmwec-connected-homes'], // Chicopee
    '01742': ['mmwec-connected-homes'], // Concord has its own utility
    '01001': ['connectedsolutions', 'sonnenconnect-massachusetts'], // missing from the source
    '00907': ['luma-cbes', 'sonnenconnect-puerto-rico'],
    77002: ['tesla-electric-ercot', 'base-power', 'solrite-sonnen', 'nrg-renew-home', 'txu-battery-rewards', 'octopus-intelligent-battery', 'octopus-powerstore'], // Houston
    78401: ['tesla-electric-ercot', 'base-power', 'solrite-sonnen', 'nrg-renew-home', 'txu-battery-rewards', 'octopus-intelligent-battery'], // Corpus Christi
  }
  for (const [zip, expected] of Object.entries(cases)) {
    assert.deepEqual(idsFor(zip).sort(), [...expected].sort(), zip)
  }
  for (const [zip, id] of [['95814', 'tesla-smud'], ['95125', 'sjce-peak-rewards'], ['94601', 'ava-smarthome-battery'], ['94105', 'tesla-california-elrp'], ['78130', 'tesla-gvec'], ['81611', 'holy-cross-power-flex'], ['80202', 'xcel-renewable-battery-connect'], ['19103', 'peco-flex-save']]) {
    assert.ok(idsFor(zip).includes(id), `${zip} should include ${id}`)
  }
})

test('every program can be found from at least one zip, and its utilities have names', () => {
  const zips = Object.entries(zipData.zips).flatMap(([prefix, groups]) =>
    Object.values(groups).flatMap((endings) => endings.split(' ').map((end) => prefix + end)),
  )
  const found = new Set([...zips, '00907', '77002'].flatMap(idsFor))
  for (const p of programs) {
    assert.ok(found.has(p.id), `${p.id} matches no zip`)
    for (const id of p.service_area.utilities ?? []) assert.ok(id === 1 || UTILITY_NAMES[id], `${p.id}: ${id}`)
  }
})

test('payback uses no tax credit and runs from best to worst case', () => {
  const pw3 = battery('tesla-powerwall-3')
  const { netCost, years } = estimatePayback(pw3, exactly(1000), { low: 500, high: 1000 })
  assert.deepEqual(netCost, { low: pw3.price_installed_low - 1000, high: pw3.price_installed - 1000 })
  assert.equal(formatYears(years), '12 to 15+ years')
  assert.equal(estimatePayback(pw3, null, null).years, null)
  // "Up to" pay can be zero, so the worst case never pays back
  assert.equal(formatYears(estimatePayback(pw3, null, { low: 0, high: 1300 }).years), '10 to 15+ years')
})

test('closed and upcoming programs never show money', () => {
  for (const p of programs.filter((p) => p.status !== 'open')) {
    assert.equal(yearlyEarnings(p, PW3), null)
    assert.equal(upfrontPayment(p, PW3), null)
  }
})

test('program data is complete and consistent', () => {
  assert.equal(new Set(programs.map((p) => p.id)).size, programs.length, 'duplicate program id')
  for (const p of programs) {
    assert.match(p.last_checked, /^\d{4}-\d{2}-\d{2}$/, p.id)
    assert.ok(Date.parse(p.last_checked) <= Date.now(), `${p.id}: last_checked is in the future`)
    assert.ok(p.states_available.length > 0, p.id)
    for (const code of p.states_available) assert.match(code, /^[A-Z]{2}$/, p.id)
    for (const url of [p.website_url, p.source_url]) assert.equal(new URL(url).protocol, 'https:', p.id)
    for (const { battery_id } of p.compatible_batteries) {
      const b = battery(battery_id)
      assert.ok(b, `${p.id}: unknown battery ${battery_id}`)
      // Its maker must appear in the program's brand list
      const maker = b.manufacturer.replace('WH', '')
      assert.ok(p.battery_brands_supported.some((brand) => brand.includes(maker)), `${p.id}: ${battery_id} not in brand list`)
    }
  }
  for (const b of batteries) {
    assert.ok(b.price_installed_low <= b.price_installed && b.power_kw > 0, b.id)
  }
})

test('every state with an open or upcoming program gets one page with clean text', () => {
  const pages = getStatePages(programs)
  const expected = new Set(programs.filter((p) => p.status !== 'closed').flatMap((p) => p.states_available))
  assert.deepEqual(new Set(pages.map((p) => p.code)), expected)
  assert.equal(new Set(pages.map((p) => p.slug)).size, pages.length)
  for (const page of pages) {
    assert.match(page.slug, /^[a-z-]+$/)
    const text = [stateSummary(page), ...stateFaq(page).map((f) => f.answer)].join(' ')
    assert.doesNotMatch(text, /undefined|NaN|null|upfront|rebate/i, page.name)
  }
})

test('dollar amounts in program texts match the pay data', () => {
  const numbers = (value) =>
    typeof value === 'number' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(numbers) : []
  for (const p of programs) {
    const { spec } = exampleBattery(p)
    const pay = numbers([p.ongoing, p.upfront, yearlyEarnings(p, spec), upfrontPayment(p, spec)])
    // Texts may also give the pay per month, quarter or half year
    const allowed = new Set([...pay.flatMap((n) => [n, n / 12, n / 4, n / 2]), ...(p.other_amounts ?? [])])
    const text = [p.description, p.extra_note, p.buyer_note].join(' ')
    for (const [shown, digits] of text.matchAll(/\$([\d,]+(?:\.\d+)?)/g)) {
      const amount = Number(digits.replaceAll(',', ''))
      assert.ok(
        [...allowed].some((n) => Math.abs(n - amount) < 0.01),
        `${p.id}: the text says ${shown}, but that isn't in upfront, ongoing or other_amounts`,
      )
    }
  }
})

test('facts used in running text are filled in', () => {
  assert.doesNotMatch(JSON.stringify(siteFacts), /undefined|NaN|null|Infinity/)
  assert.ok(siteFacts.lowestPay < siteFacts.average && siteFacts.average < siteFacts.highestPay)
  assert.ok(siteFacts.otherBatteries.length === 3 && siteFacts.otherBrands.length > 0)
})

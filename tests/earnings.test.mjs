// Checks the earnings maths against figures the programs publish themselves.
// Run with: npm test
import test from 'node:test'
import assert from 'node:assert/strict'
import { programs } from '../src/data/programs.ts'
import { batteries } from '../src/data/batteries.ts'
import {
  REFERENCE_BATTERY as PW3,
  deliveredKw,
  estimatePayback,
  formatYears,
  specFromBattery,
  specFromCapacity,
  upfrontPayment,
  yearlyEarnings,
} from '../src/lib/earnings.ts'

const program = (id) => programs.find((p) => p.id === id)
const battery = (id) => batteries.find((b) => b.id === id)
const PW2 = specFromCapacity(13.5, 5, 13.5)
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
  const twoPW3 = specFromCapacity(13.5, 11.5, 27)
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
  assert.deepEqual(upfrontPayment(xcel, specFromCapacity(13.5, 11.5, 27)), exactly(5000))
})

test('SMUD and Wattsmart caps apply', () => {
  assert.deepEqual(upfrontPayment(program('tesla-smud'), specFromCapacity(13.5, 11.5, 27)), exactly(6000))
  assert.deepEqual(yearlyEarnings(program('tesla-smud'), specFromCapacity(13.5, 11.5, 54)), exactly(1320))
  assert.deepEqual(upfrontPayment(program('wattsmart-battery'), PW3), exactly(2000))
})

test('payback uses no tax credit and runs from best to worst case', () => {
  const pw3 = battery('tesla-powerwall-3')
  const { netCost, years } = estimatePayback(pw3, exactly(1000), { low: 500, high: 1000 })
  assert.deepEqual(netCost, { low: 10500, high: 14400 })
  assert.equal(formatYears(years), '11 to 15+ years')
  assert.equal(estimatePayback(pw3, null, null).years, null)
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

// =============================================================================
// Battery Partner Card Component
// =============================================================================
// Shows a battery that works with a VPP program: price, rebate, net cost and a
// best-to-worst payback range. All maths lives in src/lib/earnings.ts.
// =============================================================================

import { Battery } from '@/types/battery'
import { VPP } from '@/types/vpp'
import { TimeLimit } from './ProgramFacts'
import {
  estimatePayback,
  formatMoney,
  formatYears,
  specFromBattery,
  upfrontPayment,
  yearlyEarnings,
} from '@/lib/earnings'

interface BatteryPartnerCardProps {
  battery: Battery
  vpp: VPP
  state: string
  isRecommended: boolean
  /** Yearly bill savings from storing solar, from stateEnergyRates */
  yearlyBillSavings?: number
  /** true = the visitor has solar, but we have no energy rates for the state */
  billSavingsUnknown?: boolean
}

export default function BatteryPartnerCard({
  battery,
  vpp,
  state,
  isRecommended,
  yearlyBillSavings = 0,
  billSavingsUnknown = false,
}: BatteryPartnerCardProps) {
  const spec = specFromBattery(battery)
  const upfront = upfrontPayment(vpp, spec, state)
  const yearly = yearlyEarnings(vpp, spec, state)
  const { netCost, yearlyValue, years } = estimatePayback(battery, upfront, yearly, yearlyBillSavings)
  const price = { low: battery.price_installed_low, high: battery.price_installed }

  return (
    <div
      className={`relative bg-slate-50 rounded-lg border p-4
                  ${isRecommended ? 'border-emerald-400 ring-1 ring-emerald-200' : 'border-slate-200'}`}
    >
      {/* Recommended badge */}
      {isRecommended && (
        <span className="absolute -top-2.5 left-3 bg-emerald-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
          Recommended
        </span>
      )}

      {/* Battery name and manufacturer */}
      <div className="flex items-center justify-between mb-3 mt-1">
        <div>
          <h4 className="font-bold text-slate-800">{battery.name}</h4>
          <p className="text-xs text-slate-500">{battery.manufacturer}</p>
        </div>
        <span className="text-sm font-semibold bg-blue-100 text-blue-800 px-2 py-1 rounded">
          {battery.capacity_kwh} kWh
        </span>
      </div>

      {/* Price breakdown */}
      <div className="space-y-1.5 text-sm">
        <div className="flex justify-between gap-3">
          <span className="text-slate-500">Installed Price</span>
          <span className="text-slate-700 font-medium text-right">{formatMoney(price)}</span>
        </div>

        {upfront && (
          <div className="flex justify-between gap-3 text-purple-600">
            <span>Program Rebate</span>
            <span className="font-medium text-right">
              {upfront.low > 0 && '-'}
              {formatMoney(upfront)}
            </span>
          </div>
        )}

        <div className="border-t border-slate-200 pt-1.5" />

        <div className="flex justify-between gap-3">
          <span className="font-bold text-slate-800">Your Net Cost</span>
          <span className="font-bold text-blue-800 text-right">{formatMoney(netCost)}</span>
        </div>
      </div>

      {/* Payback */}
      <div className="mt-3 pt-2 border-t border-slate-200 text-xs space-y-1">
        {years ? (
          <>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Est. Payback</span>
              <span className="font-bold text-slate-800 text-right">{formatYears(years)}{yearly && vpp.time_limit && '*'}</span>
            </div>
            {yearly && (
              <div className="flex justify-between gap-3 text-slate-500">
                <span>VPP earnings</span>
                <span className="text-right">{formatMoney(yearly)}/yr{vpp.time_limit && '*'}</span>
              </div>
            )}
            {yearlyBillSavings > 0 && (
              <div className="flex justify-between gap-3 text-emerald-700">
                <span>Solar bill savings</span>
                <span className="text-right">~${yearlyBillSavings.toLocaleString('en-US')}/yr</span>
              </div>
            )}
            {yearly && yearlyBillSavings > 0 && (
              <div className="flex justify-between gap-3 font-medium text-slate-600">
                <span>Total yearly value</span>
                <span className="text-right">{formatMoney(yearlyValue)}/yr{vpp.time_limit && '*'}</span>
              </div>
            )}
          </>
        ) : (
          <p className="text-slate-500">
            {upfront
              ? 'No yearly payments, so there is no payback estimate from VPP pay alone.'
              : 'Yearly pay isn’t published, so we can’t estimate payback.'}
          </p>
        )}
      </div>

      {yearly && vpp.time_limit && (
        <div className="mt-2">
          <TimeLimit vpp={vpp} />
          {years && <p className="text-xs text-slate-500">Payback assumes the pay continues.</p>}
        </div>
      )}
      {billSavingsUnknown && (
        <p className="text-xs text-slate-500 mt-2">
          Solar bill savings come on top. We don’t have estimates for this state yet.
        </p>
      )}
      {battery.is_modular && (
        <p className="text-xs text-slate-400 mt-2">Modular — stackable for more capacity</p>
      )}
      {battery.notes && (
        <p className="text-xs text-slate-500 mt-1 italic">{battery.notes}</p>
      )}
    </div>
  )
}

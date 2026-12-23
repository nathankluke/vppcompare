// =============================================================================
// Buyer VPP Results Component
// =============================================================================
// Shows VPP programs for the "I Need a Battery" path.
// Each VPP card is followed by compatible Battery Partner cards.
// Each battery card shows inline payback including self-consumption savings.
//
// Filters:
//   - By state (from zip code)
//   - By battery capacity range (selected size)
// =============================================================================

'use client'

import { VPP, UserSetup } from '@/types/vpp'
import { Battery } from '@/types/battery'
import { getStateName } from '@/lib/zipToState'
import { BATTERY_SIZE_RANGES } from '@/lib/batterySizeRanges'
import { calculateBatterySavings } from '@/lib/stateEnergyRates'
import { sortByValue } from '@/lib/programs'
import BatteryPartnerCard from '@/components/vpp/BatteryPartnerCard'
import { LastChecked, StatusBadge, WhoCanJoin } from '@/components/vpp/ProgramFacts'
import FlexibilityRating from '@/components/vpp/FlexibilityRating'

interface BuyerVPPResultsProps {
  vpps: VPP[]
  batteries: Battery[]
  userSetup: UserSetup
}

export default function BuyerVPPResults({ vpps, batteries, userSetup }: BuyerVPPResultsProps) {
  // Filter batteries by selected capacity range
  const sizeRange = BATTERY_SIZE_RANGES.find((r) => r.key === userSetup.batterySizeRange)
  const filteredBatteries = sizeRange
    ? batteries.filter((b) => b.capacity_kwh >= sizeRange.minKwh && b.capacity_kwh <= sizeRange.maxKwh)
    : batteries

  // If no zip entered, show all VPPs
  if (!userSetup.state) {
    const previewVPPs = sortByValue(vpps)

    return (
      <div>
        <p className="text-slate-500 text-sm mb-6 text-center">
          Enter your zip code to see VPP programs and battery recommendations in your area.
        </p>
        <div className="space-y-8">
          {previewVPPs.map((vpp) => (
            <VPPWithBatteries
              key={vpp.id}
              vpp={vpp}
              batteries={filteredBatteries}
              userSetup={userSetup}
            />
          ))}
        </div>
      </div>
    )
  }

  // Filter VPPs by state
  const stateVPPs = vpps.filter((vpp) => vpp.states_available.includes(userSetup.state))

  // No VPPs in this state
  if (stateVPPs.length === 0) {
    const stateName = getStateName(userSetup.state)
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center text-2xl font-bold">--</div>
        <h3 className="text-xl font-bold text-slate-700 mb-2">
          No VPP programs for {userSetup.zip} ({stateName}) yet
        </h3>
        <p className="text-slate-500 max-w-md mx-auto">
          But you can still benefit from a home battery! Solar self-consumption,
          backup power, and time-of-use savings add up. Check back soon for VPP
          programs in your area.
        </p>
      </div>
    )
  }

  // Best value first, with programs the user can't join last
  const isEligible = (vpp: VPP) => !vpp.solar_required || userSetup.hasSolar
  const byValue = sortByValue(stateVPPs, undefined, userSetup.state)
  const sortedVPPs = [...byValue.filter(isEligible), ...byValue.filter((vpp) => !isEligible(vpp))]

  const stateName = getStateName(userSetup.state)

  return (
    <div>
      <p className="text-sm text-slate-600 mb-6 text-center">
        Showing <strong>{sortedVPPs.length}</strong> VPP program{sortedVPPs.length !== 1 ? 's' : ''}{' '}
        for <strong>{userSetup.zip}</strong> ({stateName}) with{' '}
        <strong>{filteredBatteries.length}</strong> batteries in the {sizeRange?.label} range ({sizeRange?.range})
      </p>

      {filteredBatteries.length === 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 text-center">
          <p className="text-amber-700 text-sm">
            No batteries found in the {sizeRange?.label} range ({sizeRange?.range}).
            Try selecting a different battery size.
          </p>
        </div>
      )}

      <div className="space-y-8">
        {sortedVPPs.map((vpp) => (
          <VPPWithBatteries
            key={vpp.id}
            vpp={vpp}
            batteries={filteredBatteries}
            userSetup={userSetup}
          />
        ))}
      </div>
    </div>
  )
}

// ---- Sub-component: VPP card + its compatible battery cards ----
function VPPWithBatteries({
  vpp,
  batteries,
  userSetup,
}: {
  vpp: VPP
  batteries: Battery[]
  userSetup: UserSetup
}) {
  // Check qualification
  const isQualified = !vpp.solar_required || userSetup.hasSolar
  const disqualificationReasons: string[] = []
  if (vpp.solar_required && !userSetup.hasSolar) {
    disqualificationReasons.push('Solar panels required for this program')
  }

  // Compatible batteries in the chosen size range. Closed and upcoming programs
  // show none, so nobody buys a battery for a program they can't join.
  const displayBatteries =
    vpp.status === 'open'
      ? vpp.compatible_batteries.flatMap((cb) => {
          const battery = batteries.find((b) => b.id === cb.battery_id)
          return battery ? [{ battery, isRecommended: cb.is_recommended }] : []
        })
      : []

  return (
    <div className={`bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden
      ${!isQualified ? 'opacity-60 grayscale' : ''}`}>

      {/* Disqualification banner */}
      {!isQualified && disqualificationReasons.length > 0 && (
        <div className="bg-slate-100 border-b border-slate-300 px-6 py-3">
          <p className="text-sm font-semibold text-slate-500">Not currently eligible</p>
          <ul className="text-xs text-slate-400 mt-1">
            {disqualificationReasons.map((reason, i) => (
              <li key={i}>- {reason}</li>
            ))}
          </ul>
        </div>
      )}

      {/* VPP Header */}
      <div className="p-4 border-b border-slate-100">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-slate-500">{vpp.provider}</p>
            <h3 className="text-lg font-bold text-slate-800">{vpp.name}</h3>
          </div>
          <StatusBadge status={vpp.status} />
        </div>
        <p className="text-sm text-slate-600 mt-2">{vpp.description}</p>
        <div className="mt-2">
          <WhoCanJoin vpp={vpp} />
        </div>
        {vpp.customer_cost && (
          <p className="text-sm font-medium text-blue-700 mt-2">What you pay: {vpp.customer_cost}</p>
        )}
        {vpp.extra_note && <p className="text-xs text-slate-500 mt-2">{vpp.extra_note}</p>}
        {vpp.buyer_note && <p className="text-xs text-slate-500 mt-2">{vpp.buyer_note}</p>}
        <div className="flex items-center gap-3 mt-3 flex-wrap">
          <FlexibilityRating rating={vpp.flexibility_rating} details={vpp.flexibility_details} />
          <a
            href={vpp.website_url}
            data-umami-event="learn-more"
            data-umami-event-program={vpp.id}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-blue-700 underline"
          >
            Learn More
          </a>
          <LastChecked vpp={vpp} />
        </div>
      </div>

      {/* Compatible Batteries Section */}
      {displayBatteries.length > 0 && (
        <div className="p-4 bg-slate-50">
          <h4 className="text-sm font-semibold text-slate-700 mb-3">
            Compatible Batteries
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {displayBatteries.map(({ battery, isRecommended }) => {
              // Calculate self-consumption savings for this specific battery
              const savings = userSetup.hasSolar && userSetup.state
                ? calculateBatterySavings(
                    userSetup.state,
                    userSetup.solarSize,
                    battery.capacity_kwh,
                    true
                  )
                : null

              return (
                <BatteryPartnerCard
                  key={battery.id}
                  battery={battery}
                  vpp={vpp}
                  state={userSetup.state}
                  isRecommended={isRecommended}
                  yearlyBillSavings={savings?.annualSavings ?? 0}
                  billSavingsUnknown={userSetup.hasSolar && userSetup.state !== '' && !savings}
                />
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

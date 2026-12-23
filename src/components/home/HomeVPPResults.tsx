// =============================================================================
// Home VPP Results Component
// =============================================================================
// Shows filtered VPP cards based on the user's setup (zip, battery, solar).
// Includes compatibility matching logic:
//   - Filters by state (from zip code)
//   - Checks battery brand compatibility
//   - Checks solar requirement
//   - Shows green/yellow/red compatibility badges
//   - Grays out unqualified programs
// =============================================================================

'use client'

import { VPP, UserSetup } from '@/types/vpp'
import { findOwnerBattery } from '@/data/batteries'
import { sortByValue } from '@/lib/programs'
import { getStateName } from '@/lib/zipToState'
import VPPCard from '@/components/vpp/VPPCard'
import VPPMatchBadge from '@/components/vpp/VPPMatchBadge'

interface HomeVPPResultsProps {
  vpps: VPP[]
  userSetup: UserSetup
  onSwitchToBuyer?: () => void
}

// Figure out how compatible a VPP is with the user's setup
function getCompatibility(vpp: VPP, setup: UserSetup): {
  status: 'compatible' | 'partial' | 'incompatible' | 'unknown'
  reasons: string[]
} {
  // If no zip entered, we can't judge compatibility
  if (!setup.state) {
    return { status: 'unknown', reasons: [] }
  }

  if (vpp.status !== 'open') {
    return {
      status: 'incompatible',
      reasons: [vpp.status === 'closed' ? 'Closed to new customers' : 'Not open for enrollment yet'],
    }
  }

  const reasons: string[] = []
  let hasIssue = false
  let hasMajorIssue = false

  // Check battery brand compatibility
  if (setup.batteryBrand === 'I don\'t have one yet') {
    if (vpp.battery_required) {
      reasons.push('Battery required — you don\'t have one yet')
      hasIssue = true
    }
  } else if (setup.batteryBrand !== 'Other') {
    // Check if the user's battery brand is in the VPP's supported list
    const userBrand = setup.batteryBrand.toLowerCase()
    const supported = vpp.battery_brands_supported.map((b) => b.toLowerCase())
    const isSupported = supported.some(
      (b) => b.includes(userBrand) || userBrand.includes(b)
    )
    if (!isSupported && vpp.brands_incomplete) {
      reasons.push(`We only confirmed ${vpp.battery_brands_supported.join(', ')}. Ask the utility about your battery`)
      hasIssue = true
    } else if (!isSupported && vpp.battery_brands_supported.length > 0) {
      reasons.push(`${setup.batteryBrand} may not be supported`)
      hasMajorIssue = true
    }
  }

  // Check solar requirement
  if (vpp.solar_required && !setup.hasSolar) {
    reasons.push('Solar panels required')
    hasMajorIssue = true
  }

  // Determine overall status
  if (hasMajorIssue) {
    return { status: 'incompatible', reasons }
  } else if (hasIssue) {
    return { status: 'partial', reasons }
  } else {
    return { status: 'compatible', reasons: [] }
  }
}

export default function HomeVPPResults({ vpps, userSetup, onSwitchToBuyer }: HomeVPPResultsProps) {
  // Filter out buyer-only programs (like Xcel RBC which requires new install)
  const ownerVPPs = vpps.filter((vpp) => !vpp.buyer_only)

  // Turn the chosen brand and capacity into units and power (kW)
  const { sizes, index } = findOwnerBattery(userSetup.batteryBrand, userSetup.batteryCapacity)
  const size = sizes[index]
  const battery = { capacityKwh: size.kwh, powerKw: size.kw, units: size.units }
  const batteryLabel =
    userSetup.batteryBrand === "I don't have one yet"
      ? 'one Powerwall 3'
      : `your ${size.kwh} kWh battery`

  // If no zip entered, show all VPPs with a prompt
  if (!userSetup.state) {
    return (
      <div>
        <p className="text-slate-500 text-sm mb-6 text-center">
          Enter your zip code to see programs in your area and check compatibility.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sortByValue(ownerVPPs, battery).slice(0, 6).map((vpp) => (
            <VPPCard key={vpp.id} vpp={vpp} battery={battery} batteryLabel={batteryLabel} />
          ))}
        </div>
        {ownerVPPs.length > 6 && (
          <p className="text-center text-sm text-slate-400 mt-4">
            + {ownerVPPs.length - 6} more programs.{' '}
            <a href="/compare" className="text-blue-700 underline">
              View all →
            </a>
          </p>
        )}
      </div>
    )
  }

  // Filter VPPs by state (excluding buyer-only programs)
  const stateVPPs = ownerVPPs.filter((vpp) =>
    vpp.states_available.includes(userSetup.state)
  )

  // No VPPs in this state for existing battery owners
  if (stateVPPs.length === 0) {
    const stateName = getStateName(userSetup.state)

    // Check if there are buyer-only programs available for this state
    const buyerOnlyVPPs = vpps.filter(
      (vpp) => vpp.buyer_only && vpp.states_available.includes(userSetup.state)
    )
    const hasBuyerPrograms = buyerOnlyVPPs.length > 0

    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center text-2xl font-bold">--</div>
        <h3 className="text-xl font-bold text-slate-700 mb-2">
          No VPP programs for existing battery owners in {stateName}
          {hasBuyerPrograms && ' — but options are available for new systems'}
        </h3>
        <p className="text-slate-500 max-w-md mx-auto">
          {hasBuyerPrograms ? (
            <>
              There {buyerOnlyVPPs.length === 1 ? 'is' : 'are'}{' '}
              <strong>{buyerOnlyVPPs.length}</strong> VPP{' '}
              {buyerOnlyVPPs.length === 1 ? 'program' : 'programs'} in{' '}
              {stateName} for customers installing a new battery system.{' '}
              {onSwitchToBuyer ? (
                <button
                  onClick={onSwitchToBuyer}
                  className="text-blue-700 underline font-medium hover:text-blue-800 cursor-pointer"
                >
                  Browse new battery options →
                </button>
              ) : (
                <span>Switch to &quot;I Need a Battery&quot; above to see them.</span>
              )}
            </>
          ) : (
            <>
              Virtual Power Plants are expanding fast across the US.
              Check back soon for updates in your area!
            </>
          )}
        </p>
      </div>
    )
  }

  // Check if there are also buyer-only programs in this state
  const buyerOnlyInState = vpps.filter(
    (vpp) => vpp.buyer_only && vpp.states_available.includes(userSetup.state)
  )

  // Sort: qualified programs first, then by yearly value
  const stateName = getStateName(userSetup.state)
  const sortedVPPs = sortByValue(stateVPPs, battery, userSetup.state).sort((a, b) => {
    const aCompat = getCompatibility(a, userSetup)
    const bCompat = getCompatibility(b, userSetup)
    const order = { compatible: 0, unknown: 1, partial: 2, incompatible: 3 }
    return order[aCompat.status] - order[bCompat.status]
  })

  return (
    <div>
      <p className="text-sm text-slate-600 mb-6 text-center">
        Showing <strong>{sortedVPPs.length}</strong> VPP program{sortedVPPs.length !== 1 ? 's' : ''}{' '}
        available in <strong>{stateName}</strong>
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sortedVPPs.map((vpp) => {
          const compat = getCompatibility(vpp, userSetup)
          const isQualified = compat.status !== 'incompatible'
          return (
            <div key={vpp.id}>
              <VPPMatchBadge status={compat.status} reasons={compat.reasons} />
              <VPPCard
                vpp={vpp}
                isQualified={isQualified}
                disqualificationReasons={compat.status === 'incompatible' ? compat.reasons : undefined}
                battery={battery}
                batteryLabel={batteryLabel}
                state={userSetup.state}
              />
            </div>
          )
        })}
      </div>

      {/* Note about additional buyer-only programs */}
      {buyerOnlyInState.length > 0 && (
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg text-center">
          <p className="text-sm text-blue-800">
            <strong>{buyerOnlyInState.length} additional VPP {buyerOnlyInState.length === 1 ? 'program is' : 'programs are'}</strong>{' '}
            available in {stateName} for customers installing a new battery system.{' '}
            {onSwitchToBuyer ? (
              <button
                onClick={onSwitchToBuyer}
                className="text-blue-700 underline font-medium hover:text-blue-800 cursor-pointer"
              >
                Browse new battery options →
              </button>
            ) : (
              <span>Switch to &quot;I Need a Battery&quot; above to see them.</span>
            )}
          </p>
        </div>
      )}
    </div>
  )
}

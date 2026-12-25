// =============================================================================
// Map Page Client Wrapper
// =============================================================================
// Client component that manages the selected state and connects
// the US Map to the State Provider List.
// =============================================================================

'use client'

import { useState } from 'react'
import { VPP } from '@/types/vpp'
import { openStates, sortByValue } from '@/lib/programs'
import USMap from './USMap'
import StateProviderList from './StateProviderList'

interface MapPageClientProps {
  vpps: VPP[]
}

export default function MapPageClient({ vpps }: MapPageClientProps) {
  const [selectedState, setSelectedState] = useState<{
    code: string
    name: string
  } | null>(null)

  // Build a set of states that have at least one open VPP
  const statesWithVPPs = openStates(vpps)

  // Filter VPPs for the selected state
  const stateVPPs = selectedState
    ? sortByValue(
        vpps.filter((vpp) => vpp.states_available.includes(selectedState.code)),
        undefined,
        selectedState.code,
      )
    : []

  return (
    <section className="py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Legend */}
        <div className="flex items-center justify-center gap-6 mb-8">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-[var(--map-has)]" />
            <span className="text-sm text-slate-600">Has VPP Programs</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-[var(--map-none)]" />
            <span className="text-sm text-slate-600">No open programs yet</span>
          </div>
        </div>

        {/* Map */}
        <div className="mb-12">
          <USMap
            statesWithVPPs={statesWithVPPs}
            selectedState={selectedState?.code || null}
            onStateClick={(code, name) => setSelectedState({ code, name })}
          />
        </div>

        {/* State Provider List */}
        {selectedState && (
          <StateProviderList
            stateName={selectedState.name}
            stateCode={selectedState.code}
            vpps={stateVPPs}
          />
        )}
      </div>
    </section>
  )
}

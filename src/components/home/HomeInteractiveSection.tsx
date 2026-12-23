// =============================================================================
// Home Interactive Section Component
// =============================================================================
// Client wrapper that connects the entire interactive form+results system.
//
// Layout: Toggle → Form (horizontal, above) → Results (below)
// Form sits on top so users see the zip code area immediately on page load.
//
// Two paths via the OwnershipToggle:
//   Path A ("I have a battery"):  HomeFilterForm → HomeVPPResults
//   Path B ("Looking to buy"):    BuyerFilterForm → BuyerVPPResults
// =============================================================================

'use client'

import { useEffect, useState } from 'react'
import { VPP, UserSetup, OwnershipMode } from '@/types/vpp'
import { Battery } from '@/types/battery'
import { lookupZip, servesZip, ZipUtilityData } from '@/lib/serviceArea'
import { track } from '@/lib/track'
import ServiceAreaNote from './ServiceAreaNote'
import OwnershipToggle from './OwnershipToggle'
import HomeFilterForm from './HomeFilterForm'
import HomeVPPResults from './HomeVPPResults'
import BuyerFilterForm from './BuyerFilterForm'
import BuyerVPPResults from './BuyerVPPResults'

interface HomeInteractiveSectionProps {
  vpps: VPP[]           // All programs from src/data/programs.ts
  batteries: Battery[]  // All battery products
}

export default function HomeInteractiveSection({ vpps, batteries }: HomeInteractiveSectionProps) {
  // Which path is the user on?
  const [mode, setMode] = useState<OwnershipMode>('have-battery')

  // User's form state — shared between both paths
  const [userSetup, setUserSetup] = useState<UserSetup>({
    // Shared fields
    zip: '',
    state: '',
    // Median US home system: 7.7 kW in 2025 (Berkeley Lab). Nearest slider step.
    hasSolar: true,
    solarSize: 7.5,
    // Path A specific
    batteryBrand: 'Tesla Powerwall 3',
    batteryCapacity: 13.5,
    // Path B specific
    batterySizeRange: 'fullsize',
  })

  // Which utilities serve each zip. Loaded separately to keep the page light.
  const [zipData, setZipData] = useState<ZipUtilityData | null>(null)
  useEffect(() => {
    import('@/data/zipUtilities.json')
      .then((module) => setZipData(module.default as ZipUtilityData))
      // If it can't load, zips are treated as unknown and nothing is hidden
      .catch(() => setZipData({ zips: {}, fallback: {} }))
  }, [])

  // With a zip, keep only programs for the utilities that serve it
  const { zip, state } = userSetup
  const lookup = state && zipData ? lookupZip(zipData, zip, state) : null
  const visibleVPPs = lookup ? vpps.filter((vpp) => servesZip(vpp, zip, state, lookup)) : vpps
  // Count finished zip searches by state only, never the zip itself
  const programCount = lookup ? visibleVPPs.length : null
  useEffect(() => {
    if (programCount !== null) track('zip-search', { state, programs: programCount })
  }, [zip, state, programCount])

  const switchMode = (next: OwnershipMode) => {
    if (next !== mode) track('switch-mode', { mode: next })
    setMode(next)
  }

  const isLoading = state !== '' && !lookup

  const note = lookup && <ServiceAreaNote zip={zip} state={state} lookup={lookup} />

  return (
    <section id="check" className="scroll-mt-4 py-6 md:py-8 px-4 bg-slate-50">
      <div className="max-w-6xl mx-auto">
        {/* The toggle: "I have a battery" vs "I need a battery" */}
        <OwnershipToggle mode={mode} onChange={switchMode} />

        {/* PATH A: I already have a battery */}
        {mode === 'have-battery' && (
          <div className="space-y-5">
            {/* Form — full width above cards */}
            <HomeFilterForm
              setup={userSetup}
              onSetupChange={setUserSetup}
            />
            {/* Results below */}
            {note}
            {!isLoading && (
              <HomeVPPResults
                vpps={visibleVPPs}
                userSetup={userSetup}
                onSwitchToBuyer={() => switchMode('buying-battery')}
              />
            )}
          </div>
        )}

        {/* PATH B: I'm looking to buy a battery */}
        {mode === 'buying-battery' && (
          <div className="space-y-5">
            {/* Form — full width above cards */}
            <BuyerFilterForm
              setup={userSetup}
              onSetupChange={setUserSetup}
            />
            {/* Results below */}
            {note}
            {!isLoading && (
              <BuyerVPPResults
                vpps={visibleVPPs}
                batteries={batteries}
                userSetup={userSetup}
              />
            )}
          </div>
        )}
      </div>
    </section>
  )
}

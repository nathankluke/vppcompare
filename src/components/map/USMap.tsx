// =============================================================================
// US Map Component
// =============================================================================
// Interactive SVG map of the United States using react-simple-maps.
// States with VPP programs are colored blue; others are gray.
// Clicking a state triggers the onStateClick callback.
//
// Note: Uses dynamic import with ssr: false because react-simple-maps
// relies on browser APIs that aren't available during server rendering.
// =============================================================================

'use client'

import { useState, memo } from 'react'
import dynamic from 'next/dynamic'
import { getStateName } from '@/lib/zipToState'

// Dynamically import react-simple-maps to avoid SSR issues
const ComposableMap = dynamic(
  () => import('react-simple-maps').then((mod) => mod.ComposableMap),
  { ssr: false }
)
const Geographies = dynamic(
  () => import('react-simple-maps').then((mod) => mod.Geographies),
  { ssr: false }
)
const Geography = dynamic(
  () => import('react-simple-maps').then((mod) => mod.Geography),
  { ssr: false }
)

// TopoJSON URL for US states (from the us-atlas package on CDN)
const GEO_URL = 'https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json'

// FIPS code → 2-letter state abbreviation mapping
const FIPS_TO_STATE: Record<string, string> = {
  '01': 'AL', '02': 'AK', '04': 'AZ', '05': 'AR', '06': 'CA',
  '08': 'CO', '09': 'CT', '10': 'DE', '11': 'DC', '12': 'FL',
  '13': 'GA', '15': 'HI', '16': 'ID', '17': 'IL', '18': 'IN',
  '19': 'IA', '20': 'KS', '21': 'KY', '22': 'LA', '23': 'ME',
  '24': 'MD', '25': 'MA', '26': 'MI', '27': 'MN', '28': 'MS',
  '29': 'MO', '30': 'MT', '31': 'NE', '32': 'NV', '33': 'NH',
  '34': 'NJ', '35': 'NM', '36': 'NY', '37': 'NC', '38': 'ND',
  '39': 'OH', '40': 'OK', '41': 'OR', '42': 'PA', '44': 'RI',
  '45': 'SC', '46': 'SD', '47': 'TN', '48': 'TX', '49': 'UT',
  '50': 'VT', '51': 'VA', '53': 'WA', '54': 'WV', '55': 'WI',
  '56': 'WY', '72': 'PR',
}

interface USMapProps {
  statesWithVPPs: Set<string>
  selectedState: string | null
  onStateClick: (stateCode: string, stateName: string) => void
}

function USMapComponent({ statesWithVPPs, selectedState, onStateClick }: USMapProps) {
  const [hoveredState, setHoveredState] = useState<string | null>(null)

  const renderPlace = (geo: { id: string; rsmKey: string }) => {
    const stateCode = FIPS_TO_STATE[geo.id] || ''
    const isHovered = hoveredState === stateCode

    let fill = isHovered ? 'var(--map-none-hover)' : 'var(--map-none)' // slate (no VPP)
    if (statesWithVPPs.has(stateCode)) {
      fill = selectedState === stateCode ? 'var(--map-selected)' : isHovered ? 'var(--map-has-hover)' : 'var(--map-has)'
    }

    return (
      <Geography
        key={geo.rsmKey}
        geography={geo}
        fill={fill}
        stroke="var(--map-line)"
        strokeWidth={0.5}
        style={{
          default: { outline: 'none' },
          hover: { outline: 'none', cursor: 'pointer' },
          pressed: { outline: 'none' },
        }}
        onMouseEnter={() => setHoveredState(stateCode)}
        onMouseLeave={() => setHoveredState(null)}
        onClick={() => onStateClick(stateCode, getStateName(stateCode))}
      />
    )
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Hovered state name tooltip */}
      <div className="text-center h-8 mb-2">
        {hoveredState && (
          <span className="text-sm font-medium text-slate-600">
            {getStateName(hoveredState)}
            {statesWithVPPs.has(hoveredState) ? ' — Click to see programs' : ' — No open programs yet'}
          </span>
        )}
      </div>

      <div className="relative">
        <ComposableMap
          projection="geoAlbersUsa"
          projectionConfig={{ scale: 1000 }}
          style={{ width: '100%', height: 'auto' }}
        >
          <Geographies geography={GEO_URL}>
            {({ geographies }: { geographies: Array<{ id: string; rsmKey: string }> }) =>
              // The US projection has no room for territories, so they'd draw nothing
              geographies.filter((geo) => geo.id in FIPS_TO_STATE && geo.id !== '72').map(renderPlace)
            }
          </Geographies>
        </ComposableMap>

        {/* Puerto Rico in its own inset, like Alaska and Hawaii */}
        <div className="absolute bottom-0 right-0 w-[16%] translate-y-1/4 text-center">
          <ComposableMap
            projection="geoMercator"
            projectionConfig={{ center: [-66.4, 18.22], scale: 5200 }}
            width={200}
            height={80}
            style={{ width: '100%', height: 'auto' }}
          >
            <Geographies geography={GEO_URL}>
              {({ geographies }: { geographies: Array<{ id: string; rsmKey: string }> }) =>
                geographies.filter((geo) => geo.id === '72').map(renderPlace)
              }
            </Geographies>
          </ComposableMap>
          <button
            type="button"
            onClick={() => onStateClick('PR', getStateName('PR'))}
            className="text-[10px] sm:text-xs whitespace-nowrap text-slate-600 hover:underline cursor-pointer"
          >
            Puerto Rico
          </button>
        </div>
      </div>
    </div>
  )
}

// Memoize to prevent unnecessary re-renders when parent state changes
export default memo(USMapComponent)

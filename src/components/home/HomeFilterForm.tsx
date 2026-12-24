// =============================================================================
// Home Filter Form Component (Horizontal Layout)
// =============================================================================
// Interactive form — laid out horizontally above the VPP cards.
// Fields in a row on desktop, stacking on mobile.
//
// Fields: Zip code | Battery brand | Battery capacity | Solar toggle + size
// =============================================================================

'use client'

import { UserSetup } from '@/types/vpp'
import { findOwnerBattery, OWNER_BATTERIES } from '@/data/batteries'
import { getStateFromZip, getStateName } from '@/lib/zipToState'

interface HomeFilterFormProps {
  setup: UserSetup
  onSetupChange: (setup: UserSetup) => void
}

export default function HomeFilterForm({ setup, onSetupChange }: HomeFilterFormProps) {

  // Helper: update a single field and resolve state from zip
  const updateField = (field: keyof UserSetup, value: string | number | boolean) => {
    const newSetup = { ...setup, [field]: value }

    // If zip changed, auto-resolve the state
    if (field === 'zip' && typeof value === 'string') {
      // A full zip is needed to know the utility
      newSetup.state = value.length === 5 ? getStateFromZip(value) : ''
    }

    // A new brand comes in different sizes, so move to its closest one
    if (field === 'batteryBrand' && typeof value === 'string') {
      const { sizes, index } = findOwnerBattery(value, setup.batteryCapacity)
      newSetup.batteryCapacity = sizes[index].kwh
    }

    onSetupChange(newSetup)
  }

  // Resolved state name for display
  const stateName = setup.state ? getStateName(setup.state) : ''

  const { sizes, index: sizeIndex } = findOwnerBattery(setup.batteryBrand, setup.batteryCapacity)
  const size = sizes[sizeIndex]
  const sizeText = `${size.kwh} kWh${size.units > 1 ? ` (${size.units} batteries)` : ''}`

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 md:p-5">
      {/* Row: all fields aligned to top of inputs */}
      <div className="grid sm:grid-cols-2 lg:flex gap-3 sm:gap-4">

        {/* Zip Code — fixed height wrapper so state text doesn't push layout */}
        <div className="lg:w-36 shrink-0">
          <label htmlFor="zip" className="block text-xs font-medium text-slate-600 mb-1">
            Zip Code
          </label>
          <input
            id="zip"
            type="text"
            inputMode="numeric"
            maxLength={5}
            placeholder="e.g. 80202"
            value={setup.zip}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '')
              updateField('zip', val)
            }}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2
                       text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {/* State name / error — sits below input, doesn't affect neighbor alignment */}
          <div className="h-4 mt-0.5">
            {stateName && (
              <p className="text-xs text-emerald-600 font-medium">{stateName}</p>
            )}
            {setup.zip.length === 5 && !setup.state && (
              <p className="text-xs text-red-500">Not recognized</p>
            )}
          </div>
        </div>

        {/* Battery Brand — same structure: label + input + spacer */}
        <div className="lg:w-48 shrink-0">
          <label htmlFor="battery-brand" className="block text-xs font-medium text-slate-600 mb-1">
            Battery Brand
          </label>
          <select
            id="battery-brand"
            value={setup.batteryBrand}
            onChange={(e) => updateField('batteryBrand', e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2
                       text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {OWNER_BATTERIES.map(({ label }) => (
              <option key={label} value={label}>
                {label}
              </option>
            ))}
          </select>
          {/* Spacer to match zip code height */}
          <div className="h-4 mt-0.5" />
        </div>

        {/* Battery Capacity slider — one stop per size the brand really comes in */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <label htmlFor="battery-capacity" className="text-xs font-medium text-slate-600">
              Battery Capacity
            </label>
            <span className="text-xs font-bold text-blue-800">{sizeText}</span>
          </div>
          <input
            id="battery-capacity"
            type="range"
            min={0}
            max={Math.max(1, sizes.length - 1)}
            step={1}
            value={sizeIndex}
            disabled={sizes.length === 1}
            aria-valuetext={sizeText}
            onChange={(e) => updateField('batteryCapacity', sizes[Number(e.target.value)].kwh)}
            className="block w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-800 mt-3.5
                       disabled:opacity-40 disabled:cursor-not-allowed"
          />
          {/* Size labels, centered under the slider's stops (the thumb is 20px wide) */}
          {sizes.length > 1 && (
            <div className="flex justify-between px-2.5 mt-1.5" aria-hidden="true">
              {sizes.map(({ kwh }) => (
                <span key={kwh} className="w-0 flex justify-center text-[11px] text-slate-500">
                  {kwh}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Divider on desktop */}
        <div className="hidden lg:flex items-center">
          <div className="w-px h-8 bg-slate-200" />
        </div>

        {/* Solar toggle + solar size slider */}
        <div className="lg:w-60 shrink-0">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <span id="solar-label" className="text-xs font-medium text-slate-600">Solar?</span>
              <button
                type="button"
                role="switch"
                aria-checked={setup.hasSolar}
                aria-labelledby="solar-label"
                onClick={() => updateField('hasSolar', !setup.hasSolar)}
                className={`relative w-10 h-5 rounded-full transition-colors duration-200 cursor-pointer shrink-0
                            ${setup.hasSolar ? 'bg-emerald-500' : 'bg-slate-300'}`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-4 h-4 bg-pure-white rounded-full
                              shadow-sm transition-transform duration-200
                              ${setup.hasSolar ? 'translate-x-5' : 'translate-x-0'}`}
                />
              </button>
            </div>
            {setup.hasSolar && (
              <span className="text-xs font-bold text-emerald-700">{setup.solarSize} kW</span>
            )}
          </div>
          {setup.hasSolar && (
            <input
              type="range"
              min={1}
              max={20}
              step={0.5}
              value={setup.solarSize}
              aria-label="Solar system size in kW"
              onChange={(e) => updateField('solarSize', Number(e.target.value))}
              className="block w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600 mt-2.5"
            />
          )}
        </div>
      </div>
    </div>
  )
}

// =============================================================================
// VPPCard Component
// =============================================================================
// Displays a single Virtual Power Plant program as a card.
// All dollar amounts come from src/lib/earnings.ts.
// =============================================================================

import { VPP } from '@/types/vpp'
import { BatterySpec } from '@/types/battery'
import { formatMoney, REFERENCE_BATTERY, upfrontPayment, yearlyEarnings } from '@/lib/earnings'
import { LastChecked, StatusBadge, WhoCanJoin } from './ProgramFacts'
import FlexibilityRating from './FlexibilityRating'
import Button from '@/components/ui/Button'
import Link from 'next/link'

interface VPPCardProps {
  vpp: VPP
  isQualified?: boolean               // false = gray out the card
  disqualificationReasons?: string[]
  battery?: BatterySpec               // The visitor's battery. Default: one Powerwall 3
  batteryLabel?: string
  state?: string                      // Some programs pay different rates by state
}

export default function VPPCard({
  vpp,
  isQualified,
  disqualificationReasons,
  battery = REFERENCE_BATTERY,
  batteryLabel = 'one Powerwall 3',
  state,
}: VPPCardProps) {
  const yearly = yearlyEarnings(vpp, battery, state)
  const upfront = upfrontPayment(vpp, battery, state)

  return (
    <div className={`bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden border border-slate-200
      ${isQualified === false ? 'opacity-60 grayscale' : ''}`}>

      {/* Disqualification banner */}
      {isQualified === false && disqualificationReasons && disqualificationReasons.length > 0 && (
        <div className="bg-slate-100 border-b border-slate-300 px-6 py-3">
          <p className="text-sm font-semibold text-slate-500">Not currently eligible</p>
          <ul className="text-xs text-slate-400 mt-1">
            {disqualificationReasons.map((reason, i) => (
              <li key={i}>- {reason}</li>
            ))}
          </ul>
        </div>
      )}

      {/* ---- Card Header: Provider + VPP Name ---- */}
      <div className="bg-blue-800 text-white px-6 py-4">
        <p className="text-sm font-medium text-blue-200">{vpp.provider}</p>
        <h3 className="text-xl font-bold">{vpp.name}</h3>
      </div>

      {/* ---- Card Body: Key Details ---- */}
      <div className="px-6 py-5 space-y-4">
        <StatusBadge status={vpp.status} />
        <p className="text-slate-600 text-sm">{vpp.description}</p>
        <WhoCanJoin vpp={vpp} />

        {vpp.status === 'open' && (
          <>
            {/* Yearly earnings */}
            {vpp.program_model === 'standard' && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-500 text-sm">
                  Est. Yearly Earnings
                  {yearly && <span className="text-xs text-slate-400 block">based on {batteryLabel}</span>}
                </span>
                {yearly ? (
                  <span className="text-lg font-bold text-emerald-600 text-right">{formatMoney(yearly)}</span>
                ) : (
                  <span className="text-sm text-slate-500 text-right">
                    {upfront ? 'None, paid upfront' : 'Not published'}
                  </span>
                )}
              </div>
            )}

            {/* Upfront payment */}
            {upfront && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-500 text-sm">
                  Upfront Payment
                  <span className="text-xs text-slate-400 block">new batteries only</span>
                </span>
                <span className="text-lg font-bold text-amber-600 text-right">{formatMoney(upfront)}</span>
              </div>
            )}

            {/* What the customer pays */}
            {vpp.customer_cost && (
              <div className="flex items-start justify-between gap-4">
                <span className="text-slate-500 text-sm shrink-0">What You Pay</span>
                <span className="text-sm font-semibold text-slate-700 text-right">{vpp.customer_cost}</span>
              </div>
            )}
          </>
        )}

        {vpp.extra_note && <p className="text-xs text-slate-500">{vpp.extra_note}</p>}

        {/* Requirements + Flexibility */}
        <div className="flex gap-3 text-xs flex-wrap items-center">
          {vpp.solar_required && (
            <span className="bg-amber-100 text-amber-700 px-2 py-1 rounded-full">
              Solar Required
            </span>
          )}
          {vpp.battery_required && (
            <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
              Battery Required
            </span>
          )}
          {vpp.program_model === 'install' && (
            <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
              Battery Provided
            </span>
          )}
          <FlexibilityRating rating={vpp.flexibility_rating} details={vpp.flexibility_details} />
        </div>

        {/* States Available — shown as small badges */}
        <div className="flex flex-wrap gap-2">
          {vpp.states_available.map((code) => (
            <span
              key={code}
              className="bg-slate-100 text-slate-600 text-xs font-medium px-2.5 py-1 rounded-full"
            >
              {code}
            </span>
          ))}
        </div>

        <LastChecked vpp={vpp} />
      </div>

      {/* ---- Card Footer: Action Button ---- */}
      <div className="px-6 pb-5">
        <Link href={vpp.website_url} target="_blank" rel="noopener noreferrer">
          <Button variant="primary" size="md" className="w-full">
            Learn More
          </Button>
        </Link>
      </div>
    </div>
  )
}

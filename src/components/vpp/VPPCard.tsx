// =============================================================================
// VPPCard Component
// =============================================================================
// Displays a single Virtual Power Plant program as a card.
// All dollar amounts come from src/lib/earnings.ts. Money for buying a new
// battery is only shown under "I Need a Battery", see BatteryPartnerCard.
// =============================================================================

import { VPP } from '@/types/vpp'
import { BatterySpec } from '@/types/battery'
import { exampleBattery, formatMoney, yearlyEarnings } from '@/lib/earnings'
import { LastChecked, StatusBadge, TimeLimit, WhoCanJoin } from './ProgramFacts'
import FlexibilityRating from './FlexibilityRating'
import Button from '@/components/ui/Button'
import Link from 'next/link'

interface VPPCardProps {
  vpp: VPP
  isQualified?: boolean               // false = gray out the card
  disqualificationReasons?: string[]
  battery?: BatterySpec               // The visitor's battery. Default: the program's example
  batteryLabel?: string
  state?: string                      // Some programs pay different rates by state
}

export default function VPPCard({
  vpp,
  isQualified,
  disqualificationReasons,
  battery,
  batteryLabel,
  state,
}: VPPCardProps) {
  const example = exampleBattery(vpp)
  const yearly = yearlyEarnings(vpp, battery ?? example.spec, state)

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
                  {yearly && <span className="text-xs text-slate-400 block">based on {batteryLabel ?? example.label}</span>}
                </span>
                {yearly ? (
                  <span className="text-lg font-bold text-emerald-600 text-right">{formatMoney(yearly)}{vpp.time_limit && '*'}</span>
                ) : (
                  <span className="text-sm text-slate-500 text-right">
                    {vpp.upfront ? 'No yearly payments' : 'Not published'}
                  </span>
                )}
              </div>
            )}

            <TimeLimit vpp={vpp} />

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
        <Link
          href={vpp.website_url}
          target="_blank"
          rel="noopener noreferrer"
          data-umami-event="learn-more"
          data-umami-event-program={vpp.id}
        >
          <Button variant="primary" size="md" className="w-full">
            Learn More
          </Button>
        </Link>
      </div>
    </div>
  )
}

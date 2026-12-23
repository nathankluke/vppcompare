// =============================================================================
// Program Facts
// =============================================================================
// Small shared pieces shown on every program card: open/closed status, who can
// join, and when the entry was last checked.
// =============================================================================

import { VPP } from '@/types/vpp'

const STATUS_BADGE = {
  closed: { label: 'Closed to new customers', style: 'bg-slate-200 text-slate-700' },
  coming_soon: { label: 'Coming soon', style: 'bg-amber-100 text-amber-800' },
} as const

/** Badge for programs people can't join yet or anymore. Open shows nothing. */
export function StatusBadge({ status }: { status: VPP['status'] }) {
  if (status === 'open') return null
  const { label, style } = STATUS_BADGE[status]
  return <span className={`inline-block text-xs font-semibold px-2 py-1 rounded-full ${style}`}>{label}</span>
}

export function WhoCanJoin({ vpp }: { vpp: VPP }) {
  return (
    <div className="text-sm text-slate-600 space-y-1">
      <p>
        <span className="font-semibold text-slate-700">Who can join:</span> {vpp.territory}
      </p>
      {vpp.status_note && <p>{vpp.status_note}</p>}
    </div>
  )
}

function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

export function LastChecked({ vpp }: { vpp: VPP }) {
  return (
    <p className="text-xs text-slate-500">
      Checked {formatDate(vpp.last_checked)} ·{' '}
      <a href={vpp.source_url} target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-700">
        Source
      </a>
      {!vpp.verified && ' · Terms not confirmed on an official page'}
    </p>
  )
}

/** Footnote for the asterisk next to pay that ends at a known time. */
export function TimeLimit({ vpp }: { vpp: VPP }) {
  if (!vpp.time_limit) return null
  const { text, extension } = vpp.time_limit
  return (
    <p className="text-xs text-slate-500">
      * {text}
      {extension && ` (${extension})`}.
    </p>
  )
}
